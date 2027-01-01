import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  AlertCircle,
} from 'lucide-react';
import { NarrationMode } from '../hooks/useSpeechNarration';
import { PhotoItem, StoryChapter } from '../types';

interface StorytellerBarProps {
  isSupported: boolean;
  mode: NarrationMode;
  isStoryMode: boolean;
  activeChapter: StoryChapter | null;
  customTitle: string | null;
  activePhoto: PhotoItem | null;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  onSelectVoice: (uri: string) => void;
  rate: number;
  onChangeRate: (rate: number) => void;
  progress: number;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onStop: () => void;
  onPrevChapter: () => void;
  onNextChapter: () => void;
}

export const StorytellerBar: React.FC<StorytellerBarProps> = ({
  isSupported,
  mode,
  isStoryMode,
  activeChapter,
  customTitle,
  activePhoto,
  voices,
  selectedVoiceURI,
  onSelectVoice,
  rate,
  onChangeRate,
  progress,
  onPause,
  onResume,
  onRestart,
  onStop,
  onPrevChapter,
  onNextChapter,
}) => {
  const isVisible = mode !== 'idle' || Boolean(customTitle);
  if (!isVisible) return null;

  const title = customTitle || (activeChapter ? `Ch. ${activeChapter.chapterNumber}: ${activeChapter.title}` : 'Story Narration');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[440px] z-[68] rounded-2xl bg-[#101010]/95 text-[#FFF9F5] border border-[#C6A46C]/45 shadow-2xl backdrop-blur-md p-3.5 sm:p-4"
      >
        {!isSupported ? (
          <div className="flex items-start gap-3 text-xs text-[#F8E6E8]">
            <AlertCircle className="w-4 h-4 text-[#C6A46C] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">Speech narration is not supported in this browser.</p>
              <p className="text-white/70 mt-0.5">
                You can still read every chapter and letter directly on screen.
              </p>
            </div>
            <button type="button" onClick={onStop} className="text-xs underline">
              Dismiss
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {activePhoto ? (
                <img
                  src={activePhoto.thumbUrl}
                  alt=""
                  className="w-11 h-11 rounded-xl object-cover border border-[#C6A46C]/40 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-[#681D32] flex items-center justify-center shrink-0">
                  <Volume2 className="w-5 h-5 text-[#C6A46C]" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A46C]">
                  {isStoryMode ? 'Full Story Mode' : 'Reading Aloud'}
                </p>
                <p className="font-serif text-base sm:text-lg truncate text-[#FFF9F5]">{title}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#C6A46C] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Playback controls */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {!customTitle && (
                  <button
                    type="button"
                    onClick={onPrevChapter}
                    className="p-2 rounded-full hover:bg-white/10 text-white/85"
                    title="Previous chapter"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                )}

                {mode === 'playing' ? (
                  <button
                    type="button"
                    onClick={onPause}
                    className="p-2.5 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-white"
                    title="Pause"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onResume}
                    className="p-2.5 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-white"
                    title="Resume"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRestart}
                  className="p-2 rounded-full hover:bg-white/10 text-white/85"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {!customTitle && (
                  <button
                    type="button"
                    onClick={onNextChapter}
                    className="p-2 rounded-full hover:bg-white/10 text-white/85"
                    title="Next chapter"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onStop}
                  className="p-2 rounded-full hover:bg-white/10 text-[#D8A7A7]"
                  title="Stop"
                >
                  <Square className="w-4 h-4" />
                </button>
              </div>

              {/* Speed & Voice */}
              <div className="flex items-center gap-1.5">
                <select
                  value={rate}
                  onChange={(e) => onChangeRate(Number(e.target.value))}
                  aria-label="Narration speed"
                  className="rounded-lg bg-white/10 text-xs text-[#FFF9F5] px-2 py-1 border border-white/15 focus:outline-none"
                >
                  <option value={0.85} className="text-black">0.85x</option>
                  <option value={0.95} className="text-black">0.95x</option>
                  <option value={1.1} className="text-black">1.1x</option>
                  <option value={1.25} className="text-black">1.25x</option>
                </select>

                {voices.length > 0 && (
                  <select
                    value={selectedVoiceURI}
                    onChange={(e) => onSelectVoice(e.target.value)}
                    aria-label="Narration voice"
                    className="max-w-[115px] rounded-lg bg-white/10 text-xs text-[#FFF9F5] px-2 py-1 border border-white/15 focus:outline-none truncate"
                  >
                    {voices.slice(0, 12).map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI} className="text-black">
                        {v.name.replace(/Microsoft |Google /g, '')}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
