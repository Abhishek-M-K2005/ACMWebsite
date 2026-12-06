import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

const rainbowColors = [
  "#ef4444", // Red
  "#f97316", // Orange
  "#eab308", // Yellow
  "#22c55e", // Green
  "#0ea5e9", // Sky Blue
  "#6366f1", // Indigo
  "#a855f7", // Violet
  "#ec4899"  // Pink (ACMW)
];

// Mapping SIG/Yantra names to circular logo images in public/
const SIG_IMAGES = {
  sanganitra: "/logos/sanganitra.png",
  karyavarta: "/logos/karyavarta.png",
  kaaryavarta: "/logos/karyavarta.png",
  vidyut: "/logos/vidyuth.png",
  vidyuth: "/logos/vidyuth.png",
  yantrika: "/logos/yantrika.png",
  sahiitya: "/logos/Saahitya.jpg",
  saahitya: "/logos/Saahitya.jpg",
  krutagnata: "/logos/ACM.png",
  acmw: "/logos/acmw.png",
};

const defaultYantras = [
  { name: "Sanganitra", image: "/logos/sanganitra.png" },
  { name: "Kaaryavarta", image: "/logos/karyavarta.png" },
  { name: "Vidyut", image: "/logos/vidyuth.png" },
  { name: "Yantrika", image: "/logos/yantrika.png" },
  { name: "Saahitya", image: "/logos/Saahitya.jpg" },
  { name: "Krutagnata", image: "/logos/ACM.png" },
  { name: "ACMW", image: "/logos/acmw.png" }
];

function resolveItem(item) {
  if (typeof item === 'object' && item !== null) {
    const name = item.name || item.title || 'SIG';
    const key = name.toLowerCase().trim();
    return {
      name,
      image: item.image || item.logo || SIG_IMAGES[key] || (key === 'acmw' ? '/logos/acmw.png' : '/logos/ACM.png')
    };
  }
  const str = String(item || '').trim();
  const key = str.toLowerCase();
  return {
    name: str,
    image: SIG_IMAGES[key] || (key === 'acmw' ? '/logos/acmw.png' : '/logos/ACM.png')
  };
}

export default function OrbitShowcase({ title = "Our Yantras", items = defaultYantras }) {
  const [radii, setRadii] = useState({ x: 420, y: 205 });
  const prefersReducedMotion = useReducedMotion();

  // Controls whether the items are burst out or collapsed in the center
  const [isExpanded, setIsExpanded] = useState(Boolean(prefersReducedMotion));

  const containerRef = useRef(null);

  // Triggers once when the component enters the viewport
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const computeRadii = (width) => {
      if (width < 420) {
        const x = Math.max(92, Math.floor(width / 2) - 46);
        setRadii({ x, y: 148 });
      } else if (width < 640) {
        const x = Math.max(120, Math.floor(width / 2) - 56);
        setRadii({ x: Math.min(x, 210), y: 165 });
      } else if (width < 960) {
        setRadii({ x: Math.min(Math.floor(width / 2) - 80, 340), y: 185 });
      } else {
        setRadii({ x: Math.min(Math.floor(width / 2) - 96, 450), y: 205 });
      }
    };

    computeRadii(element.clientWidth);

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width;
      if (width) computeRadii(width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Fire the expansion animation when the user scrolls down to this section
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsExpanded(true);
      return undefined;
    }
    if (isInView) {
      const timer = setTimeout(() => setIsExpanded(true), 250);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isInView, prefersReducedMotion]);

  const resolvedItems = (items && items.length > 0 ? items : defaultYantras).map(resolveItem);

  return (
    <section
      ref={containerRef}
      className="relative w-full py-12 sm:py-20 md:py-28 px-4 bg-white dark:bg-black transition-colors duration-300 overflow-x-clip flex items-center justify-center min-h-[460px] sm:min-h-[560px] md:min-h-[660px]"
    >
      {/* Ambient center blue glow */}
      <div className="absolute inset-0 pointer-events-none flex justify-center items-center opacity-10 dark:opacity-20 z-0">
        <div className="w-[min(30rem,85vw)] h-[min(30rem,85vw)] bg-brand-blue rounded-full mix-blend-screen filter blur-[120px]" />
      </div>

      <div className="relative z-10 flex items-center justify-center w-full max-w-5xl min-h-[380px] sm:min-h-[460px]">
        {/* Subtle Orbital Ellipse Guide */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none border border-dashed border-brand-blue/20 dark:border-brand-blue/30 rounded-full transition-all duration-700 ease-out"
          style={{
            width: radii.x * 2,
            height: radii.y * 2,
            opacity: isExpanded ? 0.6 : 0,
            transform: isExpanded ? 'scale(1)' : 'scale(0.3)'
          }}
        />

        {/* Central Core */}
        <motion.button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-label={`${title} showcase toggle`}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
          className="absolute z-20 flex flex-col items-center justify-center w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded-full border border-brand-blue/30 bg-white/60 dark:bg-black/60 backdrop-blur-xl shadow-[0_0_40px_rgba(108,180,238,0.2)] cursor-pointer select-none"
        >
          <span className="text-[10px] sm:text-xs md:text-sm font-bold tracking-[0.18em] text-brand-blue uppercase text-center leading-relaxed">
            {title.split(' ').map((word, i) => <React.Fragment key={i}>{word}<br /></React.Fragment>)}
          </span>
        </motion.button>

        {/* Orbiting SIG Images in Circles */}
        {resolvedItems.map((item, i) => {
          const angle = (i / resolvedItems.length) * 2 * Math.PI - Math.PI / 2;

          const targetX = isExpanded ? Math.cos(angle) * radii.x : 0;
          const targetY = isExpanded ? Math.sin(angle) * radii.y : 0;

          const themeColor = rainbowColors[i % rainbowColors.length];
          const isAcmw = item.name.toLowerCase().replace(/[^a-z]/g, '') === 'acmw';

          const tileClassName =
            "relative flex items-center justify-center w-12 h-12 sm:w-18 sm:h-18 md:w-22 md:h-22 lg:w-24 lg:h-24 rounded-full border-2 bg-white dark:bg-black/90 backdrop-blur-xl shadow-xl transition-all duration-300 group-hover:shadow-[0_0_25px_var(--glow-color)] p-1.5 sm:p-2 md:p-2.5 overflow-hidden";

          return (
            <motion.div
              key={item.name || i}
              animate={{
                x: targetX,
                y: targetY,
                opacity: isExpanded ? 1 : 0,
                scale: isExpanded ? 1 : 0.2
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.12, zIndex: 30 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 60,
                      damping: 12,
                      delay: isExpanded ? i * 0.06 : 0,
                    }
              }
              className="group absolute z-10 flex flex-col items-center justify-center"
            >
              {isAcmw ? (
                <a
                  href="https://acmwnitk.hosting.acm.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.name} (opens in new tab)`}
                  className={tileClassName}
                  style={{
                    borderColor: `${themeColor}aa`,
                    '--glow-color': themeColor,
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain rounded-full transition-transform duration-300 group-hover:scale-110"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/logos/ACM.png";
                    }}
                  />
                </a>
              ) : (
                <Link
                  to={`/sigs/${item.name.toLowerCase()}`}
                  aria-label={`Explore ${item.name}`}
                  className={tileClassName}
                  style={{
                    borderColor: `${themeColor}aa`,
                    '--glow-color': themeColor,
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain rounded-full transition-transform duration-300 group-hover:scale-110"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/logos/ACM.png";
                    }}
                  />
                </Link>
              )}

              {/* Visible on touch/narrow viewports, hover/focus-revealed on pointer desktops */}
              <span
                style={{ color: themeColor }}
                className="pointer-events-none mt-1.5 sm:mt-0 sm:absolute sm:-bottom-9 md:-bottom-10 opacity-100 [@media(hover:hover)]:sm:opacity-0 [@media(hover:hover)]:sm:group-hover:opacity-100 [@media(hover:hover)]:sm:group-focus-within:opacity-100 transition-all duration-300 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase whitespace-nowrap bg-white/95 dark:bg-black/90 border border-black/10 dark:border-white/10 shadow-md"
              >
                {item.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
