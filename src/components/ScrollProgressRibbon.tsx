import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';

interface Sparkle {
  id: number;
  x: number;
  y: number;
}

export const ScrollProgressRibbon: React.FC = React.memo(() => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const id = Date.now() + Math.random();
      setSparkles((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => s.id !== id));
      }, 850);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <>
      {/* Top champagne-gold reading progress ribbon */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[55] bg-gradient-to-r from-[#D8A7A7] via-[#C6A46C] to-[#681D32]"
        aria-hidden="true"
      />

      {/* Subtle tap/click heart-sparkle */}
      <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden="true">
        <AnimatePresence>
          {sparkles.map((s) => (
            <motion.span
              key={s.id}
              initial={{ opacity: 0.85, scale: 0.4, x: s.x - 8, y: s.y - 8 }}
              animate={{ opacity: 0, scale: 1.5, y: s.y - 38 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="absolute text-[#C6A46C] text-sm select-none drop-shadow-sm"
            >
              ♡
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
});
