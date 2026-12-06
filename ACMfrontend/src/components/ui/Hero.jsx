import React from "react";
import { motion } from "framer-motion";
import { LampContainer } from "./lamp";

export default function Hero({ children, description }) {
  return (
    <section className="relative w-full min-h-[78dvh] sm:min-h-[85dvh] md:min-h-dvh overflow-x-clip bg-transparent z-10 flex items-center justify-center">
      <LampContainer>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="py-4 text-center tracking-tight leading-tight md:leading-snug flex flex-col items-center justify-center gap-2 max-w-full"
        >
          {children}
          {description && (
            <p className="mt-4 max-w-[60ch] text-center text-sm sm:text-base md:text-lg text-gray-600 dark:text-gray-300 font-normal px-2">
              {description}
            </p>
          )}
        </motion.h1>
      </LampContainer>
    </section>
  );
}
