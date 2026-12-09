# ACM Alumni page: what it needs from `api.js` and the backend

For the teammates who will build the API side. `AlumniPage.jsx` is finished and only needs the pieces below.

## 1. Current status

- The page asks `api.getAlumni()` for its data. **That method does not exist in `api.js` yet**, so the page uses the local sample data in `src/components/alumni/alumniData.js`.
- When `getAlumni()` is added and returns data, the page switches to it automatically. No other change in `AlumniPage.jsx` is needed.
- `LOCAL_FALLBACK` (top of `AlumniPage.jsx`, default `true`): while `getAlumni()` is missing or returns nothing, the local data is shown. Set it to `false` to show only *"Alumni records will appear here soon."* instead. Do this before going live.

## 2. What `AlumniPage.jsx` asks `api.js` for

| Item | Requirement |
|---|---|
| Method | `api.getAlumni()`, called once when the page opens, no arguments |
| Request | `GET {API_BASE_URL}/alumni` (no prefix, like `/events` and `/blogs`). Public, no login token |
| Returns | An **array of batches** (section 3), or `null` |
| On failure | Return `null` (do not throw): request failed, timed out, non-200 status, or an empty array |

The page treats `null`, an empty array or an error the same way: it keeps showing the local data (or the "will appear soon" message when `LOCAL_FALLBACK` is `false`). If `getAlumni` returns data, the page uses it for everything: intro stats, Featured, Directory, Explore by batch, Where our alumni work, Stories and the profile popup.

Written like the other methods in `api.js`, it would be:

```js
async getAlumni() {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alumni`);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
},
```

The backend `GET /alumni` must return **every published alumnus in one response**, because searching, filtering and sorting happen in the browser. Return only reviewed, consented records.

## 3. Response format of `GET /alumni`

An array of batches, newest first. A flat array of alumni objects (without the batch wrapper) is also accepted.

```json
[
  {
    "batch_year": 2024,
    "alumni": [
      {
        "id": 1,
        "name": "Full Name",
        "batch_year": 2024,
        "role": "Software Engineer",
        "company": "Company Name",
        "areas": ["Software Engineering", "AI/ML"],
        "image_url": "https://example.com/photo.jpg",
        "linkedin_url": "https://www.linkedin.com/in/example",
        "bio": "One or two sentences.",
        "highlight": "One-line achievement.",
        "acm_note": "Message about their ACM experience.",
        "milestones": ["2024: Joined X", "2023: Led Y"],
        "featured": true,
        "story": { "title": "Story headline", "text": "Story body." }
      }
    ]
  }
]
```

If `story` is not an object, `story_title` and `story_text` fields are accepted instead. The local `alumniData.js` uses the older names `gradYear`, `image`, `linkedin` and `acmNote`, and the page accepts both styles.

## 4. Alumnus fields

| Field | Type | Required | Limit and format | Shown in |
|---|---|---|---|---|
| `name` | string | **Yes** | max 120 | Every card, profile popup |
| `batch_year` | integer | **Yes** | 1950 to 2100, a 4-digit graduation year | Class badge, batch timeline, stats, batch filter |
| `id` | string or number | Recommended | unique per person | Internal key |
| `role` | string | No | max 120 | Cards, popup |
| `company` | string | No | max 120. Use one spelling per organisation | Cards, company filter and chips |
| `areas` | array of strings | No | up to 5. Reuse the same tags (Software Engineering, AI/ML, Research, Product, Data, Cloud & SRE, Security, Finance, Engineering Leadership) | Area filter, bars, popup |
| `image_url` | string | No | `https://…` or a `/path`. Portrait 3:4, at least 600 px wide, JPG/WebP, under 300 KB | Featured cards, directory cards, popup |
| `linkedin_url` | string | No | `https://` only | LinkedIn link |
| `bio` | string | No | max 1000 | Popup |
| `highlight` | string | No | max 300 | Featured cards |
| `acm_note` | string | No | max 500 | Popup |
| `milestones` | array of strings | No | up to 10, newest first | Popup |
| `featured` | boolean | No | `true` shows the person in the Featured row | Featured row |
| `story` | object `{title, text}` | No | title max 150, text max 1500. **Both** needed | Stories section |

**Only `name` and `batch_year` are required. Send `null`, an empty string or leave a field out when you don't have it, and the page hides it.**

## 5. Collecting the data

- Get **written consent** from every person before they are published, and keep a record of it.
- Let alumni check their own details before publishing. Re-check yearly.
- Use photos only that the person provided or approved. Never use stock or AI-generated faces for real people.
- Don't include location, phone number or email. The page doesn't use them.
- Companies are listed only to show where alumni work, not as partnerships.
- Add a `published` flag in the database and return only reviewed records.

## 6. If the data is bad

| Problem | Result on the page |
|---|---|
| Optional field missing or not text | That field is hidden |
| No usable `name` or `batch_year` | That record is skipped |
| `areas` or `milestones` sent as a comma-separated string | Split into a list |
| Broken or non-`https`/`/` photo link | Illustrated placeholder portrait |
| `linkedin_url` not `https://` | Link hidden |
| `story` missing its title or text | Story hidden |
| Duplicate `id` | Both records still show |
| Text longer than the limits | Trimmed |
| `getAlumni()` missing, `null`, empty or failing | Local data (or "Alumni records will appear here soon." if `LOCAL_FALLBACK` is `false`) |

## 7. Turning it on

1. Build the table and `GET /alumni` to match sections 3 and 4.
2. Add `getAlumni()` to `api.js` as in section 2.
3. In `AlumniPage.jsx`, set `LOCAL_FALLBACK` to `false`, then delete `alumniData.js` and its import.
