import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function FloatingLogo() {
  return (
    <div className="fixed top-[max(1rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] sm:left-6 lg:left-8 z-50 flex items-center">
      <Link to="/" aria-label="ACM NITK Home" className="no-min-inline inline-flex min-h-11 items-center">
        <motion.img
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
          src="/logos/acm_cropped.png"
          alt="ACM NITK Logo"
          className="h-7 sm:h-8 lg:h-9 w-auto object-contain cursor-pointer brightness-0 dark:invert transition-all duration-300 drop-shadow-sm"
        />
      </Link>
    </div>
  );
}
