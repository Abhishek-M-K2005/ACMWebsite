import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Briefcase, Building2, ArrowRight, ChevronLeft, ChevronRight, SlidersHorizontal, ExternalLink } from 'lucide-react';
import Hero from '../ui/Hero';
import { api } from '../../services/api';
import { ALUMNI } from './alumniData';

// DATA SOURCE: the page asks api.getAlumni() (what it expects is in README_ALUMNI.md).
// Until that method exists in api.js, or while it returns nothing, the local sample data in alumniData.js is used.
// Set LOCAL_FALLBACK to false to show only "Alumni records will appear here soon." instead of the local data.
const LOCAL_FALLBACK = true;
const PAGE_SIZE = 9;
const MAX_Q = 60;

const clean = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const norm = (v) => clean(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const list = (v, max = 12) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,;|]/) : []).map((x) => clean(x, 120)).filter(Boolean).slice(0, max);
const safeUrl = (v) => { try { const u = new URL(clean(v, 500)); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
const safeImg = (v) => { const s = clean(v, 500); return /^(https:\/\/|\/(?!\/))/.test(s) ? s : ''; };

// Placeholder portrait: a small illustrated avatar drawn from the name, used when an alumnus has no photo.
const BG = ['#dbeafe', '#e0f2fe', '#ede9fe', '#dcfce7', '#fef3c7', '#fee2e2'];
const SKIN = ['#f1c9a5', '#e0ac82', '#c68642', '#8d5524', '#ffdbb4'];
const HAIR = ['#1f1a17', '#3b2a20', '#6b4423', '#9a9a9a', '#0f172a'];
const SHIRT = ['#0f172a', '#6CB4EE', '#334155', '#475569', '#1e3a8a'];
function avatarSrc(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pick = (arr, s) => arr[(h >> s) % arr.length];
  const hair = pick(HAIR, 6);
  const long = (h >> 12) % 2 ? `<rect x="30" y="28" width="40" height="46" rx="18" fill="${hair}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${pick(BG, 0)}"/>${long}<path d="M12 100c0-22 17-34 38-34s38 12 38 34z" fill="${pick(SHIRT, 9)}"/><rect x="43" y="56" width="14" height="16" fill="${pick(SKIN, 3)}"/><circle cx="50" cy="42" r="18" fill="${pick(SKIN, 3)}"/><path d="M32 40c0-14 8-20 18-20s18 6 18 20c-6-8-12-10-18-10s-12 2-18 10z" fill="${hair}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
function Avatar({ a, className = '' }) {
  const [bad, setBad] = useState(false);
  return <img src={a.image && !bad ? a.image : avatarSrc(a.name)} onError={() => setBad(true)} alt="" loading="lazy" decoding="async" className={`object-cover ${className}`} />;
}
const go = () => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });

// Accepts a flat array, a batch-grouped array [{ batch_year, alumni: [...] }], or { batches | alumni | data }.
// Rows with no usable name or batch year are skipped. Every other missing or broken field is simply hidden.
const asYear = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 1950 && n <= 2100 ? n : null; };
const unwrap = (data) => {
  const src = [data, data?.batches, data?.alumni, data?.data].find(Array.isArray) || [];
  return src.flatMap((item) => (item && Array.isArray(item.alumni) ? item.alumni.map((a) => ({ ...a, _batch: item.batch_year ?? item.year })) : [item]));
};
function normalizeAlumni(data) {
  const seen = new Set();
  return unwrap(data).reduce((out, a, i) => {
    if (!a || typeof a !== 'object') return out;
    const name = clean(a.name, 120);
    const year = asYear(a.gradYear ?? a.batch_year ?? a.graduation_year ?? a.year ?? a._batch);
    if (!name || !year) return out;
    let id = String(a.id ?? `a-${i}`);
    if (seen.has(id)) id = `${id}-${i}`;
    seen.add(id);
    const st = a.story && typeof a.story === 'object' ? a.story : { title: a.story_title, text: a.story_text };
    out.push({
      id, name, year, role: clean(a.role, 120), company: clean(a.company, 120), areas: list(a.areas, 5),
      image: safeImg(a.image ?? a.image_url ?? a.photo_url), linkedin: safeUrl(a.linkedin ?? a.linkedin_url),
      bio: clean(a.bio, 1000), highlight: clean(a.highlight, 300), acmNote: clean(a.acmNote ?? a.acm_note, 500),
      milestones: list(a.milestones, 10), featured: a.featured === true,
      story: clean(st.title, 150) && clean(st.text, 1500) ? { title: clean(st.title, 150), text: clean(st.text, 1500) } : null,
    });
    return out;
  }, []);
}
const deriveLists = (rows) => ({
  DATA: rows,
  YEARS: [...new Set(rows.map((a) => a.year))].sort((a, b) => b - a),
  COMPANIES: [...new Set(rows.map((a) => a.company).filter(Boolean))].sort(),
  AREAS: [...new Set(rows.flatMap((a) => a.areas))].sort(),
});

const chip = (on) => `min-h-11 rounded-full border px-4 py-2 text-xs font-bold tracking-wide transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${on ? 'border-brand-blue bg-brand-blue text-brand-navy shadow-md shadow-brand-blue/20' : 'border-black/10 bg-black/[0.02] text-gray-600 hover:border-brand-blue/50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300'}`;
const field = 'w-full rounded-xl border border-black/10 bg-black/[0.02] px-4 py-2.5 text-sm text-brand-navy placeholder-gray-400 focus:border-brand-blue dark:border-white/10 dark:bg-white/[0.03] dark:text-white';
const panel = 'rounded-3xl border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02]';

function Heading({ children, id }) {
  return <div className="mb-8 flex items-center gap-3"><div className="h-px w-8 bg-brand-blue" /><h2 id={id} className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">{children}</h2></div>;
}

const Role = ({ a }) => (
  <>
    {a.role && <p className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"><Briefcase aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" /><span>{a.role}</span></p>}
    {a.company && <p className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"><Building2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" /><span>{a.company}</span></p>}
  </>
);

const ExtLink = ({ href }) => href ? <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-blue underline underline-offset-4">LinkedIn <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a> : null;

function ProfileModal({ a, onClose }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div onClick={onClose} className="absolute inset-0 bg-brand-navy/60 backdrop-blur-sm dark:bg-black/80" />
      <div role="dialog" aria-modal="true" aria-labelledby="alumni-dialog-title" className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl border border-black/10 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#111] sm:p-8">
        <button type="button" aria-label="Close profile" onClick={onClose} className="absolute right-3 top-3 flex min-h-11 min-w-11 items-center justify-center rounded-full text-gray-500 hover:bg-black/5 dark:hover:bg-white/10"><X aria-hidden="true" className="h-5 w-5" /></button>
        <div className="mb-5 flex items-center gap-4 pr-8">
          <Avatar a={a} className="h-20 w-20 shrink-0 rounded-full border border-brand-blue/20" />
          <div className="min-w-0"><h2 id="alumni-dialog-title" className="text-2xl font-black text-brand-navy dark:text-white">{a.name}</h2><p className="text-sm text-gray-500">Class of {a.year}</p></div>
        </div>
        <div className="mb-5 space-y-1"><Role a={a} /></div>
        {a.areas.length > 0 && <div className="mb-5 flex flex-wrap gap-2">{a.areas.map((x) => <span key={x} className="rounded-full border border-brand-blue/20 bg-brand-blue/10 px-3 py-1 text-xs font-bold text-brand-blue">{x}</span>)}</div>}
        {a.bio && <p className="mb-5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{a.bio}</p>}
        {a.milestones.length > 0 && <div className="mb-5"><h3 className="mb-2 text-sm font-bold text-brand-navy dark:text-white">Career milestones</h3><ul className="list-disc space-y-1 pl-5 text-sm text-gray-600 dark:text-gray-300">{a.milestones.map((m) => <li key={m}>{m}</li>)}</ul></div>}
        {a.acmNote && <blockquote className="mb-5 border-l-2 border-brand-blue pl-4 text-sm italic text-gray-600 dark:text-gray-300">{a.acmNote}</blockquote>}
        <ExtLink href={a.linkedin} />
      </div>
    </div>
  );
}

export default function AlumniPage() {
  const [q, setQ] = useState('');
  const [year, setYear] = useState('All');
  const [company, setCompany] = useState('All');
  const [area, setArea] = useState('All');
  const [sort, setSort] = useState('batch');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [records, setRecords] = useState(() => (LOCAL_FALLBACK ? normalizeAlumni(ALUMNI) : []));
  const [status, setStatus] = useState(typeof api?.getAlumni === 'function' ? 'loading' : 'empty');
  const { DATA, YEARS, COMPANIES, AREAS } = useMemo(() => deriveLists(records), [records]);
  const [batchSel, setBatch] = useState(null);
  const batch = YEARS.includes(batchSel) ? batchSel : YEARS[0];
  const count = (fn) => (key) => DATA.filter((a) => fn(a, key)).length;

  useEffect(() => {
    if (typeof api?.getAlumni !== 'function') return undefined; // not added to api.js yet: keep the local data
    let alive = true;
    Promise.resolve(api.getAlumni()).then((data) => {
      if (!alive) return;
      const rows = normalizeAlumni(data);
      if (rows.length) setRecords(rows); // real data replaces the local data
      setStatus(rows.length ? 'ready' : 'empty');
    }).catch(() => { if (alive) setStatus('error'); });
    return () => { alive = false; };
  }, []);
  const [lim, setLim] = useState({ sig: '', n: PAGE_SIZE });
  const rail = useRef(null);

  const clear = () => { setQ(''); setYear('All'); setCompany('All'); setArea('All'); setSort('batch'); };
  const jump = (setter, value) => { clear(); setter(value); go(); };

  const filtered = useMemo(() => {
    const nq = norm(q);
    const out = DATA.filter((a) => (year === 'All' || String(a.year) === year) && (company === 'All' || a.company === company) && (area === 'All' || a.areas.includes(area)) && (!nq || norm(a.name).includes(nq)));
    return out.sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b.year - a.year || a.name.localeCompare(b.name)));
  }, [DATA, q, year, company, area, sort]);

  const sig = [q, year, company, area, sort].join('|');
  const shown = lim.sig === sig ? lim.n : PAGE_SIZE;
  const hasFilters = q.trim() || year !== 'All' || company !== 'All' || area !== 'All' || sort !== 'batch';
  const featured = DATA.filter((a) => a.featured);
  const stories = DATA.filter((a) => a.story);
  const batchPeople = DATA.filter((a) => a.year === batch);

  return (
    <main id="main-content" tabIndex={-1} className="flex-grow w-full min-w-0 focus:outline-none">
      <Hero description="Same roots. Bigger ambitions.">
        <span className="text-[clamp(1.25rem,1rem+1.4vw,2.25rem)] font-semibold text-brand-navy dark:text-white mb-2">Meet our</span>
        <span className="text-[clamp(2.5rem,1.8rem+4vw,6rem)] font-black text-brand-blue">Alumni</span>
      </Hero>

      <div className="relative w-full overflow-x-clip bg-white px-4 pb-24 text-brand-navy transition-colors duration-300 dark:bg-black sm:px-6 sm:pb-32 md:px-12 lg:px-24">
        <div className="pointer-events-none absolute right-0 top-0 z-0 h-[min(600px,90vw)] w-[min(600px,90vw)] rounded-full bg-brand-blue/5 blur-[150px]" />
        <div className="relative z-10 mx-auto max-w-7xl space-y-20 sm:space-y-28">
          {DATA.length === 0 ? (
            <p role="status" className="py-24 text-center text-gray-500">
              {status === 'loading' ? 'Loading alumni…' : 'Alumni records will appear here soon.'}
            </p>
          ) : (<>

          {/* 1. Intro */}
          <section aria-label="Introduction" className="flex flex-wrap items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="mb-5 text-gray-600 dark:text-gray-300">Graduating doesn't end your time with ACM. Here is where our alumni have taken what they learned here, from hackathon floors to research labs and engineering teams.</p>
              <button type="button" onClick={go} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-blue px-6 py-2.5 text-sm font-bold text-brand-navy hover:opacity-90">Browse the directory <ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
            </div>
            <dl className="flex gap-8">
              {[[DATA.length, 'Alumni'], [YEARS.length, 'Batches'], [COMPANIES.length, 'Organisations']].map(([n, l]) => (
                <div key={l}><dt className="text-xs font-bold uppercase tracking-widest text-gray-500">{l}</dt><dd className="text-4xl font-black text-brand-blue">{n}</dd></div>
              ))}
            </dl>
          </section>

          {/* 2. Featured */}
          {featured.length > 0 && (
            <section aria-labelledby="featured-h">
              <div className="mb-8 flex items-center justify-between gap-4">
                <Heading id="featured-h">Featured alumni</Heading>
                <div className="-mt-8 flex gap-2">
                  {[[-1, ChevronLeft, 'Previous'], [1, ChevronRight, 'Next']].map(([d, Icon, l]) => (
                    <button key={l} type="button" aria-label={`${l} featured alumni`} onClick={() => rail.current?.scrollBy({ left: d * 220, behavior: 'smooth' })} className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-black/10 hover:border-brand-blue dark:border-white/10"><Icon aria-hidden="true" className="h-5 w-5" /></button>
                  ))}
                </div>
              </div>
              <div ref={rail} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
                {featured.map((a) => (
                  <article key={a.id} className="group relative aspect-[3/4] w-[min(12.5rem,58vw)] shrink-0 snap-start overflow-hidden rounded-2xl border border-black/10 bg-brand-navy transition-colors hover:border-brand-blue/60 dark:border-white/10">
                    <Avatar a={a} className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                    <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-brand-navy">Class of {a.year}</span>
                    <button type="button" onClick={() => setSelected(a)} aria-label={`View profile of ${a.name}`} className="absolute inset-0 flex flex-col justify-end p-3 text-left text-white">
                      <span className="text-sm font-bold">{a.name}</span>
                      {a.role && <span className="text-[11px] text-white/80">{a.role}</span>}
                      {a.company && <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/70">{a.company}</span>}
                      {a.highlight && <span className="mt-2 line-clamp-2 text-[10px] italic text-white/80">“{a.highlight}”</span>}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 3. Directory */}
          <section id="directory" aria-labelledby="dir-h" className="scroll-mt-24">
            <Heading id="dir-h">Alumni directory</Heading>
            <div className="relative mb-4 max-w-xl">
              <label htmlFor="alumni-search" className="visually-hidden">Search alumni by name</label>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input id="alumni-search" type="text" inputMode="search" autoComplete="off" value={q} maxLength={MAX_Q} onChange={(e) => setQ(e.target.value.slice(0, MAX_Q))} placeholder="Search alumni by name" className="w-full rounded-full border border-black/10 bg-black/[0.02] py-3 pl-12 pr-12 text-base text-brand-navy placeholder-gray-400 focus:border-brand-blue dark:border-white/10 dark:bg-white/[0.03] dark:text-white" />
              {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-1 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 hover:text-brand-blue"><X aria-hidden="true" className="h-4 w-4" /></button>}
            </div>
            <button type="button" aria-expanded={filtersOpen} aria-controls="alumni-filters" onClick={() => setFiltersOpen((o) => !o)} className={`${chip(false)} mb-4 inline-flex items-center gap-2 md:hidden`}><SlidersHorizontal aria-hidden="true" className="h-4 w-4" />Filters &amp; sort</button>
            <div id="alumni-filters" className={`${filtersOpen ? 'grid' : 'hidden'} mb-4 grid-cols-1 gap-3 sm:grid-cols-2 md:grid md:grid-cols-4`}>
              {[['Batch', year, setYear, YEARS.map(String), 'All batches'], ['Company', company, setCompany, COMPANIES, 'All companies'], ['Area', area, setArea, AREAS, 'All areas']].map(([l, val, set, opts, all]) => (
                <label key={l} className="text-xs font-bold uppercase tracking-wide text-gray-500">{l}
                  <select value={val} onChange={(e) => set(e.target.value)} className={`${field} mt-1 font-normal normal-case tracking-normal`}><option value="All">{all}</option>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</select>
                </label>
              ))}
              <label className="text-xs font-bold uppercase tracking-wide text-gray-500">Sort
                <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${field} mt-1 font-normal normal-case tracking-normal`}><option value="batch">Newest batch</option><option value="name">Name A–Z</option></select>
              </label>
            </div>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600 dark:text-gray-400">
              <p role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'alumnus' : 'alumni'} found</p>
              {hasFilters && <button type="button" onClick={clear} className="inline-flex min-h-11 items-center font-semibold text-brand-blue underline underline-offset-4">Clear filters</button>}
            </div>

            {filtered.length > 0 ? (
              <>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {filtered.slice(0, shown).map((a) => (
                    <motion.li key={a.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`${panel} flex min-w-0 flex-col transition-colors hover:border-brand-blue/50`}>
                      <button type="button" onClick={() => setSelected(a)} aria-label={`View profile of ${a.name}`} className="flex flex-grow items-start gap-4 p-5 text-left">
                        <Avatar a={a} className="h-16 w-16 shrink-0 rounded-full border border-brand-blue/20" />
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-lg font-bold text-brand-navy dark:text-white">{a.name}</h3>
                          <p className="text-xs font-bold uppercase tracking-wide text-brand-blue">Class of {a.year}</p>
                          <Role a={a} />
                          {a.areas.length > 0 && <p className="pt-1 text-xs text-gray-500">{a.areas.slice(0, 2).join(' · ')}</p>}
                        </div>
                      </button>
                      {a.linkedin && <div className="border-t border-black/10 px-5 dark:border-white/10"><ExtLink href={a.linkedin} /></div>}
                    </motion.li>
                  ))}
                </ul>
                {shown < filtered.length && <div className="mt-8 text-center"><button type="button" onClick={() => setLim({ sig, n: shown + PAGE_SIZE })} className={chip(false)}>Load more ({filtered.length - shown} left)</button></div>}
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/20">
                <Search aria-hidden="true" className="mx-auto mb-4 h-8 w-8 text-brand-blue" />
                <h3 className="mb-2 text-xl font-bold text-brand-navy dark:text-white">No alumni found</h3>
                <p className="mx-auto mb-6 max-w-sm text-sm text-gray-600 dark:text-gray-400">Nobody matches your search and filters. Try fewer filters or check the spelling.</p>
                <button type="button" onClick={clear} className="min-h-11 rounded-full bg-brand-blue px-6 py-2.5 text-sm font-bold text-brand-navy hover:opacity-90">Clear filters</button>
              </div>
            )}
          </section>

          {/* 4. Explore by batch (timeline) */}
          <section aria-labelledby="batch-h">
            <Heading id="batch-h">Explore by batch</Heading>
            <div className="mb-8 flex flex-wrap items-center gap-x-10 gap-y-4">
              <p aria-hidden="true" className="text-[clamp(4rem,14vw,9rem)] font-black leading-none text-transparent [-webkit-text-stroke:2px_#6CB4EE]">{batch}</p>
              <div className="min-w-0 flex-1 basis-64">
                <h3 className="mb-2 text-2xl font-bold text-brand-navy dark:text-white">Class of {batch}</h3>
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">{batchPeople.map((a) => a.name).join(', ')}</p>
                <button type="button" onClick={() => jump(setYear, String(batch))} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-blue">See this batch in the directory <ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
              </div>
            </div>
            <div role="tablist" aria-label="Graduating batch" className="flex gap-2 overflow-x-auto border-t border-black/10 pt-4 dark:border-white/10">
              {YEARS.map((y) => <button key={y} type="button" role="tab" aria-selected={batch === y} onClick={() => setBatch(y)} className={chip(batch === y)}>{y}</button>)}
            </div>
          </section>

          {/* 5. Companies & career areas */}
          <section aria-labelledby="reach-h">
            <Heading id="reach-h">Where our alumni work</Heading>
            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <h3 className="mb-4 text-lg font-bold text-brand-navy dark:text-white">Organisations</h3>
                <div className="filter-chip-group">{COMPANIES.map((c) => <button key={c} type="button" onClick={() => jump(setCompany, c)} className={chip(false)}>{c} · {count((a, k) => a.company === k)(c)}</button>)}</div>
              </div>
              <div>
                <h3 className="mb-4 text-lg font-bold text-brand-navy dark:text-white">Career areas</h3>
                <ul className="space-y-3">
                  {AREAS.map((r) => { const n = count((a, k) => a.areas.includes(k))(r); return (
                    <li key={r}><button type="button" onClick={() => jump(setArea, r)} className="group block min-h-11 w-full text-left">
                      <span className="mb-1 flex justify-between text-sm font-semibold text-brand-navy group-hover:text-brand-blue dark:text-white"><span>{r}</span><span className="text-gray-500">{n}</span></span>
                      <span className="block h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"><span className="block h-full rounded-full bg-brand-blue" style={{ width: `${(n / DATA.length) * 100}%` }} /></span>
                    </button></li>
                  ); })}
                </ul>
              </div>
            </div>
            <p className="mt-6 text-xs text-gray-500">Listed only to show where alumni work. This does not imply any endorsement or partnership with these organisations.</p>
          </section>

          {/* 6. Stories */}
          {stories.length > 0 && (
            <section aria-labelledby="stories-h">
              <Heading id="stories-h">Alumni stories</Heading>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {stories.map((a) => (
                  <article key={a.id} className={`${panel} flex flex-col p-6 sm:p-8`}>
                    <h3 className="mb-3 text-xl font-bold text-brand-navy dark:text-white">{a.story.title}</h3>
                    <p className="mb-5 flex-grow text-sm leading-relaxed text-gray-600 dark:text-gray-300">{a.story.text}</p>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-blue">{a.name} · Class of {a.year}</p>
                    <button type="button" onClick={() => setSelected(a)} className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-brand-blue">Read profile <ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
                  </article>
                ))}
              </div>
            </section>
          )}
          </>)}
        </div>
      </div>

      {selected && <ProfileModal a={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
