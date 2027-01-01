import React, { useMemo, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Volume2, Images, ArrowRight, Heart, Feather, Car } from 'lucide-react';
import { PhotoItem, StoryChapter } from '../types';
import { LiveSinceAugust12Inline } from './RelationshipCounters';

interface TimelineSectionProps {
  chapters: StoryChapter[];
  photosByChapter: Record<string, PhotoItem[]>;
  onSelectChapter: (chapter: StoryChapter) => void;
  onNarrateChapter: (chapterId: string) => void;
  onOpenJourneyGame: () => void;
  activeNarratingChapterId: string | null;
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({
  chapters,
  photosByChapter,
  onSelectChapter,
  onNarrateChapter,
  onOpenJourneyGame,
  activeNarratingChapterId,
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 85%'],
  });
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 25,
    restDelta: 0.001,
  });

  // Build delicate zig-zag SVG curve through the center corridor (never overlapping cards)
  const zigZagPath = useMemo(() => {
    const step = 100;
    const totalH = Math.max(1, chapters.length - 1) * step;
    let d = `M 50 0`;
    for (let i = 0; i < chapters.length - 1; i++) {
      const y1 = i * step;
      const y2 = (i + 1) * step;
      const midY = (y1 + y2) / 2;
      const sway = i % 2 === 0 ? 45.5 : 54.5;
      d += ` Q ${sway} ${midY}, 50 ${y2}`;
    }
    return { d, totalH };
  }, [chapters.length]);

  return (
    <section id="timeline" className="relative py-16 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-10 paper-texture">
      <div className="max-w-2xl lg:max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-14 sm:mb-20"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-[#C6A46C] font-medium">
            Chapter By Chapter
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#681D32] font-medium">
            Our Story In Moments
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#101010]/70 max-w-xl mx-auto">
            Click any chapter card to open its complete story, handwritten notes, and every
            photograph from that day.
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenJourneyGame}
            className="mt-6 inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-[#FFF9F5] border border-[#C6A46C]/55 text-xs sm:text-sm font-medium shadow-md transition-colors"
          >
            <Car className="w-4 h-4 text-[#C6A46C]" />
            Play Story Roadtrip (Drive / Walk Zig-Zag Route)
          </motion.button>
        </motion.div>

        {/* Zig-Zag Timeline Route on laptop/desktop (lg+) */}
        <div ref={timelineRef} className="relative">
          <svg
            viewBox={`0 0 100 ${zigZagPath.totalH || 100}`}
            preserveAspectRatio="none"
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-0"
            aria-hidden="true"
          >
            <path
              d={zigZagPath.d}
              fill="none"
              stroke="rgba(198, 164, 108, 0.3)"
              strokeWidth="0.45"
              strokeDasharray="1.4 1.4"
            />
            <motion.path
              d={zigZagPath.d}
              fill="none"
              stroke="#681D32"
              strokeWidth="0.4"
              strokeOpacity="0.55"
              style={{ pathLength: spineScaleY }}
            />
          </svg>

          <div className="space-y-8 sm:space-y-12 lg:space-y-14">
            {chapters.map((chapter, idx) => {
              const chapterPhotos = photosByChapter[chapter.id] || [];
              const coverPhoto = chapterPhotos[0];
              const stackPhotos = chapterPhotos.slice(1, 4);
              const isEven = idx % 2 === 0;
              const isNarrating = activeNarratingChapterId === chapter.id;

              return (
                <motion.div
                  key={chapter.id}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative flex flex-col lg:flex-row items-center gap-6 lg:gap-10 ${
                    isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
                  }`}
                >
                  {/* Animated timeline center dot */}
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.12 }}
                    className="hidden lg:flex absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FFF9F5] border-2 border-[#681D32] shadow-[0_0_0_4px_rgba(198,164,108,0.2)] z-10 items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#C6A46C]" />
                  </motion.div>

                  {/* Card */}
                  <div className="relative z-10 w-full lg:w-[calc(50%-3rem)]">
                    <motion.article
                      role="button"
                      tabIndex={0}
                      whileHover={{ y: -5 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                      onClick={() => onSelectChapter(chapter)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectChapter(chapter);
                        }
                      }}
                      className={`group cursor-pointer rounded-3xl bg-white border transition-all duration-300 p-5 sm:p-6 shadow-polaroid hover:shadow-letter ${
                        isNarrating
                          ? 'border-[#681D32] ring-2 ring-[#681D32]/25'
                          : 'border-[#D8A7A7]/35 hover:border-[#C6A46C]/80'
                      }`}
                    >
                      {/* Top meta row */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F8E6E8] text-[#681D32] text-[11px] font-semibold tracking-[0.16em] uppercase">
                            Chapter {chapter.chapterNumber}
                          </span>
                          {chapter.dateLabel && (
                            <span className="text-xs text-[#C6A46C] font-medium">
                              {chapter.dateLabel}
                            </span>
                          )}
                        </div>

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onNarrateChapter(chapter.id);
                          }}
                          title="Listen to this chapter"
                          aria-label={`Listen to Chapter ${chapter.chapterNumber}`}
                          className={`p-2 rounded-full transition-colors ${
                            isNarrating
                              ? 'bg-[#681D32] text-[#FFF9F5]'
                              : 'bg-[#F8E6E8]/70 hover:bg-[#681D32] text-[#681D32] hover:text-[#FFF9F5]'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </motion.button>
                      </div>

                      {/* Cover photo in tactile Polaroid frame */}
                      {coverPhoto ? (
                        <div
                          className={`relative mb-4 polaroid-frame rounded-2xl transition-transform duration-500 ease-out ${
                            isEven
                              ? '-rotate-[0.8deg] group-hover:rotate-0'
                              : 'rotate-[0.8deg] group-hover:rotate-0'
                          }`}
                        >
                          <div className="relative overflow-hidden rounded-xl bg-[#F8E6E8]/40 aspect-[4/3]">
                            <img
                              src={coverPhoto.thumbUrl}
                              alt={chapter.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out"
                            />
                            {chapter.specialType === 'august17' && (
                              <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-black/55 backdrop-blur-sm px-3 py-1.5 text-center">
                                <p className="font-script text-lg sm:text-xl text-[#FFF9F5]">
                                  Our first picture. The beginning of so many more.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="mb-4 rounded-2xl bg-gradient-to-br from-[#F8E6E8]/60 to-[#FFF9F5] border border-[#C6A46C]/25 p-5 flex items-center gap-3.5 group-hover:border-[#C6A46C]/55 transition-colors">
                          <div className="w-10 h-10 rounded-full bg-[#681D32]/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                            <Feather className="w-5 h-5 text-[#681D32]" />
                          </div>
                          <div>
                            <p className="font-script text-xl text-[#681D32]">
                              A handwritten memory
                            </p>
                            <p className="text-xs text-[#101010]/60">
                              {chapter.location || 'From the days before we took photos together'}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="font-serif text-2xl sm:text-[26px] text-[#681D32] font-medium leading-snug group-hover:text-[#101010] transition-colors">
                        {chapter.title}
                      </h3>

                      {/* Short story */}
                      <p className="mt-2.5 text-sm sm:text-[15px] text-[#101010]/80 leading-relaxed">
                        {chapter.shortStory}
                      </p>

                      {/* Special August 12 live counter */}
                      {chapter.specialType === 'august12' && <LiveSinceAugust12Inline />}

                      {/* Bottom row: photo stack + count + CTA */}
                      <div className="mt-5 pt-4 border-t border-[#D8A7A7]/25 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          {stackPhotos.length > 0 && (
                            <div className="flex -space-x-2 group-hover:space-x-0.5 transition-all duration-300">
                              {stackPhotos.map((sp) => (
                                <img
                                  key={sp.id}
                                  src={sp.thumbUrl}
                                  alt=""
                                  loading="lazy"
                                  className="w-7 h-7 rounded-full object-cover ring-2 ring-white transition-transform duration-300 group-hover:scale-105"
                                />
                              ))}
                            </div>
                          )}
                          <span className="inline-flex items-center gap-1 text-xs text-[#681D32]/80 font-medium">
                            {chapterPhotos.length > 0 ? (
                              <>
                                <Images className="w-3.5 h-3.5 text-[#C6A46C]" />
                                {chapterPhotos.length}{' '}
                                {chapterPhotos.length === 1 ? 'photograph' : 'photographs'}
                              </>
                            ) : (
                              <>
                                <Heart className="w-3.5 h-3.5 text-[#D8A7A7]" />
                                Story Letter
                              </>
                            )}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#681D32] group-hover:translate-x-1 transition-transform duration-300">
                          Read Our Memory
                          <ArrowRight className="w-4 h-4 text-[#C6A46C]" />
                        </span>
                      </div>
                    </motion.article>
                  </div>

                  {/* Spacer for alternating desktop layout */}
                  <div className="hidden lg:block lg:w-[calc(50%-3rem)]" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
