import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Moon, Sun } from 'lucide-react';
import { api } from '../../services/api';

const DEFAULT_YANTRAS = [
  { id: 1, name: "Sanganitra" },
  { id: 2, name: "Kaaryavarta" },
  { id: 3, name: "Vidyut" },
  { id: 4, name: "Yantrika" },
  { id: 5, name: "Saahitya" },
  { id: 6, name: "Krutagnata" },
  { id: 7, name: "ACMW" }
];

const navLinks = [
  { name: "Home", path: "/" },
  { name: "About & Team", path: "/about" },
  { name: "Project Proposal", path: "/project-proposals" },
  { name: "Project Expo", path: "/projects" },
  { name: "Events", path: "/events" },
  { name: "Blog", path: "/blog" },
  { name: "Alumni", path: "/alumni" }
];

export default function Navbar({ darkMode, setDarkMode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sigs, setSigs] = useState(DEFAULT_YANTRAS);
  const dropdownRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  // Fetch SIGs from backend model dynamically
  useEffect(() => {
    let isMounted = true;
    api.getSigs().then((data) => {
      if (isMounted && data && Array.isArray(data) && data.length > 0) {
        setSigs(data);
      }
    }).catch(() => {
      // Keep DEFAULT_YANTRAS as safe fallback
    });
    return () => { isMounted = false; };
  }, []);

  // Close dropdown / mobile menu on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (mobileDrawerRef.current && !mobileDrawerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const location = useLocation();

  return (
    <header className="contents">
      {/* ========================================================= */}
      {/* 1. DESKTOP NAVBAR (lg+): Centered Frosted Glass Capsule   */}
      {/* ========================================================= */}
      <nav
        aria-label="Primary"
        className="hidden lg:block fixed top-[max(1.25rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-40 text-brand-navy dark:text-white transition-colors duration-300 max-w-[calc(100vw-11rem)] xl:max-w-5xl"
      >
        <div className="flex items-center px-4 xl:px-5 py-1.5 rounded-full 
          bg-white/25 dark:bg-white/[0.08] 
          bg-gradient-to-b from-white/40 to-white/10 dark:from-white/[0.12] dark:to-transparent 
          backdrop-blur-2xl backdrop-saturate-200 
          border border-white/50 dark:border-white/15 
          shadow-[0_8px_32px_0_rgba(0,0,0,0.1),inset_0_1px_1px_0_rgba(255,255,255,0.45)] 
          dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.5),inset_0_1px_1px_0_rgba(255,255,255,0.18)]
          transition-all duration-300">

          {/* Desktop Links */}
          <ul className="flex items-center gap-2 xl:gap-3.5 text-xs xl:text-[13px] font-semibold pl-1">
            <li
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => {
                if (window.matchMedia('(hover: hover)').matches) setDropdownOpen(true);
              }}
              onMouseLeave={() => {
                if (window.matchMedia('(hover: hover)').matches) setDropdownOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className={`no-min-inline flex items-center gap-1 min-h-9 px-2 rounded-full transition-colors ${
                  location.pathname.startsWith('/sigs') ? 'text-brand-blue' : 'hover:text-brand-blue'
                }`}
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
                aria-controls="desktop-yantras-menu"
              >
                Yantras <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {dropdownOpen && (
                <div className="absolute top-full pt-3 left-0 w-52 max-w-[calc(100dvw-2rem)] z-50">
                  <ul
                    id="desktop-yantras-menu"
                    className="py-2 rounded-2xl 
                    bg-white/80 dark:bg-neutral-900/90 
                    bg-gradient-to-b from-white/70 to-white/40 dark:from-white/[0.1] dark:to-transparent 
                    backdrop-blur-2xl backdrop-saturate-200 
                    border border-white/50 dark:border-white/15 
                    shadow-[0_8px_32px_0_rgba(0,0,0,0.15),inset_0_1px_1px_0_rgba(255,255,255,0.4)] 
                    dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.7),inset_0_1px_1px_0_rgba(255,255,255,0.15)]
                    max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain">
                    {sigs.map((sig) => {
                      const isAcmw = (sig.name || '').toLowerCase().replace(/[^a-z]/g, '') === 'acmw' || String(sig.id) === '40';
                      if (isAcmw) {
                        return (
                          <li key={sig.id || sig.name}>
                            <a
                              href="https://acmwnitk.hosting.acm.org"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center px-4 py-2.5 min-h-10 cursor-pointer transition-colors hover:bg-brand-blue/10 dark:hover:bg-white/10 hover:text-brand-blue"
                            >
                              {sig.name}
                            </a>
                          </li>
                        );
                      }

                      const sigPath = `/sigs/${sig.id || sig.name.toLowerCase()}`;
                      const isActive = location.pathname === sigPath;
                      return (
                        <li key={sig.id || sig.name}>
                          <Link
                            to={sigPath}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => setDropdownOpen(false)}
                            className={`flex items-center px-4 py-2.5 min-h-10 cursor-pointer transition-colors ${
                              isActive
                                ? 'bg-brand-blue/15 text-brand-blue font-bold'
                                : 'hover:bg-brand-blue/10 dark:hover:bg-white/10 hover:text-brand-blue'
                            }`}
                          >
                            {sig.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </li>

            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`no-min-inline inline-flex items-center min-h-9 px-1.5 rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                      isActive ? "text-brand-blue font-bold" : "hover:text-brand-blue"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}

            <li className="ml-1 border-l border-brand-navy/20 dark:border-white/40 pl-2 shrink-0">
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                className="no-min-inline p-1.5 min-h-9 min-w-9 rounded-full hover:scale-110 hover:text-brand-blue transition-all flex items-center justify-center"
              >
                {darkMode ? <Sun aria-hidden="true" className="w-4 h-4" /> : <Moon aria-hidden="true" className="w-4 h-4" />}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* ========================================================= */}
      {/* 2. MOBILE & TABLET NAVBAR (< lg): Sleek Floating Capsule */}
      {/* ========================================================= */}
      <nav
        ref={mobileDrawerRef}
        aria-label="Mobile"
        className="lg:hidden fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-50"
      >
        <div className="flex items-center gap-1 p-1 rounded-full 
          bg-white/30 dark:bg-white/[0.08] 
          bg-gradient-to-b from-white/50 to-white/15 dark:from-white/[0.12] dark:to-transparent 
          backdrop-blur-2xl backdrop-saturate-200 
          border border-white/50 dark:border-white/15 
          shadow-[0_8px_32px_0_rgba(0,0,0,0.1),inset_0_1px_1px_0_rgba(255,255,255,0.45)] 
          dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.5),inset_0_1px_1px_0_rgba(255,255,255,0.18)]
          transition-all duration-300">
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="min-h-11 min-w-11 flex items-center justify-center hover:text-brand-blue transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/10"
          >
            {darkMode ? <Sun aria-hidden="true" className="w-4 h-4" /> : <Moon aria-hidden="true" className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-nav-drawer"
            className="min-h-11 min-w-11 flex items-center justify-center hover:text-brand-blue transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/10"
          >
            {isOpen ? <X aria-hidden="true" className="w-5 h-5" /> : <Menu aria-hidden="true" className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {isOpen && (
          <div
            id="mobile-nav-drawer"
            className="absolute right-0 top-full mt-3 w-[min(21rem,calc(100dvw-2rem))] rounded-3xl 
            bg-white/90 dark:bg-neutral-900/95 
            backdrop-blur-3xl backdrop-saturate-200 
            border border-black/10 dark:border-white/15 
            shadow-[0_16px_40px_0_rgba(0,0,0,0.2),inset_0_1px_1px_0_rgba(255,255,255,0.4)] 
            dark:shadow-[0_16px_40px_0_rgba(0,0,0,0.8),inset_0_1px_1px_0_rgba(255,255,255,0.15)] 
            max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain flex flex-col p-5 gap-4 z-50 text-brand-navy dark:text-white">

            <div className="font-bold border-b border-brand-navy/10 dark:border-white/20 pb-2 text-xs uppercase tracking-widest text-brand-blue">Yantras</div>
            <ul className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5 text-sm">
              {sigs.map((sig) => {
                const isAcmw = (sig.name || '').toLowerCase().replace(/[^a-z]/g, '') === 'acmw' || String(sig.id) === '40';
                if (isAcmw) {
                  return (
                    <li key={sig.id || sig.name}>
                      <a
                        href="https://acmwnitk.hosting.acm.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center min-h-11 px-3 rounded-xl cursor-pointer font-medium transition-colors hover:bg-brand-blue/10 hover:text-brand-blue"
                      >
                        {sig.name}
                      </a>
                    </li>
                  );
                }

                const sigPath = `/sigs/${sig.id || sig.name.toLowerCase()}`;
                const isActive = location.pathname === sigPath;
                return (
                  <li key={sig.id || sig.name}>
                    <Link
                      to={sigPath}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center min-h-11 px-3 rounded-xl cursor-pointer font-medium transition-colors ${
                        isActive ? 'bg-brand-blue/15 text-brand-blue font-bold' : 'hover:bg-brand-blue/10 hover:text-brand-blue'
                      }`}
                    >
                      {sig.name}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="font-bold border-b border-brand-navy/10 dark:border-white/20 pb-2 mt-1 text-xs uppercase tracking-widest text-brand-blue">Pages</div>
            <ul className="grid gap-1.5 text-sm">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center min-h-11 px-3 rounded-xl font-medium transition-colors ${
                        isActive ? "bg-brand-blue/15 text-brand-blue font-bold" : "hover:bg-brand-blue/10 hover:text-brand-blue"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>

          </div>
        )}
      </nav>
    </header>
  );
}
