import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

export const LampContainer = ({ children, className }) => {
  return (
    <div
      className={cn(
        "relative flex min-h-[78dvh] sm:min-h-[85dvh] md:min-h-dvh flex-col items-center justify-center overflow-x-clip bg-white dark:bg-black transition-colors duration-300 w-full z-0 pt-24 pb-12 sm:pt-28 sm:pb-16",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden isolate z-0"
      >
        <div className="relative flex w-full max-w-4xl items-center justify-center scale-75 sm:scale-90 md:scale-100 -translate-y-12 sm:-translate-y-10 md:-translate-y-16">
          {/* LEFT CONIC */}
          <motion.div
            initial={{ opacity: 0.5, width: "12rem" }}
            whileInView={{ opacity: 1, width: "min(30rem, 48vw)" }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeInOut" }}
            style={{
              backgroundImage: `conic-gradient(var(--conic-position), var(--tw-gradient-stops))`,
            }}
            className="absolute inset-auto right-1/2 h-48 sm:h-56 overflow-visible w-[min(30rem,48vw)] bg-gradient-conic from-brand-blue via-transparent to-transparent text-white [--conic-position:from_70deg_at_center_top]"
          >
            <div className="absolute w-full left-0 bg-white dark:bg-black transition-colors duration-300 h-36 sm:h-40 bottom-0 z-20 [-webkit-mask-image:linear-gradient(to_top,white,transparent)] [mask-image:linear-gradient(to_top,white,transparent)]" />
            <div className="absolute w-28 sm:w-40 h-full left-0 bg-white dark:bg-black transition-colors duration-300 bottom-0 z-20 [-webkit-mask-image:linear-gradient(to_right,white,transparent)] [mask-image:linear-gradient(to_right,white,transparent)]" />
          </motion.div>

          {/* RIGHT CONIC */}
          <motion.div
            initial={{ opacity: 0.5, width: "12rem" }}
            whileInView={{ opacity: 1, width: "min(30rem, 48vw)" }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeInOut" }}
            style={{
              backgroundImage: `conic-gradient(var(--conic-position), var(--tw-gradient-stops))`,
            }}
            className="absolute inset-auto left-1/2 h-48 sm:h-56 w-[min(30rem,48vw)] bg-gradient-conic from-transparent via-transparent to-brand-blue text-white [--conic-position:from_290deg_at_center_top]"
          >
            <div className="absolute w-28 sm:w-40 h-full right-0 bg-white dark:bg-black transition-colors duration-300 bottom-0 z-20 [-webkit-mask-image:linear-gradient(to_left,white,transparent)] [mask-image:linear-gradient(to_left,white,transparent)]" />
            <div className="absolute w-full right-0 bg-white dark:bg-black transition-colors duration-300 h-36 sm:h-40 bottom-0 z-20 [-webkit-mask-image:linear-gradient(to_top,white,transparent)] [mask-image:linear-gradient(to_top,white,transparent)]" />
          </motion.div>

          {/* BASE BLURS */}
          <div className="absolute top-1/2 h-44 sm:h-48 w-full translate-y-12 scale-x-125 bg-white dark:bg-black transition-colors duration-300 blur-2xl"></div>

          {/* GLOWS */}
          <div className="absolute inset-auto z-50 h-32 sm:h-36 w-[min(28rem,82vw)] -translate-y-1/2 rounded-full bg-brand-blue opacity-40 blur-3xl transform-gpu"></div>
          <motion.div
            initial={{ width: "8rem" }}
            whileInView={{ width: "min(16rem, 55vw)" }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-auto z-30 h-32 sm:h-36 -translate-y-[5.5rem] rounded-full bg-brand-blue blur-2xl transform-gpu"
          ></motion.div>

          {/* SOFT CENTER GLOWING EMITTER LINE */}
          <motion.div
            initial={{ width: "8rem" }}
            whileInView={{ width: "min(26rem, 80vw)" }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-auto z-50 h-[2px] -translate-y-[6.5rem] bg-gradient-to-r from-transparent via-brand-blue to-transparent shadow-[0_0_15px_#6cb4ee]"
          ></motion.div>

          {/* BOTTOM CUTOFF MASK */}
          <div className="absolute inset-auto z-40 h-40 sm:h-44 w-full -translate-y-[12.5rem] bg-white dark:bg-black transition-colors duration-300"></div>
        </div>
      </div>

      <div className="relative z-50 flex flex-col items-center px-4 sm:px-6 w-full max-w-5xl mx-auto">
        {children}
      </div>
    </div>
  );
};
