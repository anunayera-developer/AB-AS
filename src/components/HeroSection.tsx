import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { BookOpen, Headphones, Images, ChevronDown } from 'lucide-react';
import { PhotoItem } from '../types';

interface HeroSectionProps {
  heroPhoto: PhotoItem | null;
  onBeginStory: () => void;
  onListenStory: () => void;
  onViewMemories: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroPhoto,
  onBeginStory,
  onListenStory,
  onViewMemories,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#101010] text-[#FFF9F5]"
    >
      {/* Real couple photograph background with gentle parallax */}
      {heroPhoto && (
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          initial={{ scale: 1.1, opacity: 0.5 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={heroPhoto.fullUrl}
            alt="Anunay and Ananya"
            className="w-full h-full object-cover object-center opacity-55"
          />
        </motion.div>
      )}

      {/* Cinematic warm gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.58) 0%, rgba(104,29,50,0.42) 50%, rgba(16,16,16,0.92) 100%)',
        }}
      />
      <div className="film-grain absolute inset-0" />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-4xl 2xl:max-w-5xl mx-auto px-5 sm:px-8 pt-24 pb-24 text-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85 }}
          className="font-script text-2xl sm:text-3xl 2xl:text-4xl text-[#F8E6E8] mb-3"
        >
          For Ananya Sumesh, with all my heart
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-4xl sm:text-6xl md:text-7xl 2xl:text-8xl font-medium tracking-tight text-[#FFF9F5] leading-[1.08]"
        >
          The Internship That Became Forever
        </motion.h1>

        {/* Champagne gold divider flourish */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.1, delay: 0.3 }}
          className="mx-auto mt-5 h-px w-44 bg-gradient-to-r from-transparent via-[#C6A46C] to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.32 }}
          className="mt-5 font-serif italic text-xl sm:text-2xl text-[#D8A7A7] max-w-2xl mx-auto"
        >
          I had to be there. You chose to be there. And somehow, we found each other.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.44 }}
          className="mt-6 text-sm sm:text-base text-[#FFF9F5]/85 leading-relaxed max-w-md mx-auto space-y-1"
        >
          <p>One compulsory internship.</p>
          <p>One unexpected decision.</p>
          <p>Two different classrooms.</p>
          <p className="text-[#C6A46C] font-medium">And a lifetime of memories in the making.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.56 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={onBeginStory}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-[#FFF9F5] border border-[#C6A46C]/50 font-medium text-sm sm:text-base shadow-lg transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#C6A46C]" />
            Begin Our Story
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={onListenStory}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FFF9F5]/12 hover:bg-[#FFF9F5]/20 text-[#FFF9F5] border border-[#FFF9F5]/30 backdrop-blur-sm font-medium text-sm sm:text-base transition-colors"
          >
            <Headphones className="w-4 h-4 text-[#D8A7A7]" />
            Listen to Our Story
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={onViewMemories}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-transparent hover:bg-[#C6A46C]/15 text-[#FFF9F5] border border-[#C6A46C]/60 font-medium text-sm sm:text-base transition-colors"
          >
            <Images className="w-4 h-4 text-[#C6A46C]" />
            View All Memories
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={onBeginStory}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.75, y: [0, 6, 0] }}
        transition={{
          opacity: { delay: 1.2, duration: 0.8 },
          y: { delay: 1.2, duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-[11px] uppercase tracking-[0.22em] text-[#F8E6E8]/80 hover:text-[#C6A46C] transition-colors"
      >
        <span>Scroll</span>
        <ChevronDown className="w-4 h-4" />
      </motion.button>
    </section>
  );
};
