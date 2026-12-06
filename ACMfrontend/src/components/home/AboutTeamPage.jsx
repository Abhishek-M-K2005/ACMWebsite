import React, { useState, useEffect } from 'react';
import Hero from '../ui/Hero';
import { Mail } from 'lucide-react';
import { api } from '../../services/api';

function LinkedinIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.79v8.37H6.46v-8.37M7.86 6.33a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
    </svg>
  );
}

const sourceLinkClass = 'inline-flex min-h-11 items-center font-semibold text-brand-blue underline underline-offset-4 hover:text-indigo-500';

const sigFilters = ["All", "Sanganitra", "Vidyut", "Yantrika", "Saahitya", "Kaaryavarta", "ACM-W"];

function TeamMemberCard({ member }) {
  const [imgError, setImgError] = useState(false);

  const initials = member.name
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const hasLinkedIn = Boolean(member.linkedin && member.linkedin !== '.');
  const linkedinHref = hasLinkedIn
    ? (member.linkedin.startsWith('http') ? member.linkedin : `https://${member.linkedin}`)
    : null;
  const showDistinctSubSig = Boolean(
    member.subSig && member.subSig.toLowerCase() !== (member.sig || '').toLowerCase()
  );
  const trackLabel = showDistinctSubSig
    ? `${member.sig} · ${member.subSig}`
    : member.sig;

  return (
    <li className="team-card group rounded-2xl border border-black/10 bg-white/75 text-center transition-colors duration-200 hover:border-brand-blue/40 dark:border-white/10 dark:bg-white/[0.02] min-w-0">
      {/* Region 1: Clean Portrait / Monogram Avatar */}
      <div className="px-6 pt-6 flex justify-center">
        <div className="h-20 w-20 overflow-hidden rounded-full border border-brand-blue/30 bg-brand-blue/10 flex items-center justify-center">
          {!imgError && member.photo ? (
            <img
              src={member.photo}
              alt={member.name}
              onError={() => setImgError(true)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <span
              aria-hidden="true"
              className="text-xl font-bold tracking-tight text-brand-navy dark:text-brand-blue select-none"
            >
              {initials || 'AC'}
            </span>
          )}
        </div>
      </div>

      {/* Region 2: Member Name & Role */}
      <hgroup className="px-6 pt-4 min-w-0">
        <h3 className="text-base sm:text-lg font-bold tracking-tight text-brand-navy dark:text-white group-hover:text-brand-blue transition-colors break-words">
          {member.name}
        </h3>
        <p className="mt-0.5 text-sm font-medium text-brand-blue">
          {member.role}
        </p>
      </hgroup>

      {/* Region 3: Yantra Track Metadata */}
      <div className="px-6 pt-3 pb-4 flex items-start justify-center min-w-0">
        {trackLabel && (
          <span className="inline-flex items-center rounded-full border border-black/10 bg-black/[0.03] px-3 py-0.5 text-xs font-medium text-gray-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-300">
            {trackLabel}
          </span>
        )}
      </div>

      {/* Region 4: Minimal Contact Actions */}
      <footer className="px-4 py-2 border-t border-black/10 dark:border-white/10 flex items-center justify-center gap-2 text-gray-600 dark:text-gray-300">
        {linkedinHref && (
          <a
            href={linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on LinkedIn`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-medium hover:text-brand-blue transition-colors"
          >
            <LinkedinIcon className="w-4 h-4 shrink-0" />
            <span>LinkedIn</span>
          </a>
        )}
        {member.email && (
          <a
            href={`mailto:${member.email}`}
            aria-label={`Email ${member.name}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-medium hover:text-brand-blue transition-colors"
          >
            <Mail aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>Email</span>
          </a>
        )}
      </footer>
    </li>
  );
}

export default function AboutTeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState("All");

  useEffect(() => {
    let active = true;
    api.getMembers(true).then((data) => {
      if (active) {
        if (Array.isArray(data)) {
          setMembers(data);
        }
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  const displayedMembers = selectedFilter === "All"
    ? members
    : members.filter(m => m.sig && m.sig.toLowerCase() === selectedFilter.toLowerCase());

  return (
    <main id="main-content" tabIndex={-1} className="flex-grow w-full min-w-0 focus:outline-none">
      <Hero description="Learn about ACM NITK's place at NITK Surathkal, the chapter's history, and meet the official core team leading the charge.">
        <span className="text-[clamp(2.25rem,1.6rem+3.5vw,4.5rem)] font-black text-brand-blue drop-shadow-[0_0_30px_rgba(108,180,238,0.3)] dark:drop-shadow-[0_0_30px_rgba(108,180,238,0.6)]">
          About &amp; Team
        </span>
      </Hero>

      <div className="relative mx-auto max-w-7xl space-y-10 sm:space-y-12 px-4 pb-20 sm:pb-24 sm:px-6 md:px-12 text-brand-navy dark:text-white">
        
        {/* Section 1: Who We Are */}
        <section className="rounded-3xl border border-black/10 bg-black/[0.02] p-5 sm:p-7 dark:border-white/10 dark:bg-white/[0.03] md:p-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[1px] w-8 bg-brand-blue" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">Who we are</p>
          </div>
          <h2 className="mb-4 text-2xl sm:text-3xl font-bold">A student chapter at NITK Surathkal</h2>
          <p className="leading-relaxed text-gray-600 dark:text-gray-300 max-w-[65ch]">
            ACM is a global computing community that advances computing as a science and a profession. ACM NITK is its student chapter at the National Institute of Technology Karnataka, Surathkal. The chapter connects students with computing through specialized interest groups, hardware and software projects, workshops, and flagship fests.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <a className={sourceLinkClass} href="https://www.acm.org/" target="_blank" rel="noopener noreferrer">About ACM</a>
            <a className={sourceLinkClass} href="https://www.acm.org/chapters" target="_blank" rel="noopener noreferrer">ACM chapters</a>
            <a className={sourceLinkClass} href="https://acm.nitk.ac.in/" target="_blank" rel="noopener noreferrer">ACM NITK public site</a>
            <a className={sourceLinkClass} href="https://www.nitk.ac.in/" target="_blank" rel="noopener noreferrer">NITK official site</a>
          </div>
        </section>

        {/* Section 2: Chapter Milestones */}
        <section className="rounded-3xl border border-black/10 bg-black/[0.02] p-5 sm:p-7 dark:border-white/10 dark:bg-white/[0.03] md:p-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[1px] w-8 bg-brand-blue" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">A brief history</p>
          </div>
          <h2 className="mb-6 text-2xl sm:text-3xl font-bold">Chapter milestones</h2>
          <ol className="space-y-6 border-l border-brand-blue/30 pl-5 sm:pl-6 ml-1.5">
            <li className="relative">
              <span aria-hidden="true" className="absolute -left-[1.45rem] sm:-left-[1.68rem] top-1.5 h-3 w-3 rounded-full bg-brand-blue" />
              <p className="font-semibold">More than a decade of ACM at NITK by 2017</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300 max-w-[65ch]">
                NITK's 2017 Shoreline publication described ACM as part of campus life for over a decade and noted its collaboration with Engineer from the fest's early years.
              </p>
              <a className={`mt-1 text-sm ${sourceLinkClass}`} href="https://webj.nitk.ac.in/images/pub/shoreline17.pdf" target="_blank" rel="noopener noreferrer">Read the NITK Shoreline 2017 reference</a>
            </li>
            <li className="relative">
              <span aria-hidden="true" className="absolute -left-[1.45rem] sm:-left-[1.68rem] top-1.5 h-3 w-3 rounded-full bg-brand-blue" />
              <p className="font-semibold">ACM-W NITK established in 2019</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300 max-w-[65ch]">
                ACM-W NITK began in summer 2019 to support and mentor women in computing and technology across engineering disciplines.
              </p>
              <a className={`mt-1 text-sm ${sourceLinkClass}`} href="https://acmwnitk.hosting.acm.org/" target="_blank" rel="noopener noreferrer">Visit ACM-W NITK</a>
            </li>
          </ol>
        </section>

        {/* Section 3: Meet the Core Team */}
        <section aria-labelledby="meet-us-heading" className="rounded-3xl border border-black/10 bg-black/[0.02] p-5 sm:p-7 dark:border-white/10 dark:bg-white/[0.03] md:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 border-b border-black/10 dark:border-white/10 pb-6">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-[1px] w-8 bg-brand-blue" />
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">Leadership &amp; Core</p>
              </div>
              <h2 id="meet-us-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
                The People Behind ACM NITK
              </h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-gray-600 dark:text-gray-300 text-sm sm:text-base">
                Meet the core committee leading technical initiatives, specialized interest groups, and chapter events.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="filter-chip-group items-center" role="group" aria-label="Filter team members by Yantra">
              {sigFilters.map((sig) => (
                <button
                  key={sig}
                  type="button"
                  aria-pressed={selectedFilter === sig}
                  onClick={() => setSelectedFilter(sig)}
                  className={`min-h-11 px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${
                    selectedFilter === sig
                      ? "bg-brand-blue text-brand-navy border-brand-blue"
                      : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 hover:border-brand-blue/40 text-gray-600 dark:text-gray-300"
                  }`}
                >
                  {sig}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="team-grid">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-6 flex flex-col items-center gap-3">
                  <div className="w-20 h-20 rounded-full bg-brand-blue/15" />
                  <div className="h-4 bg-black/10 dark:bg-white/10 rounded w-2/3" />
                  <div className="h-3 bg-brand-blue/20 rounded w-1/2" />
                  <div className="h-8 bg-black/5 dark:bg-white/5 rounded w-full mt-2" />
                </div>
              ))}
            </div>
          ) : displayedMembers.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
              No core members found for this category.
            </div>
          ) : (
            <ul className="team-grid">
              {displayedMembers.map((member) => (
                <TeamMemberCard key={member.id || `${member.role}-${member.name}`} member={member} />
              ))}
            </ul>
          )}

          <div className="mt-10 pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h4 className="font-bold text-lg text-brand-navy dark:text-white">Want to collaborate or join our initiatives?</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">Reach out to the chapter core committee or join our campus meetups.</p>
            </div>
            <a
              href="mailto:acm@nitk.edu.in"
              className="inline-flex min-h-11 items-center justify-center shrink-0 rounded-full bg-brand-blue px-6 py-2.5 text-sm font-bold text-brand-navy transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
            >
              Contact ACM NITK
            </a>
          </div>
        </section>

      </div>
    </main>
  );
}
