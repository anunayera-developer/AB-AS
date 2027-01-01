import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car,
  Footprints,
  X,
  ChevronRight,
  ChevronLeft,
  Volume2,
  BookOpen,
  MapPin,
  Sparkles,
  Feather,
  Images,
  Heart,
  Play,
  Pause,
} from 'lucide-react';
import { PhotoItem, StoryChapter } from '../types';

interface StoryJourneyGameProps {
  isOpen: boolean;
  chapters: StoryChapter[];
  photosByChapter: Record<string, PhotoItem[]>;
  onClose: () => void;
  onElaborateChapter: (chapter: StoryChapter) => void;
  onNarrateChapter: (chapterId: string) => void;
  onGoToFinale: () => void;
}

const STOP_HEIGHT = 138;
const TOP_PAD = 72;

export const StoryJourneyGame: React.FC<StoryJourneyGameProps> = ({
  isOpen,
  chapters,
  photosByChapter,
  onClose,
  onElaborateChapter,
  onNarrateChapter,
  onGoToFinale,
}) => {
  const [vehicle, setVehicle] = useState<'car' | 'walk'>('car');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showPopup, setShowPopup] = useState(true);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const stopRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const roadPathRef = useRef<SVGPathElement | null>(null);

  const [avatarPos, setAvatarPos] = useState<{ xPct: number; y: number; progressRatio: number }>({
    xPct: 26,
    y: TOP_PAD,
    progressRatio: 0,
  });
  const currentLengthRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  const stops = useMemo(() => {
    return chapters.map((ch, idx) => {
      const col = idx % 2 === 0 ? 26 : 74;
      const y = TOP_PAD + idx * STOP_HEIGHT;
      return { chapter: ch, xPct: col, y, idx };
    });
  }, [chapters]);

  const svgHeight = TOP_PAD * 2 + Math.max(0, chapters.length - 1) * STOP_HEIGHT;

  const roadPathD = useMemo(() => {
    if (stops.length === 0) return '';
    let d = `M ${stops[0].xPct} ${stops[0].y}`;
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      const midY = (a.y + b.y) / 2;
      d += ` C ${a.xPct} ${midY}, ${b.xPct} ${midY}, ${b.xPct} ${b.y}`;
    }
    return d;
  }, [stops]);

  const activeStop = stops[currentIdx];
  const activeChapter = activeStop?.chapter;
  const activePhotos = activeChapter ? photosByChapter[activeChapter.id] || [] : [];
  const activeCover = activePhotos[0];

  useEffect(() => {
    if (!isOpen) return;
    const el = stopRefs.current[currentIdx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const pathEl = roadPathRef.current;
    if (!pathEl || stops.length <= 1) return;

    const totalLen = pathEl.getTotalLength();
    const targetLen = (currentIdx / (stops.length - 1)) * totalLen;
    const startLen = currentLengthRef.current;
    const duration = Math.min(
      1050,
      Math.max(400, Math.abs(targetLen - startLen) * (vehicle === 'car' ? 1.35 : 2.0))
    );
    const startTime = performance.now();

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const len = startLen + (targetLen - startLen) * eased;
      currentLengthRef.current = len;
      const pt = pathEl.getPointAtLength(len);
      setAvatarPos({
        xPct: pt.x,
        y: pt.y,
        progressRatio: totalLen > 0 ? len / totalLen : 0,
      });

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [currentIdx, isOpen, stops.length, vehicle]);

  // Auto-Drive / Auto-Walk cruise timer
  useEffect(() => {
    if (!isOpen || !isAutoPlay) return;
    if (currentIdx >= chapters.length - 1) {
      setIsAutoPlay(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setCurrentIdx((i) => Math.min(chapters.length - 1, i + 1));
      setShowPopup(true);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [isOpen, isAutoPlay, currentIdx, chapters.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowDown' ||
        e.key === 'd' ||
        e.key === 's'
      ) {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(chapters.length - 1, i + 1));
        setShowPopup(true);
      } else if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowUp' ||
        e.key === 'a' ||
        e.key === 'w'
      ) {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
        setShowPopup(true);
      } else if (e.key === 'Enter' && activeChapter) {
        onElaborateChapter(activeChapter);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, chapters.length, activeChapter, onClose, onElaborateChapter]);

  if (!isOpen) return null;

  const moveTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(chapters.length - 1, idx));
    setCurrentIdx(clamped);
    setShowPopup(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[55] bg-[#101010] text-[#FFF9F5] flex flex-col overflow-hidden"
    >
      {/* Top Game HUD */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#C6A46C]/25 bg-[#120d0f]/95 backdrop-blur-md shrink-0">
        <div className="min-w-0 flex items-center gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
                Memory Roadtrip
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#681D32]/60 border border-[#C6A46C]/30 text-[11px] text-[#F8E6E8] tabular-nums">
                {currentIdx + 1} / {chapters.length}
              </span>
            </div>
            <h2 className="font-serif text-lg sm:text-2xl text-[#FFF9F5] truncate">
              Drive or Walk Through Our Story
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsAutoPlay((a) => !a)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              isAutoPlay
                ? 'bg-[#C6A46C] text-[#101010] border-[#C6A46C]'
                : 'bg-white/10 hover:bg-white/20 text-[#FFF9F5] border-white/15'
            }`}
          >
            {isAutoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isAutoPlay ? 'Pause Cruise' : 'Auto Cruise'}</span>
          </button>

          <div className="inline-flex rounded-full bg-white/10 p-1 border border-white/15">
            <button
              type="button"
              onClick={() => setVehicle('car')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                vehicle === 'car'
                  ? 'bg-[#681D32] text-[#FFF9F5] shadow-sm'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Car className="w-3.5 h-3.5 text-[#C6A46C]" />
              <span className="hidden sm:inline">Car</span>
            </button>
            <button
              type="button"
              onClick={() => setVehicle('walk')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                vehicle === 'walk'
                  ? 'bg-[#681D32] text-[#FFF9F5] shadow-sm'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Footprints className="w-3.5 h-3.5 text-[#D8A7A7]" />
              <span className="hidden sm:inline">Walk</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-[#681D32] text-white transition-colors"
            aria-label="Exit Journey Mode"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Quick-Jump Milestone Scrubber */}
      <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2 bg-[#160f12] border-b border-white/10 overflow-x-auto romantic-scroll shrink-0">
        {chapters.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => {
              setIsAutoPlay(false);
              moveTo(idx);
            }}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
              idx === currentIdx
                ? 'bg-[#681D32] text-[#FFF9F5] border border-[#C6A46C]'
                : idx < currentIdx
                ? 'bg-[#3d1722]/70 text-[#D8A7A7] hover:text-white'
                : 'bg-white/5 text-white/55 hover:bg-white/15 hover:text-white'
            }`}
            title={ch.title}
          >
            {ch.chapterNumber}
          </button>
        ))}
      </div>

      {/* Main Scenic Zig-Zag Map + Rich Arrival Panel */}
      <div className="relative flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Scenic Map */}
        <div
          ref={scrollAreaRef}
          className="relative flex-1 overflow-y-auto romantic-scroll px-3 sm:px-8 py-6"
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 20%, rgba(104, 29, 50, 0.34) 0%, transparent 55%), radial-gradient(circle at 75% 70%, rgba(198, 164, 108, 0.12) 0%, transparent 50%), linear-gradient(180deg, #120b0e 0%, #0d0a0b 100%)',
          }}
        >
          {/* Subtle vintage map grid overlay */}
          <div
            className="pointer-events-none fixed inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #C6A46C 1px, transparent 1px), linear-gradient(to bottom, #C6A46C 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
            aria-hidden="true"
          />

          <div className="relative max-w-3xl mx-auto" style={{ height: `${svgHeight}px` }}>
            {/* Moving warm spotlight following the car/walker */}
            <div
              style={{
                left: `${avatarPos.xPct}%`,
                top: `${avatarPos.y}px`,
                background:
                  'radial-gradient(circle, rgba(198,164,108,0.22) 0%, rgba(104,29,50,0.12) 45%, transparent 72%)',
              }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-xl"
              aria-hidden="true"
            />

            {/* Zig-Zag Road SVG */}
            <svg
              viewBox={`0 0 100 ${svgHeight}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <path
                d={roadPathD}
                fill="none"
                stroke="rgba(198, 164, 108, 0.2)"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
              <path
                ref={roadPathRef}
                d={roadPathD}
                fill="none"
                stroke="#25161b"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d={roadPathD}
                fill="none"
                stroke="rgba(216, 167, 167, 0.65)"
                strokeWidth="1.5"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - avatarPos.progressRatio}
              />
              <path
                d={roadPathD}
                fill="none"
                stroke="#C6A46C"
                strokeWidth="0.45"
                strokeDasharray="2 2.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Memory Stop Pins */}
            {stops.map(({ chapter, xPct, y, idx }) => {
              const isActive = idx === currentIdx;
              const isVisited = idx < currentIdx;
              const cover = (photosByChapter[chapter.id] || [])[0];
              const isLeft = xPct < 50;

              return (
                <button
                  key={chapter.id}
                  ref={(el) => {
                    stopRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => moveTo(idx)}
                  style={{ left: `${xPct}%`, top: `${y}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none z-10"
                >
                  <div
                    className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-lg ${
                      isActive
                        ? 'bg-[#681D32] border-[#C6A46C] scale-110 shadow-[0_0_26px_rgba(198,164,108,0.6)]'
                        : isVisited
                        ? 'bg-[#3d1722] border-[#C6A46C]/65'
                        : 'bg-[#1a1316] border-white/25 group-hover:border-[#D8A7A7]'
                    }`}
                  >
                    {cover ? (
                      <img
                        src={cover.thumbUrl}
                        alt=""
                        className="w-full h-full rounded-full object-cover opacity-90"
                      />
                    ) : (
                      <MapPin className="w-4 h-4 text-[#C6A46C]" />
                    )}
                  </div>

                  {/* Full, readable stop label (wraps cleanly, never awkwardly cut off) */}
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 w-36 sm:w-52 pointer-events-none ${
                      isLeft
                        ? 'left-13 sm:left-16 text-left pl-2'
                        : 'right-13 sm:right-16 text-right pr-2'
                    }`}
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest ${
                        isActive ? 'text-[#C6A46C] font-semibold' : 'text-[#D8A7A7]/75'
                      }`}
                    >
                      <span>Ch. {chapter.chapterNumber}</span>
                      {chapter.dateLabel && (
                        <span className="hidden sm:inline text-white/45">
                          • {chapter.dateLabel}
                        </span>
                      )}
                    </div>
                    <span
                      className={`block font-serif text-xs sm:text-[15px] leading-snug line-clamp-2 transition-colors ${
                        isActive
                          ? 'text-[#FFF9F5] font-semibold drop-shadow'
                          : 'text-white/75 group-hover:text-white'
                      }`}
                    >
                      {chapter.title}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Animated Car / Walker Avatar */}
            {activeStop && (
              <div
                style={{
                  left: `${avatarPos.xPct}%`,
                  top: `${avatarPos.y}px`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none will-change-[left,top]"
              >
                <motion.div
                  animate={vehicle === 'walk' ? { y: [0, -4, 0] } : { scale: [1, 1.05, 1] }}
                  transition={{ duration: vehicle === 'walk' ? 0.55 : 1.4, repeat: Infinity }}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#C6A46C] to-[#9b7b46] text-[#101010] flex items-center justify-center shadow-[0_0_32px_rgba(198,164,108,0.85)] border-2 border-[#FFF9F5]"
                >
                  {vehicle === 'car' ? (
                    <Car className="w-6 h-6" />
                  ) : (
                    <Footprints className="w-6 h-6" />
                  )}
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* Rich Arrival Story Card Panel */}
        <AnimatePresence mode="wait">
          {showPopup && activeChapter && (
            <motion.aside
              key={activeChapter.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.22 }}
              className="lg:w-[440px] xl:w-[470px] shrink-0 paper-texture text-[#101010] border-t lg:border-t-0 lg:border-l border-[#C6A46C]/45 p-5 sm:p-7 flex flex-col justify-between shadow-2xl z-30 max-h-[54vh] lg:max-h-full overflow-y-auto romantic-scroll"
            >
              <div className="space-y-4">
                {/* Header badge */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D8A7A7]/30">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#681D32] text-[#FFF9F5] text-[11px] font-medium uppercase tracking-[0.16em]">
                    <Heart className="w-3 h-3 text-[#C6A46C] fill-[#C6A46C]" />
                    Stop {currentIdx + 1} • Ch. {activeChapter.chapterNumber}
                  </span>
                  {activeChapter.dateLabel && (
                    <span className="text-xs text-[#681D32]/80 font-medium">
                      {activeChapter.dateLabel}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="font-serif text-2xl sm:text-3xl text-[#681D32] font-medium leading-tight">
                  {activeChapter.title}
                </h3>

                {/* Polaroid Photo OR Vintage Letter Preview Card */}
                {activeCover ? (
                  <div className="polaroid-frame rounded-2xl">
                    <div className="relative rounded-xl overflow-hidden bg-[#F8E6E8]/40 aspect-[16/10]">
                      <img
                        src={activeCover.thumbUrl}
                        alt={activeChapter.title}
                        className="w-full h-full object-cover"
                      />
                      {activePhotos.length > 1 && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm text-[11px] text-[#FFF9F5]">
                          <Images className="w-3 h-3 text-[#C6A46C]" />
                          {activePhotos.length} photos
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white/80 border border-[#C6A46C]/35 p-4 sm:p-5 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between text-[#681D32]">
                      <span className="inline-flex items-center gap-1.5 font-script text-2xl">
                        <Feather className="w-4 h-4 text-[#C6A46C]" />
                        Memory Note
                      </span>
                      {activeChapter.location && (
                        <span className="text-[10px] uppercase tracking-widest text-[#C6A46C]">
                          {activeChapter.location}
                        </span>
                      )}
                    </div>
                    <p className="font-serif italic text-base text-[#101010]/75 leading-relaxed line-clamp-3">
                      “{activeChapter.expandedStory.slice(0, 2).join(' ')}”
                    </p>
                  </div>
                )}

                {/* Short explanation */}
                <p className="text-sm sm:text-base text-[#101010]/85 leading-relaxed">
                  {activeChapter.shortStory}
                </p>
              </div>

              {/* Action buttons */}
              <div className="mt-6 pt-4 border-t border-[#D8A7A7]/35 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onElaborateChapter(activeChapter)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-[#FFF9F5] text-xs sm:text-sm font-medium shadow-sm transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-[#C6A46C]" />
                    Elaborate &amp; View
                  </button>

                  <button
                    type="button"
                    onClick={() => onNarrateChapter(activeChapter.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#681D32]/35 bg-white hover:bg-[#F8E6E8] text-[#681D32] text-xs sm:text-sm font-medium transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                    Hear Memory
                  </button>
                </div>

                {currentIdx === chapters.length - 1 && (
                  <button
                    type="button"
                    onClick={onGoToFinale}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#101010] hover:bg-[#2a121a] text-[#C6A46C] text-xs sm:text-sm font-medium transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    Arrive at Finale: Those Eyes ♡
                  </button>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation Controls */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-[#C6A46C]/25 bg-[#120d0f] shrink-0">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => moveTo(currentIdx - 1)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 text-xs sm:text-sm transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <span className="hidden sm:inline text-xs text-white/55">
          Use Arrow Keys / WASD or tap any stop on the zig-zag road
        </span>

        <button
          type="button"
          disabled={currentIdx === chapters.length - 1}
          onClick={() => moveTo(currentIdx + 1)}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#681D32] hover:bg-[#7d243d] disabled:opacity-30 text-[#FFF9F5] border border-[#C6A46C]/50 text-xs sm:text-sm font-medium transition-colors"
        >
          {vehicle === 'car' ? 'Drive to Next Stop' : 'Walk to Next Stop'}
          <ChevronRight className="w-4 h-4 text-[#C6A46C]" />
        </button>
      </div>
    </motion.div>
  );
};
