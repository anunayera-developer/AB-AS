import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Pause,
  Play,
  Square,
  Maximize2,
  Feather,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { PhotoItem, StoryChapter } from '../types';
import { NarrationMode } from '../hooks/useSpeechNarration';
import { LiveSinceAugust12Inline } from './RelationshipCounters';

interface MemoryModalProps {
  chapter: StoryChapter | null;
  photos: PhotoItem[];
  hasPrevChapter: boolean;
  hasNextChapter: boolean;
  onClose: () => void;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  onOpenLightbox: (photos: PhotoItem[], index: number) => void;
  narrationMode: NarrationMode;
  activeNarratingChapterId: string | null;
  activeParagraphIndex: number;
  onNarrateChapter: (chapterId: string) => void;
  onPauseNarration: () => void;
  onResumeNarration: () => void;
  onStopNarration: () => void;
}

export const MemoryModal: React.FC<MemoryModalProps> = ({
  chapter,
  photos,
  hasPrevChapter,
  hasNextChapter,
  onClose,
  onPrevChapter,
  onNextChapter,
  onOpenLightbox,
  narrationMode,
  activeNarratingChapterId,
  activeParagraphIndex,
  onNarrateChapter,
  onPauseNarration,
  onResumeNarration,
  onStopNarration,
}) => {
  const [photoIdx, setPhotoIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPhotoIdx(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [chapter?.id]);

  useEffect(() => {
    if (!chapter) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (photos.length > 1 && e.key === 'ArrowRight') {
        setPhotoIdx((i) => (i + 1) % photos.length);
      } else if (photos.length > 1 && e.key === 'ArrowLeft') {
        setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chapter, photos.length, onClose]);

  if (!chapter) return null;

  const isThisChapterNarrating = activeNarratingChapterId === chapter.id && narrationMode !== 'idle';
  const currentPhoto = photos[photoIdx];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/78 backdrop-blur-md p-0 sm:p-4 md:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[92vh] max-w-4xl bg-[#FFF9F5] sm:rounded-3xl shadow-2xl border border-[#C6A46C]/35 flex flex-col overflow-hidden"
        >
          {/* Sticky modal header */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-7 py-4 border-b border-[#D8A7A7]/30 bg-[#FFF9F5]/95 backdrop-blur-sm shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#681D32]">
                  Chapter {chapter.chapterNumber}
                </span>
                {chapter.dateLabel && (
                  <>
                    <span className="text-[#C6A46C]">•</span>
                    <span className="text-xs text-[#C6A46C] font-medium">{chapter.dateLabel}</span>
                  </>
                )}
              </div>
              <h2 className="font-serif text-xl sm:text-2xl md:text-3xl text-[#101010] font-medium truncate">
                {chapter.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isThisChapterNarrating ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNarrateChapter(chapter.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-[#FFF9F5] text-xs font-medium transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C6A46C]" />
                  <span className="hidden sm:inline">Read Aloud</span>
                </motion.button>
              ) : (
                <div className="inline-flex items-center gap-1 bg-[#F8E6E8] rounded-full p-1">
                  {narrationMode === 'playing' ? (
                    <button
                      type="button"
                      onClick={onPauseNarration}
                      className="p-1.5 rounded-full bg-[#681D32] text-white"
                      title="Pause narration"
                    >
                      <Pause className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onResumeNarration}
                      className="p-1.5 rounded-full bg-[#681D32] text-white"
                      title="Resume narration"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onStopNarration}
                    className="p-1.5 rounded-full hover:bg-[#681D32]/15 text-[#681D32]"
                    title="Stop narration"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-[#F8E6E8]/80 hover:bg-[#681D32] text-[#681D32] hover:text-white transition-colors"
                aria-label="Close memory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable content body with animated chapter transitions */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto romantic-scroll px-4 sm:px-8 py-6"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32 }}
                className="space-y-7"
              >
                {photos.length > 0 && currentPhoto ? (
                  <div className="space-y-3">
                    <div
                      className="relative rounded-2xl bg-[#101010] overflow-hidden flex items-center justify-center min-h-[260px] sm:min-h-[380px] max-h-[55vh]"
                      onTouchStart={(e) => {
                        touchStartX.current = e.touches[0].clientX;
                      }}
                      onTouchEnd={(e) => {
                        if (touchStartX.current === null || photos.length <= 1) return;
                        const dx = e.changedTouches[0].clientX - touchStartX.current;
                        if (dx < -45) setPhotoIdx((i) => (i + 1) % photos.length);
                        else if (dx > 45) setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
                        touchStartX.current = null;
                      }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={currentPhoto.id}
                          src={currentPhoto.fullUrl}
                          alt={currentPhoto.caption}
                          initial={{ opacity: 0, scale: 0.985 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.985 }}
                          transition={{ duration: 0.28 }}
                          onClick={() => onOpenLightbox(photos, photoIdx)}
                          className="max-h-[55vh] w-auto max-w-full object-contain cursor-zoom-in"
                        />
                      </AnimatePresence>

                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs font-medium text-[#FFF9F5] tabular-nums">
                        {String(photoIdx + 1).padStart(2, '0')} /{' '}
                        {String(photos.length).padStart(2, '0')}
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenLightbox(photos, photoIdx)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-[#681D32] text-white transition-colors"
                        title="View full-screen"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>

                      {photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 hover:bg-[#681D32] text-white transition-colors"
                            aria-label="Previous photograph"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 hover:bg-[#681D32] text-white transition-colors"
                            aria-label="Next photograph"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1">
                      <p className="font-serif italic text-base text-[#681D32]">
                        {chapter.specialType === 'august17' && photoIdx === 0
                          ? 'Our first picture. The beginning of so many more.'
                          : currentPhoto.caption}
                      </p>
                      {currentPhoto.displayDate && (
                        <span className="text-xs text-[#101010]/55">{currentPhoto.displayDate}</span>
                      )}
                    </div>

                    {photos.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto pb-1 romantic-scroll">
                        {photos.map((p, i) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPhotoIdx(i)}
                            className={`relative shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 transition-all ${
                              i === photoIdx
                                ? 'border-[#681D32] scale-105 shadow-md'
                                : 'border-transparent opacity-65 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={p.thumbUrl}
                              alt=""
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-gradient-to-br from-[#F8E6E8]/70 via-white to-[#FFF9F5] border border-[#C6A46C]/35 p-6 text-center shadow-sm">
                    <Feather className="w-6 h-6 text-[#681D32] mx-auto mb-2" />
                    <p className="font-script text-3xl text-[#681D32]">Written from the heart</p>
                    {chapter.location && (
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C6A46C] mt-1">
                        {chapter.location}
                      </p>
                    )}
                  </div>
                )}

                {chapter.specialType === 'august12' && <LiveSinceAugust12Inline />}

                <div className="rounded-2xl bg-white/85 border border-[#D8A7A7]/25 p-5 sm:p-8 shadow-sm space-y-4">
                  {chapter.expandedStory.map((paragraph, pIdx) => {
                    const isHighlighted =
                      isThisChapterNarrating && activeParagraphIndex === pIdx;
                    return (
                      <motion.p
                        key={pIdx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(pIdx * 0.04, 0.35) }}
                        className={`text-base sm:text-[17px] leading-[1.8] transition-colors duration-300 rounded-lg px-2 py-0.5 -mx-2 ${
                          isHighlighted
                            ? 'bg-[#F8E6E8] text-[#681D32] font-medium'
                            : 'text-[#101010]/90'
                        }`}
                      >
                        {paragraph}
                      </motion.p>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer: Previous / Next Memory */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-7 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#D8A7A7]/30 bg-[#FFF9F5] shrink-0">
            <motion.button
              type="button"
              whileHover={{ x: -2 }}
              disabled={!hasPrevChapter}
              onClick={onPrevChapter}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8A7A7]/50 text-xs sm:text-sm text-[#681D32] hover:bg-[#F8E6E8] disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Memory
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              disabled={!hasNextChapter}
              onClick={onNextChapter}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-xs sm:text-sm text-[#FFF9F5] disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              Next Memory
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
