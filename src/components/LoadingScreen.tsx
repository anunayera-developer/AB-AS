import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  isOpen: boolean;
  onEnter: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ isOpen, onEnter }) => {
  const [stage, setStage] = useState<'quote' | 'names'>('quote');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStage('names');
    }, 2400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cinematic-loader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            filter: 'blur(8px)',
            transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#101010] text-[#FFF9F5] px-6 text-center overflow-hidden"
        >
          {/* Animated ambient radial glow */}
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(104, 29, 50, 0.38) 0%, rgba(16, 16, 16, 0.96) 65%)',
            }}
          />
          <div className="film-grain absolute inset-0" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center">
            <AnimatePresence mode="wait">
              {stage === 'quote' ? (
                <motion.div
                  key="quote"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                  transition={{ duration: 0.9 }}
                  className="space-y-4"
                >
                  <p className="font-script text-3xl sm:text-4xl md:text-5xl text-[#F8E6E8] leading-relaxed">
                    Some stories are written by us.
                    <br />
                    Ours was written by destiny.
                  </p>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.6, delay: 0.3 }}
                    className="h-px w-36 mx-auto bg-gradient-to-r from-transparent via-[#C6A46C] to-transparent"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="names"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="font-script text-2xl sm:text-3xl text-[#D8A7A7] mb-6"
                  >
                    Some stories are written by us. Ours was written by destiny.
                  </motion.p>

                  {/* Delicate drawn flourish */}
                  <svg
                    viewBox="0 0 180 20"
                    className="w-36 h-4 mb-3 text-[#C6A46C]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M5 10 Q45 2 90 10 T175 10"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeDasharray="200"
                      initial={{ strokeDashoffset: 200, opacity: 0 }}
                      animate={{ strokeDashoffset: 0, opacity: 0.85 }}
                      transition={{ duration: 1.4, ease: 'easeInOut' }}
                    />
                  </svg>

                  <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-normal tracking-wide text-[#FFF9F5] leading-tight">
                    <motion.span
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 0.15 }}
                      className="block"
                    >
                      Anunay
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.7, delay: 0.35 }}
                      className="block font-script text-4xl sm:text-5xl text-[#C6A46C] my-1"
                    >
                      &amp;
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 0.5 }}
                      className="block"
                    >
                      Ananya
                    </motion.span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, letterSpacing: '0.18em' }}
                    animate={{ opacity: 1, letterSpacing: '0.3em' }}
                    transition={{ duration: 1.0, delay: 0.65 }}
                    className="mt-5 text-xs sm:text-sm uppercase text-[#C6A46C]"
                  >
                    10 April 2026 — Forever
                  </motion.p>

                  <motion.button
                    type="button"
                    onClick={onEnter}
                    whileHover={{ scale: 1.04, boxShadow: '0 0 42px rgba(198,164,108,0.38)' }}
                    whileTap={{ scale: 0.97 }}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.85, duration: 0.75 }}
                    className="mt-10 px-9 py-3.5 rounded-full border border-[#C6A46C]/70 bg-[#681D32]/80 hover:bg-[#681D32] text-[#FFF9F5] font-serif text-lg sm:text-xl tracking-wide shadow-[0_0_32px_rgba(198,164,108,0.22)] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C6A46C]"
                  >
                    Open Our Story ♡
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
