import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Play,
  Pause,
  BookOpen,
} from 'lucide-react';
import { PhotoItem } from '../types';

interface PhotoLightboxProps {
  photos: PhotoItem[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onOpenStory?: (chapterId: string) => void;
  initialSlideshow?: boolean;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  currentIndex,
  isOpen,
  onClose,
  onChangeIndex,
  onOpenStory,
  initialSlideshow = false,
}) => {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isSlideshow, setIsSlideshow] = useState(initialSlideshow);
  const touchStartRef = useRef<{ x: number; y: number; dist: number | null }>({
    x: 0,
    y: 0,
    dist: null,
  });
  const panStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const photo = photos[currentIndex];

  useEffect(() => {
    setIsSlideshow(initialSlideshow);
  }, [initialSlideshow, isOpen]);

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [currentIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChangeIndex((currentIndex + 1) % photos.length);
      else if (e.key === 'ArrowLeft')
        onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, currentIndex, photos.length, onClose, onChangeIndex]);

  useEffect(() => {
    if (!isOpen || !isSlideshow || photos.length <= 1) return;
    const id = window.setInterval(() => {
      onChangeIndex((currentIndex + 1) % photos.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [isOpen, isSlideshow, currentIndex, photos.length, onChangeIndex]);

  if (!isOpen || !photo) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchStartRef.current = { x: 0, y: 0, dist: Math.hypot(dx, dy) };
    } else if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        dist: null,
      };
      if (scale > 1) {
        panStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          ox: offset.x,
          oy: offset.y,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartRef.current.dist) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const newDist = Math.hypot(dx, dy);
      const ratio = newDist / touchStartRef.current.dist;
      setScale((prev) => Math.min(3.5, Math.max(1, Number((prev * ratio).toFixed(2)))));
      touchStartRef.current.dist = newDist;
    } else if (e.touches.length === 1 && scale > 1 && panStartRef.current) {
      setOffset({
        x: panStartRef.current.ox + (e.touches[0].clientX - panStartRef.current.x),
        y: panStartRef.current.oy + (e.touches[0].clientY - panStartRef.current.y),
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    panStartRef.current = null;
    if (scale === 1 && e.changedTouches.length === 1 && touchStartRef.current.dist === null) {
      const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
      if (Math.abs(dx) > 55) {
        if (dx < 0) onChangeIndex((currentIndex + 1) % photos.length);
        else onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] bg-[#101010]/96 text-[#FFF9F5] flex flex-col select-none"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/10 bg-black/30 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs sm:text-sm font-medium tracking-widest text-[#C6A46C] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
            <span className="hidden sm:inline text-white/30">•</span>
            <span className="truncate text-xs sm:text-sm text-[#F8E6E8]">{photo.eventName}</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSlideshow((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs transition-colors"
              title={isSlideshow ? 'Pause slideshow' : 'Play slideshow'}
            >
              {isSlideshow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isSlideshow ? 'Pause' : 'Slideshow'}</span>
            </button>

            <button
              type="button"
              onClick={() => setScale((s) => Math.min(3.5, Number((s + 0.5).toFixed(1))))}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))));
                if (scale <= 1.5) setOffset({ x: 0, y: 0 });
              }}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {scale > 1 && (
              <button
                type="button"
                onClick={() => {
                  setScale(1);
                  setOffset({ x: 0, y: 0 });
                }}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                title="Reset zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-[#681D32] transition-colors ml-1"
              title="Close (Esc)"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main image stage (original aspect ratio, never cropped or stretched) */}
        <div
          className="relative flex-1 flex items-center justify-center overflow-hidden p-3 sm:p-8"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {photos.length > 1 && (
            <button
              type="button"
              onClick={() => onChangeIndex((currentIndex - 1 + photos.length) % photos.length)}
              className="absolute left-2 sm:left-5 z-10 p-2.5 sm:p-3 rounded-full bg-black/50 hover:bg-[#681D32] border border-white/15 transition-colors"
              aria-label="Previous photograph"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          <img
            key={photo.id}
            src={photo.fullUrl}
            alt={photo.caption}
            onDoubleClick={() => {
              if (scale > 1) {
                setScale(1);
                setOffset({ x: 0, y: 0 });
              } else {
                setScale(2);
              }
            }}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transition: panStartRef.current ? 'none' : 'transform 200ms ease-out',
            }}
            className="max-h-full max-w-full object-contain rounded-sm shadow-2xl"
          />

          {photos.length > 1 && (
            <button
              type="button"
              onClick={() => onChangeIndex((currentIndex + 1) % photos.length)}
              className="absolute right-2 sm:right-5 z-10 p-2.5 sm:p-3 rounded-full bg-black/50 hover:bg-[#681D32] border border-white/15 transition-colors"
              aria-label="Next photograph"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}
        </div>

        {/* Bottom caption & story link */}
        <div className="px-4 sm:px-8 py-4 border-t border-white/10 bg-black/40 backdrop-blur-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <p className="font-serif text-base sm:text-lg text-[#FFF9F5]">{photo.caption}</p>
            <p className="text-xs text-[#D8A7A7]/90 mt-0.5">
              {photo.eventName}
              {photo.displayDate ? ` • ${photo.displayDate}` : ''}
            </p>
          </div>

          {onOpenStory && !photo.reservedForFinale && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStory(photo.chapterId);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#681D32] hover:bg-[#7d243d] border border-[#C6A46C]/40 text-xs sm:text-sm text-[#FFF9F5] transition-colors shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#C6A46C]" />
              Read Chapter Story
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
