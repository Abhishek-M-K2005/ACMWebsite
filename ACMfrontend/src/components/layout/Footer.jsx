import { Link } from 'react-router-dom';
import { Home, Puzzle, TrendingUp, Calendar, FileText, HelpCircle, MapPin, Mail, Globe, Code2, Camera, BriefcaseBusiness, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-white pt-12 sm:pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))] px-5 sm:px-8 md:px-12 lg:px-24 w-full">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        
        {/* Column 1: About */}
        <div className="sm:col-span-2 lg:col-span-5 space-y-6 pr-0 lg:pr-8 min-w-0">
          <div className="flex items-center mb-4">
            <img 
              src="/logos/ACM.svg" 
              alt="ACM NITK Logo" 
              className="w-44 sm:w-56 md:w-64 h-auto object-contain"
            />
          </div>
          
          <p className="text-sm leading-relaxed text-gray-300 text-left max-w-[60ch]">
            We are a bunch of enthusiastic students who aim at uniting the computing fraternity at NITK under one tag and allows the students to learn together and share their knowledge to cater the interests of the individuals as well as the institute as a whole. We organize a plethora of events which cover most of the fields of engineering like KEP's, guest lectures, workshops, coding contests etc. which gives students an exposure to the computing world as well as allows them to understand the progress going on in the computing sphere worldwide.
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div className="lg:col-span-3 space-y-5 lg:justify-self-center min-w-0">
          <h3 className="font-bold text-lg sm:text-xl tracking-wide">QUICK LINKS</h3>
          <ul className="space-y-1.5">
            <li><Link to="/" className="inline-flex min-h-11 items-center gap-3 hover:text-brand-blue transition-colors text-sm"><Home aria-hidden="true" className="w-4 h-4 shrink-0" /> Home</Link></li>
            <li><Link to="/project-expo" className="inline-flex min-h-11 items-center gap-3 hover:text-brand-blue transition-colors text-sm"><Puzzle aria-hidden="true" className="w-4 h-4 shrink-0" /> Project Expo</Link></li>
            <li><Link to="/project-proposal" className="inline-flex min-h-11 items-center gap-3 hover:text-brand-blue transition-colors text-sm"><TrendingUp aria-hidden="true" className="w-4 h-4 shrink-0" /> Project Proposals</Link></li>
            <li><Link to="/events" className="inline-flex min-h-11 items-center gap-3 hover:text-brand-blue transition-colors text-sm"><Calendar aria-hidden="true" className="w-4 h-4 shrink-0" /> Events</Link></li>
            <li><Link to="/blog" className="inline-flex min-h-11 items-center gap-3 hover:text-brand-blue transition-colors text-sm"><FileText aria-hidden="true" className="w-4 h-4 shrink-0" /> Blog</Link></li>
            <li><a href="mailto:acm@nitk.edu.in" className="inline-flex min-h-11 items-center gap-3 hover:text-brand-blue transition-colors text-sm"><HelpCircle aria-hidden="true" className="w-4 h-4 shrink-0" /> Contact</a></li>
          </ul>
        </div>

        {/* Column 3: Contact & Connect */}
        <div className="lg:col-span-4 space-y-8 min-w-0">
          <div className="space-y-5">
            <h3 className="font-bold text-lg sm:text-xl tracking-wide">CONTACT US</h3>
            <div className="flex items-start gap-3">
              <MapPin aria-hidden="true" className="w-5 h-5 mt-1 shrink-0" />
              <p className="text-sm text-gray-300">
                NITK Surathkal NH-66,<br />
                Srinivasnagar Surathkal,<br />
                Mangaluru Karnataka<br />
                575025
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Mail aria-hidden="true" className="w-5 h-5 shrink-0" />
              <a href="mailto:acm@nitk.edu.in" className="inline-flex min-h-11 items-center text-sm hover:text-brand-blue transition-colors">acm@nitk.edu.in</a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-lg sm:text-xl tracking-wide">CONNECT</h3>
            <div className="flex flex-wrap gap-2">
              <a 
                href="https://acm.nitk.ac.in/" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="Official Website" 
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/10 hover:text-brand-blue transition-colors"
              >
                <Globe aria-hidden="true" className="w-6 h-6" />
              </a>
              <a 
                href="https://github.com/ACM-NITK" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="GitHub" 
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/10 hover:text-brand-blue transition-colors"
              >
                <Code2 aria-hidden="true" className="w-6 h-6" />
              </a>
              <a 
                href="https://www.instagram.com/acmnitk/" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="Instagram" 
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/10 hover:text-brand-blue transition-colors"
              >
                <Camera aria-hidden="true" className="w-6 h-6" />
              </a>
              <a 
                href="https://www.linkedin.com/company/acm-nitk" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="LinkedIn" 
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/10 hover:text-brand-blue transition-colors"
              >
                <BriefcaseBusiness aria-hidden="true" className="w-6 h-6" />
              </a>
              <a 
                href="https://x.com/AcmNitk" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="X (formerly Twitter)" 
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/10 hover:text-brand-blue transition-colors"
              >
                <MessageCircle aria-hidden="true" className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
