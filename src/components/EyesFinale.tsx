import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { PhotoItem } from '../types';

interface EyesFinaleProps {
  eyesPhoto: PhotoItem | null;
  onViewed: () => void;
  onOpenLetter: () => void;
}

const LEAD_LINES = [
  'Before all the conversations...',
  'Before the midnight calls...',
  'Before our friendship...',
  'Before our first photograph...',
  'Before our first kiss...',
  'Before you became mine...',
  'There was something I fell for first.',
];

export const EyesFinale: React.FC<EyesFinaleProps> = ({
  eyesPhoto,
  onViewed,
  onOpenLetter,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const [revealedCount, setRevealedCount] = useState(0);
  const [showPhoto, setShowPhoto] = useState(false);

  useEffect(() => {
    if (!inView) return;
    onViewed();

    if (revealedCount < LEAD_LINES.length) {
      const t = window.setTimeout(() => {
        setRevealedCount((c) => c + 1);
      }, 900);
      return () => window.clearTimeout(t);
    }

    if (!showPhoto) {
      const t = window.setTimeout(() => {
        setShowPhoto(true);
      }, 950);
      return () => window.clearTimeout(t);
    }
  }, [inView, revealedCount, showPhoto, onViewed]);

  return (
    <section
      id="finale"
      ref={sectionRef}
      className="relative min-h-[100dvh] bg-[#101010] text-[#FFF9F5] py-20 sm:py-32 px-5 sm:px-8 flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Subtle burgundy atmospheric heartbeat glow */}
      <motion.div
        animate={{ scale: [1, 1.09, 1], opacity: [0.65, 0.95, 0.65] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(104, 29, 50, 0.34) 0%, rgba(16, 16, 16, 0.98) 70%)',
        }}
      />
      <div className="film-grain absolute inset-0" />

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        {/* Sequential lead-in sentences */}
        <div className="space-y-4 sm:space-y-5 min-h-[260px] flex flex-col justify-center">
          {LEAD_LINES.map((line, i) => {
            const visible = i < revealedCount;
            const isLast = i === LEAD_LINES.length - 1;
            return (
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 10 }}
                animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.9 }}
                className={
                  isLast
                    ? 'font-serif italic text-2xl sm:text-3xl text-[#C6A46C] pt-3'
                    : 'font-serif text-xl sm:text-2xl text-[#F8E6E8]/85'
                }
              >
                {line}
              </motion.p>
            );
          })}
        </div>

        {/* The special photograph of Ananya's eyes */}
        {showPhoto && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 space-y-8"
          >
            {eyesPhoto && (
              <div className="relative mx-auto max-w-lg rounded-3xl overflow-hidden border border-[#C6A46C]/40 shadow-[0_0_60px_rgba(104,29,50,0.45)] bg-black">
                <motion.img
                  src={eyesPhoto.fullUrl}
                  alt="Ananya's Eyes"
                  initial={{ scale: 1.0 }}
                  animate={{ scale: 1.05 }}
                  transition={{ duration: 12, ease: 'easeOut' }}
                  className="w-full h-auto block object-contain"
                />
              </div>
            )}

            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 1.0 }}
              className="font-script text-5xl sm:text-6xl text-[#C6A46C]"
            >
              Those Eyes.
            </motion.h2>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 1.2 }}
              className="font-serif text-lg sm:text-xl text-[#FFF9F5]/90 leading-relaxed space-y-2 max-w-xl mx-auto"
            >
              <p>The eyes I fell for on April 10th.</p>
              <p>The eyes I kept searching for in another classroom.</p>
              <p>The eyes I once made cry.</p>
              <p>The eyes I slowly learned to understand.</p>
              <p>The eyes I looked into when we finally became us.</p>
              <p className="pt-4 text-[#D8A7A7] italic text-xl sm:text-2xl">
                And the eyes I hope to look into for the rest of my life.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8, duration: 0.9 }}
              className="pt-6"
            >
              <button
                type="button"
                onClick={onOpenLetter}
                className="px-8 py-4 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-[#FFF9F5] border border-[#C6A46C]/60 font-serif text-lg sm:text-xl tracking-wide shadow-[0_0_35px_rgba(198,164,108,0.28)] transition-all"
              >
                One Last Letter For You ♡
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
