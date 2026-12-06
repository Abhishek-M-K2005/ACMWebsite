# ACM Website Deployment Guide

This guide documents the production/container deployment setup for **ACMWebsite** (`ACMfrontend` + `ACMbackend` + MySQL + Nginx + Certbot) serving **`https://acm.nitk.ac.in`**.

---

## Architecture Overview

```text
Internet (https://acm.nitk.ac.in)
   │
   ▼
Nginx (:80 / :443)
   ├── /          ──► Static React build (ACMfrontend/dist)
   ├── /api/*     ──► Rails API on 127.0.0.1:3000 (strips /api prefix)
   └── /uploads/* ──► Rails public/uploads on 127.0.0.1:3000
                             │
                             ▼
                       MySQL (:3306)
```

- **Frontend:** React + Vite built into static files (`ACMfrontend/dist`) with `VITE_API_BASE_URL=/api`.
- **Backend:** Ruby on Rails (`ACMbackend`) managed by `systemd` (`acm-backend.service`) listening on `127.0.0.1:3000`.
- **Database:** MySQL 8.0 (`mysql.service`) on `127.0.0.1:3306`.
- **Web Server & SSL:** Nginx + Let's Encrypt (`certbot`).

---

## 1. Prerequisites & System Dependencies

### MySQL
Ensure MySQL is running and accessible to Rails on `127.0.0.1:3306` as `root` (matching `ACMbackend/config/database.yml` development settings):

```bash
sudo systemctl enable --now mysql
sudo mysqladmin ping
```

If `/var/lib/mysql` is corrupted or uninitialized:

```bash
sudo systemctl stop mysql
sudo mv /var/lib/mysql /var/lib/mysql.bak
sudo mkdir -p /var/lib/mysql
sudo chown mysql:mysql /var/lib/mysql
sudo mysqld --initialize-insecure --user=mysql
sudo systemctl start mysql
```

Grant `root@127.0.0.1` access for Rails TCP connections:

```bash
sudo mysql
```

```sql
CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY '';
GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION;
FLUSH PRIVILEGES;
EXIT;
```

Verify connection:

```bash
mysql -h 127.0.0.1 -u root -e "SELECT 1;"
```

### Node.js (`v26.14.0+`)
`ACMfrontend/package.json` requires Node `^26.14.0`. Install via NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_26.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v
```

*(If `apt update` fails due to an old unsigned third-party repo such as `yarn`, remove the broken repo/keyring before running `setup_26.x`.)*

---

## 2. Backend Setup (`ACMbackend`)

Install Ruby dependencies, create/migrate the database, and load seed data:

```bash
cd ~/acmweb/ACMWebsite/ACMbackend
bundle install
bundle exec rails db:prepare
```

### `systemd` Service (`/etc/systemd/system/acm-backend.service`)
Because Ruby/Bundler is managed via `rbenv`, pass `RBENV_ROOT` and your shell's `PATH` into `systemd`:

```bash
sudo tee /etc/systemd/system/acm-backend.service > /dev/null <<EOF
[Unit]
Description=ACM Rails Backend
After=network.target mysql.service

[Service]
User=acm
WorkingDirectory=/home/acm/acmweb/ACMWebsite/ACMbackend
Environment="RBENV_ROOT=${RBENV_ROOT:-$HOME/.rbenv}"
Environment="PATH=$PATH"
ExecStart=$(which bundle) exec rails server -b 127.0.0.1 -p 3000
Restart=always

[Install]
WantedBy=multi-user.target
EOF
```

Enable and start the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now acm-backend
sudo systemctl status acm-backend --no-pager
```

---

## 3. Frontend Build (`ACMfrontend`)

Install dependencies and build the production bundle using `/api` as the API base URL (works for both HTTP and HTTPS):

```bash
cd ~/acmweb/ACMWebsite/ACMfrontend
npm install
VITE_API_BASE_URL=/api npm run build
```

Allow Nginx (`www-data`) to traverse the parent directories to read `dist/`:

```bash
chmod o+x /home/acm /home/acm/acmweb /home/acm/acmweb/ACMWebsite /home/acm/acmweb/ACMWebsite/ACMfrontend
```

---

## 4. Nginx Configuration

### Ensure `sites-enabled` is included in `/etc/nginx/nginx.conf`
Verify that `include /etc/nginx/sites-enabled/*;` is **uncommented** inside the `http { ... }` block of `/etc/nginx/nginx.conf`:

```bash
grep -n "sites-enabled" /etc/nginx/nginx.conf
```

If commented out (`#include /etc/nginx/sites-enabled/*;`), uncomment it:

```bash
sudo sed -i 's|#include /etc/nginx/sites-enabled/\*;|include /etc/nginx/sites-enabled/*;|' /etc/nginx/nginx.conf
```

### Site Config (`/etc/nginx/sites-available/default`)

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name acm.nitk.ac.in;

    root /home/acm/acmweb/ACMWebsite/ACMfrontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        rewrite ^/api/(.*)$ /$1 break;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }
}

server {
    listen 443 ssl default_server;
    listen [::]:443 ssl default_server;
    server_name acm.nitk.ac.in;

    ssl_certificate /etc/letsencrypt/live/acm.nitk.ac.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/acm.nitk.ac.in/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    root /home/acm/acmweb/ACMWebsite/ACMfrontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        rewrite ^/api/(.*)$ /$1 break;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }
}
```

Enable the site, test the config, and restart Nginx:

```bash
sudo ln -sf /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

---

## 5. SSL Certificate (Certbot)

Issue or renew the Let's Encrypt certificate for `acm.nitk.ac.in`:

```bash
sudo certbot --nginx -d acm.nitk.ac.in
```

Verify both frontend and backend over HTTPS:

```bash
curl -I https://acm.nitk.ac.in
curl -s https://acm.nitk.ac.in/api/events | head -c 200
```

---

## 6. Future Updates

After pulling new changes on the container:

```bash
cd ~/acmweb/ACMWebsite
git pull
```

### If `ACMfrontend` changed
```bash
cd ~/acmweb/ACMWebsite/ACMfrontend
npm install
VITE_API_BASE_URL=/api npm run build
```
*(Nginx serves `dist/` directly, so no Nginx restart is required unless you change Nginx config.)*

### If `ACMbackend` changed
```bash
cd ~/acmweb/ACMWebsite/ACMbackend
bundle install
bundle exec rails db:migrate
sudo systemctl restart acm-backend
```

### Useful Logs & Checks
```bash
# Service statuses
sudo systemctl status acm-backend nginx mysql --no-pager

# Rails logs
sudo journalctl -u acm-backend -f

# Nginx logs
sudo tail -f /var/log/nginx/access.log /var/log/nginx/error.log

# Listening ports
sudo ss -tulpn
```

