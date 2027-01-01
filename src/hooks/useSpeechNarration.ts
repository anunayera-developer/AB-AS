import { useCallback, useEffect, useRef, useState } from 'react';
import { StoryChapter } from '../types';

export type NarrationMode = 'idle' | 'playing' | 'paused';

interface UseSpeechNarrationOptions {
  chapters: StoryChapter[];
  onChapterChange?: (chapterId: string) => void;
  onNarrationActiveChange?: (active: boolean) => void;
}

export function useSpeechNarration({
  chapters,
  onChapterChange,
  onNarrationActiveChange,
}: UseSpeechNarrationOptions) {
  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  const [mode, setMode] = useState<NarrationMode>('idle');
  const [isStoryMode, setIsStoryMode] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number>(-1);
  const [customTitle, setCustomTitle] = useState<string | null>(null);
  const [customParagraphs, setCustomParagraphs] = useState<string[] | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [rate, setRate] = useState<number>(0.95);
  const [progress, setProgress] = useState<number>(0);

  const cancelledRef = useRef(false);
  const isStoryModeRef = useRef(false);
  const rateRef = useRef(rate);
  const voiceURIRef = useRef(selectedVoiceURI);
  const onChapterChangeRef = useRef(onChapterChange);
  const onActiveChangeRef = useRef(onNarrationActiveChange);

  rateRef.current = rate;
  voiceURIRef.current = selectedVoiceURI;
  onChapterChangeRef.current = onChapterChange;
  onActiveChangeRef.current = onNarrationActiveChange;

  useEffect(() => {
    if (!isSupported) return;
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      const english = available.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const list = english.length > 0 ? english : available;
      setVoices(list);
      if (list.length > 0 && !voiceURIRef.current) {
        const preferred =
          list.find((v) => /natural|aria|jenny|libby|samantha|google uk|google us|daniel/i.test(v.name)) ||
          list[0];
        setSelectedVoiceURI(preferred.voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    isStoryModeRef.current = false;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setMode('idle');
    setIsStoryMode(false);
    setActiveParagraphIndex(-1);
    setProgress(0);
    setCustomTitle(null);
    setCustomParagraphs(null);
    onActiveChangeRef.current?.(false);
  }, [isSupported]);

  const speakParagraphs = useCallback(
    (paragraphs: string[], chapterId: string | null, storyFlow: boolean) => {
      if (!isSupported || paragraphs.length === 0) return;

      cancelledRef.current = true;
      window.speechSynthesis.cancel();

      // Small delay ensures browser speech queue clears cleanly
      setTimeout(() => {
        cancelledRef.current = false;
        isStoryModeRef.current = storyFlow;
        setIsStoryMode(storyFlow);
        setActiveChapterId(chapterId);
        setMode('playing');
        onActiveChangeRef.current?.(true);

        let idx = 0;

        const speakNext = () => {
          if (cancelledRef.current) return;

          if (idx >= paragraphs.length) {
            if (storyFlow && chapterId) {
              const currentIdx = chapters.findIndex((c) => c.id === chapterId);
              if (currentIdx !== -1 && currentIdx < chapters.length - 1) {
                const nextChapter = chapters[currentIdx + 1];
                onChapterChangeRef.current?.(nextChapter.id);
                speakParagraphs(nextChapter.expandedStory, nextChapter.id, true);
                return;
              }
            }
            setMode('idle');
            setIsStoryMode(false);
            setActiveParagraphIndex(-1);
            setProgress(100);
            onActiveChangeRef.current?.(false);
            return;
          }

          setActiveParagraphIndex(idx);
          setProgress(Math.round(((idx + 1) / paragraphs.length) * 100));

          const utter = new SpeechSynthesisUtterance(paragraphs[idx]);
          utter.rate = rateRef.current;
          utter.pitch = 1.0;

          const allVoices = window.speechSynthesis.getVoices();
          const chosen = allVoices.find((v) => v.voiceURI === voiceURIRef.current);
          if (chosen) utter.voice = chosen;

          utter.onend = () => {
            if (cancelledRef.current) return;
            idx += 1;
            speakNext();
          };

          utter.onerror = () => {
            if (cancelledRef.current) return;
            idx += 1;
            speakNext();
          };

          window.speechSynthesis.speak(utter);
        };

        speakNext();
      }, 60);
    },
    [chapters, isSupported]
  );

  const playChapter = useCallback(
    (chapterId: string, storyFlow = false) => {
      const ch = chapters.find((c) => c.id === chapterId);
      if (!ch) return;
      setCustomTitle(null);
      setCustomParagraphs(null);
      onChapterChangeRef.current?.(ch.id);
      speakParagraphs(ch.expandedStory, ch.id, storyFlow);
    },
    [chapters, speakParagraphs]
  );

  const playFullStory = useCallback(() => {
    if (chapters.length === 0) return;
    playChapter(chapters[0].id, true);
  }, [chapters, playChapter]);

  const playCustomText = useCallback(
    (title: string, paragraphs: string[]) => {
      setCustomTitle(title);
      setCustomParagraphs(paragraphs);
      speakParagraphs(paragraphs, null, false);
    },
    [speakParagraphs]
  );

  const pause = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
    setMode('paused');
    onActiveChangeRef.current?.(false);
  }, [isSupported]);

  const resume = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.resume();
    setMode('playing');
    onActiveChangeRef.current?.(true);
  }, [isSupported]);

  const restart = useCallback(() => {
    if (customParagraphs && customTitle) {
      playCustomText(customTitle, customParagraphs);
    } else if (activeChapterId) {
      playChapter(activeChapterId, isStoryModeRef.current);
    }
  }, [activeChapterId, customParagraphs, customTitle, playChapter, playCustomText]);

  const nextChapter = useCallback(() => {
    if (!activeChapterId) return;
    const idx = chapters.findIndex((c) => c.id === activeChapterId);
    if (idx !== -1 && idx < chapters.length - 1) {
      playChapter(chapters[idx + 1].id, isStoryModeRef.current);
    }
  }, [activeChapterId, chapters, playChapter]);

  const prevChapter = useCallback(() => {
    if (!activeChapterId) return;
    const idx = chapters.findIndex((c) => c.id === activeChapterId);
    if (idx > 0) {
      playChapter(chapters[idx - 1].id, isStoryModeRef.current);
    }
  }, [activeChapterId, chapters, playChapter]);

  useEffect(() => {
    return () => {
      if (isSupported) window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  return {
    isSupported,
    mode,
    isStoryMode,
    activeChapterId,
    activeParagraphIndex,
    customTitle,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    progress,
    playChapter,
    playFullStory,
    playCustomText,
    pause,
    resume,
    restart,
    stop,
    nextChapter,
    prevChapter,
  };
}
