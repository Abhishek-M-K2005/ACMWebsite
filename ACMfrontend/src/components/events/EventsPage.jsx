import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, ArrowRight, Clock, X } from 'lucide-react';
import Hero from '../ui/Hero';
import { api } from '../../services/api';
import { handleImageError } from '../../lib/utils';

const dummyEvents = [
  { id: 'mock-1', title: 'Innovision 2026: Hack the Future', date: 'October 15-17, 2026', time: '48 Hour Hackathon', location: 'Main Auditorium, NITK', category: 'Flagship Event', description: 'Join the largest annual hackathon at NITK. Build cutting-edge solutions using AI, Web3, and Cloud native technologies. Massive prizes to be won!', image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1000&auto=format&fit=crop' },
  { id: 'mock-2', title: 'System Design Masterclass', date: 'September 24, 2026', time: '5:30 PM - 7:30 PM', location: 'LHC-C, Seminar Hall', category: 'Workshop', description: 'An intensive teardown of distributed systems. Learn how companies like Netflix and Uber design for scale, fault tolerance, and high availability.', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1000&auto=format&fit=crop' },
  { id: 'mock-3', title: 'Open Source Contrib-a-thon', date: 'November 5, 2026', time: '10:00 AM - 5:00 PM', location: 'CCC / Online', category: 'Community', description: 'Kickstart your open-source journey. We will be guiding beginners through their first PRs in major repositories, celebrating Hacktoberfest.', image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000&auto=format&fit=crop' }
];

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.12 } } };
const cardVariants = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } } };
const eventType = (event) => event.is_sub_event ? 'Sub-event' : event.is_intra_club ? 'Chapter event' : 'Open event';

function formatEvent(event, checkedAt) {
  const start = event.start_time ? new Date(event.start_time) : null;
  const end = event.end_time ? new Date(event.end_time) : start;
  return {
    ...event,
    date: start ? start.toLocaleDateString(undefined, { dateStyle: 'long' }) : event.date || 'Date to be announced',
    time: start ? start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : event.time || null,
    location: event.location || 'NITK Surathkal',
    image: event.cover_image_url || event.image || null,
    description: event.description || 'Join us for this exciting chapter event.',
    sub_events: event.sub_events || [],
    isPast: Boolean(event.start_time) && end.getTime() < checkedAt,
    isComingSoon: Boolean(event.start_time) && start.getTime() > checkedAt,
    is_intra_club: event.is_intra_club ?? !['Community'].includes(event.category),
  };
}

export default function EventsPage() {
  const [events, setEvents] = useState(() => dummyEvents.map((event) => formatEvent(event, Date.now())));
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventFilter, setEventFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;
    api.getEvents().then((data) => {
      if (!isMounted) return;
      if (Array.isArray(data) && data.length > 0) setEvents(data.map((event) => formatEvent(event, Date.now())));
      setIsLoading(false);
    }).catch(() => { if (isMounted) setIsLoading(false); });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!selectedEvent) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSelectedEvent(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedEvent]);

  const [upcomingEvents, pastEvents] = events.reduce((groups, event) => {
    groups[event.isPast ? 1 : 0].push(event);
    return groups;
  }, [[], []]);
  const filteredUpcomingEvents = (eventFilter === 'All' ? upcomingEvents : upcomingEvents.filter((event) => eventType(event) === eventFilter));

  const renderEventCard = (event) => (
    <motion.article key={event.id} variants={cardVariants} className="group flex flex-col overflow-hidden rounded-3xl border border-black/10 bg-black/[0.02] shadow-lg transition-colors hover:border-brand-blue/50 dark:border-white/10 dark:bg-white/[0.02] min-w-0">
      {event.image && (
        <div className="aspect-[16/10] w-full overflow-hidden bg-black/10">
          <img src={event.image} onError={handleImageError} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </div>
      )}
      <div className="flex flex-grow flex-col p-5 sm:p-6 lg:p-8 min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="w-fit rounded-full border border-brand-blue/20 bg-brand-blue/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-blue">{eventType(event)}</span>
          {event.isComingSoon && <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Coming soon</span>}
        </div>
        <h3 className="mb-4 text-xl font-bold text-brand-navy dark:text-white sm:text-2xl">{event.title}</h3>
        <div className="mb-5 space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <p className="flex items-start gap-2"><Calendar aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" /><span>{event.date}</span></p>
          {event.time && <p className="flex items-start gap-2"><Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" /><span>{event.time}</span></p>}
          {event.location && <p className="flex items-start gap-2"><MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" /><span>{event.location}</span></p>}
        </div>
        {event.description && <p className="mb-6 flex-grow text-sm leading-relaxed text-gray-600 dark:text-gray-400">{event.description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-black/10 pt-4 text-sm dark:border-white/10">
          <button type="button" onClick={() => setSelectedEvent(event)} className="inline-flex min-h-11 items-center gap-2 font-bold uppercase tracking-wide text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">Event details <ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
          {event.link && <a href={event.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-brand-blue underline underline-offset-4">Registration / event link</a>}
        </div>
      </div>
    </motion.article>
  );

  return (
    <main id="main-content" tabIndex={-1} className="flex-grow w-full min-w-0 focus:outline-none">
      <Hero description="Browse ACM NITK events and check each listing for dates, venue, and participation details.">
        <span className="text-[clamp(1.25rem,1rem+1.4vw,2.25rem)] font-semibold text-brand-navy dark:text-white mb-2">Discover our</span>
        <span className="text-[clamp(2.5rem,1.8rem+4vw,6rem)] font-black text-brand-blue">Events</span>
      </Hero>
      <section className="relative w-full bg-white px-4 pb-24 sm:pb-32 text-brand-navy transition-colors duration-300 dark:bg-black sm:px-6 md:px-12 lg:px-24 overflow-x-clip">
        <div className="absolute right-0 top-0 z-0 h-[min(600px,90vw)] w-[min(600px,90vw)] rounded-full bg-brand-blue/5 blur-[150px] pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3"><div className="h-px w-8 bg-brand-blue" /><h2 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">Upcoming &amp; Ongoing</h2></div>
            <a href="#past-events" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue underline underline-offset-4">Browse past events</a>
          </div>
          <div className="filter-chip-group mb-8 items-center" role="group" aria-label="Filter upcoming events by type">
            {['All', 'Open event', 'Chapter event', 'Sub-event'].map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={eventFilter === filter}
                onClick={() => setEventFilter(filter)}
                className={`min-h-11 rounded-full border px-4 py-2 text-xs font-bold tracking-wide transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${eventFilter === filter ? 'border-brand-blue bg-brand-blue text-brand-navy shadow-md shadow-brand-blue/20' : 'border-black/10 bg-black/[0.02] text-gray-600 hover:border-brand-blue/50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300'}`}
              >
                {filter}
              </button>
            ))}
          </div>
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading && <p className="col-span-full py-10 text-center text-gray-500" role="status">Loading chapter events…</p>}
            {!isLoading && filteredUpcomingEvents.length === 0 && <p className="col-span-full py-10 text-center text-gray-500">No upcoming events match this filter. Check back for chapter updates.</p>}
            {!isLoading && filteredUpcomingEvents.map(renderEventCard)}
          </motion.div>
          <section id="past-events" className="mt-20 sm:mt-24 scroll-mt-24">
            <div className="mb-8 flex items-center gap-3"><div className="h-px w-8 bg-brand-blue" /><h2 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">Past Events</h2></div>
            {pastEvents.length ? <div className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">{pastEvents.map(renderEventCard)}</div> : <p className="py-6 text-sm text-gray-500">Past event records and recaps will appear here when available.</p>}
          </section>
        </div>
      </section>
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedEvent(null)} className="absolute inset-0 bg-brand-navy/60 backdrop-blur-sm dark:bg-black/80" />
            <motion.div role="dialog" aria-modal="true" aria-labelledby="event-dialog-title" initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-3xl border border-black/10 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#111] sm:p-8">
              <button type="button" aria-label="Close event details" onClick={() => setSelectedEvent(null)} className="absolute right-4 top-4 min-h-11 min-w-11 flex items-center justify-center rounded-full p-2 text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue dark:hover:text-white"><X aria-hidden="true" className="h-5 w-5" /></button>
              {selectedEvent.image && <div className="mb-6 aspect-[16/10] w-full overflow-hidden rounded-2xl"><img src={selectedEvent.image} onError={handleImageError} alt={selectedEvent.title} className="h-full w-full object-cover" /></div>}
              <span className="mb-3 inline-block rounded-full border border-brand-blue/20 bg-brand-blue/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-blue">{eventType(selectedEvent)}</span>
              <h2 id="event-dialog-title" className="mb-4 text-2xl font-black text-brand-navy dark:text-white sm:text-3xl pr-8">{selectedEvent.title}</h2>
              <div className="mb-6 grid grid-cols-1 gap-3 border-y border-black/10 py-4 text-sm text-gray-600 dark:border-white/10 dark:text-gray-300 sm:grid-cols-3"><p>{selectedEvent.date}</p><p>{selectedEvent.time || 'Time to be announced'}</p><p>{selectedEvent.location}</p></div>
              <p className="mb-6 leading-relaxed text-gray-600 dark:text-gray-300">{selectedEvent.description}</p>
              {selectedEvent.sub_events?.length > 0 && <div className="border-t border-black/10 pt-4 dark:border-white/10"><h3 className="mb-3 text-lg font-bold">Sub-Events &amp; Schedule</h3><div className="space-y-2">{selectedEvent.sub_events.map((sub, index) => <div key={sub.id || index} className="rounded-xl border border-black/5 bg-black/5 p-3 dark:border-white/5 dark:bg-white/5"><p className="text-sm font-semibold">{sub.title || sub.name}</p><p className="text-xs text-gray-500">{sub.description}</p></div>)}</div></div>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
