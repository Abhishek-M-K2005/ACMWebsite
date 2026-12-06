import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, Lightbulb, Rocket, ChevronRight } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
  },
};

export default function About() {
  return (
    <section className="relative w-full pt-10 sm:pt-16 pb-16 sm:pb-28 px-4 sm:px-6 md:px-12 lg:px-24 bg-white text-brand-navy dark:bg-black dark:text-white overflow-x-clip transition-colors duration-300">
      
      {/* Subtle background glow */}
      <div className="absolute top-32 left-[-10%] w-[min(500px,90vw)] h-[min(500px,90vw)] bg-brand-blue/5 rounded-full blur-[120px] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto relative z-10 pt-8 sm:pt-14">
        
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row gap-8 sm:gap-12 lg:gap-20 justify-between items-start mb-12 sm:mb-20">
          <motion.div 
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="w-full lg:w-1/2 min-w-0"
          >
            <div className="flex items-center gap-3 mb-4 sm:mb-6">
              <div className="h-[1px] w-8 bg-brand-blue" />
              <h2 className="text-xs font-bold tracking-[0.2em] text-brand-blue uppercase">
                Who We Are
              </h2>
            </div>
            <h3 className="text-[clamp(1.75rem,1.25rem+2.2vw,3.75rem)] font-medium tracking-tight text-brand-navy dark:text-white leading-[1.15] transition-colors duration-300">
              Uniting the <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-indigo-400">computing fraternity</span> at NITK.
            </h3>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            className="w-full lg:w-1/2 lg:pt-12 min-w-0"
          >
            <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 leading-relaxed font-light max-w-[60ch] transition-colors duration-300">
              We are a collective of enthusiastic students aiming to unite the computing fraternity under one tag. We provide a platform to learn, share knowledge, and cater to the technical interests of both individuals and the institute as a whole.
            </p>
          </motion.div>
        </div>

        {/* Modern Interconnected Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] backdrop-blur-sm overflow-hidden transition-colors duration-300"
        >
          
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="group p-6 sm:p-8 lg:p-12 border-b md:border-b-0 md:border-r border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors duration-500 relative flex flex-col min-w-0">
            <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform duration-500">
              <Lightbulb aria-hidden="true" className="w-5 h-5 text-gray-400 dark:text-gray-300 group-hover:text-brand-blue transition-colors" />
            </div>
            <h4 className="text-xl font-medium text-brand-navy dark:text-white mb-3 sm:mb-4 transition-colors duration-300">Learn &amp; Innovate</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm mb-6 transition-colors duration-300 flex-grow">
              We organize a plethora of events covering most fields of engineering like KEP's, guest lectures, and workshops to give students exposure to the worldwide computing sphere.
            </p>
            <Link to="/events" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-widest text-brand-blue uppercase opacity-100 [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:-translate-x-3 [@media(hover:hover)]:md:group-hover:opacity-100 [@media(hover:hover)]:md:group-hover:translate-x-0 [@media(hover:hover)]:md:focus-visible:opacity-100 [@media(hover:hover)]:md:focus-visible:translate-x-0 transition-all duration-300 w-fit">
              Explore Events <ChevronRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="group p-6 sm:p-8 lg:p-12 border-b md:border-b-0 md:border-r border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors duration-500 relative flex flex-col min-w-0">
            <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform duration-500">
              <Rocket aria-hidden="true" className="w-5 h-5 text-gray-400 dark:text-gray-300 group-hover:text-brand-blue transition-colors" />
            </div>
            <h4 className="text-xl font-medium text-brand-navy dark:text-white mb-3 sm:mb-4 transition-colors duration-300">Competitive Edge</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm mb-6 transition-colors duration-300 flex-grow">
              Through rigorous coding contests and hackathons, we challenge students to push their boundaries, understand modern tech stacks, and develop real-world problem-solving skills.
            </p>
            <Link to="/project-expo" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-widest text-brand-blue uppercase opacity-100 [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:-translate-x-3 [@media(hover:hover)]:md:group-hover:opacity-100 [@media(hover:hover)]:md:group-hover:translate-x-0 [@media(hover:hover)]:md:focus-visible:opacity-100 [@media(hover:hover)]:md:focus-visible:translate-x-0 transition-all duration-300 w-fit">
              See Projects <ChevronRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="group p-6 sm:p-8 lg:p-12 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors duration-500 relative flex flex-col min-w-0">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <div className="w-12 h-12 rounded-xl bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform duration-500">
                <Users aria-hidden="true" className="w-5 h-5 text-brand-blue" />
              </div>
              <h4 className="text-xl font-medium text-brand-navy dark:text-white mb-3 sm:mb-4 transition-colors duration-300">Global Network</h4>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm mb-6 transition-colors duration-300 flex-grow">
                As a chapter of the world's largest educational and scientific computing society, we provide resources, networking opportunities, and a platform to connect with industry leaders.
              </p>
              <Link to="/project-proposal" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-widest text-brand-blue uppercase opacity-100 [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:-translate-x-3 [@media(hover:hover)]:md:group-hover:opacity-100 [@media(hover:hover)]:md:group-hover:translate-x-0 [@media(hover:hover)]:md:focus-visible:opacity-100 [@media(hover:hover)]:md:focus-visible:translate-x-0 transition-all duration-300 w-fit">
                Explore Proposals <ChevronRight aria-hidden="true" className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
