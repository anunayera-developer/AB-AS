import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, RotateCcw, Images, MailOpen } from 'lucide-react';
import { LOVE_LETTER_PARAGRAPHS } from '../data/chapters';

interface FinalLoveLetterProps {
  isOpen: boolean;
  onClose: () => void;
  onReliveStory: () => void;
  onViewMemories: () => void;
  onListenLetter: () => void;
}

export const FinalLoveLetter: React.FC<FinalLoveLetterProps> = ({
  isOpen,
  onClose,
  onReliveStory,
  onViewMemories,
  onListenLetter,
}) => {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setEnvelopeOpened(false);
      return;
    }
    const t = window.setTimeout(() => setEnvelopeOpened(true), 850);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[65] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl my-auto"
        >
          {!envelopeOpened ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="relative mx-auto max-w-md rounded-3xl bg-gradient-to-br from-[#681D32] to-[#42101e] border border-[#C6A46C]/60 p-10 text-center text-[#FFF9F5] shadow-2xl overflow-hidden"
            >
              {/* Animated envelope top flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: -160, opacity: 0.2 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top center' }}
                className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#7f243e] to-[#681D32] border-b border-[#C6A46C]/45"
              />
              <motion.div
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="relative z-10 w-16 h-16 mx-auto mb-4 rounded-full bg-[#C6A46C]/20 border border-[#C6A46C] flex items-center justify-center shadow-[0_0_25px_rgba(198,164,108,0.4)]"
              >
                <MailOpen className="w-8 h-8 text-[#C6A46C]" />
              </motion.div>
              <p className="relative z-10 font-script text-4xl text-[#F8E6E8]">For Ananya ♡</p>
              <p className="relative z-10 mt-2 text-xs uppercase tracking-[0.25em] text-[#C6A46C]">
                Breaking the seal...
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-3xl bg-[#FFF9F5] text-[#101010] border border-[#C6A46C]/45 shadow-letter max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-[#D8A7A7]/30 bg-[#FFF9F5]">
                <span className="font-script text-2xl sm:text-3xl text-[#681D32]">
                  A Letter From Anunay
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-full bg-[#F8E6E8] hover:bg-[#681D32] text-[#681D32] hover:text-white transition-colors"
                  aria-label="Close letter"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto romantic-scroll px-5 sm:px-10 py-7 space-y-4">
                {LOVE_LETTER_PARAGRAPHS.map((p, idx) => {
                  const isGreeting = idx === 0;
                  const isSignoff = idx === LOVE_LETTER_PARAGRAPHS.length - 1;
                  return (
                    <p
                      key={idx}
                      className={
                        isGreeting || isSignoff
                          ? 'font-script text-3xl sm:text-4xl text-[#681D32] py-1'
                          : 'font-serif text-lg sm:text-xl leading-relaxed text-[#101010]/90'
                      }
                    >
                      {p}
                    </p>
                  );
                })}

                <div className="pt-8 mt-8 border-t border-[#D8A7A7]/35 text-center space-y-1.5">
                  <p className="font-serif italic text-xl sm:text-2xl text-[#681D32]">
                    To be continued...
                  </p>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#C6A46C]">
                    Because our story is still being written.
                  </p>
                </div>
              </div>

              <div className="px-5 sm:px-8 py-4 border-t border-[#D8A7A7]/30 bg-[#F8E6E8]/35 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onReliveStory}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#681D32]/30 bg-white hover:bg-[#F8E6E8] text-xs sm:text-sm text-[#681D32] font-medium transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Relive Our Story
                </button>

                <button
                  type="button"
                  onClick={onViewMemories}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#681D32]/30 bg-white hover:bg-[#F8E6E8] text-xs sm:text-sm text-[#681D32] font-medium transition-colors"
                >
                  <Images className="w-3.5 h-3.5" />
                  View All Memories
                </button>

                <button
                  type="button"
                  onClick={onListenLetter}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-xs sm:text-sm text-[#FFF9F5] font-medium transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C6A46C]" />
                  Listen to My Letter
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
