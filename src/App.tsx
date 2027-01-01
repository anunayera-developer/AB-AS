import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Music, VolumeX } from 'lucide-react';
import memoriesRaw from './data/memories.json';
import { STORY_CHAPTERS, LOVE_LETTER_PARAGRAPHS } from './data/chapters';
import { MemoriesData, PhotoItem, StoryChapter } from './types';
import { LoadingScreen } from './components/LoadingScreen';
import { FloatingPetals } from './components/FloatingPetals';
import { ScrollProgressRibbon } from './components/ScrollProgressRibbon';
import { HeroSection } from './components/HeroSection';
import { TimelineSection } from './components/TimelineSection';
import { RelationshipCounters } from './components/RelationshipCounters';
import { StorytellerBar } from './components/StorytellerBar';
import { useSpeechNarration } from './hooks/useSpeechNarration';
import { useAmbientMusic } from './hooks/useAmbientMusic';

const CompleteAlbum = lazy(() =>
  import('./components/CompleteAlbum').then((m) => ({ default: m.CompleteAlbum }))
);
const EyesFinale = lazy(() =>
  import('./components/EyesFinale').then((m) => ({ default: m.EyesFinale }))
);
const FinalLoveLetter = lazy(() =>
  import('./components/FinalLoveLetter').then((m) => ({ default: m.FinalLoveLetter }))
);
const MemoryModal = lazy(() =>
  import('./components/MemoryModal').then((m) => ({ default: m.MemoryModal }))
);
const PhotoLightbox = lazy(() =>
  import('./components/PhotoLightbox').then((m) => ({ default: m.PhotoLightbox }))
);
const StoryJourneyGame = lazy(() =>
  import('./components/StoryJourneyGame').then((m) => ({ default: m.StoryJourneyGame }))
);

const memoriesData = memoriesRaw as MemoriesData;

export function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [selectedChapter, setSelectedChapter] = useState<StoryChapter | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    photos: PhotoItem[];
    index: number;
    slideshow: boolean;
  } | null>(null);
  const [finaleViewed, setFinaleViewed] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isJourneyOpen, setIsJourneyOpen] = useState(false);

  const savedScrollYRef = useRef<number>(0);

  const photosByChapter = useMemo(() => {
    const map: Record<string, PhotoItem[]> = {};
    for (const photo of memoriesData.photos) {
      if (!map[photo.chapterId]) map[photo.chapterId] = [];
      map[photo.chapterId].push(photo);
    }
    return map;
  }, []);

  const heroPhoto = useMemo(() => {
    const firstChapPhotos = photosByChapter['ch-12'];
    if (firstChapPhotos && firstChapPhotos.length > 0) {
      return firstChapPhotos.find((p) => p.filename.toLowerCase().includes('first photo')) || firstChapPhotos[0];
    }
    return memoriesData.photos[0] || null;
  }, [photosByChapter]);

  const ambientMusic = useAmbientMusic();

  const narration = useSpeechNarration({
    chapters: STORY_CHAPTERS,
    onChapterChange: (chapterId) => {
      const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (ch && selectedChapter) {
        setSelectedChapter(ch);
      }
    },
    onNarrationActiveChange: (active) => {
      ambientMusic.setDucked(active);
    },
  });

  // Prevent background scrolling when any modal/lightbox/loader is open
  const anyOverlayOpen = Boolean(
    showLoader || selectedChapter || lightboxState || isLetterOpen || isJourneyOpen
  );
  useEffect(() => {
    if (anyOverlayOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  const openChapterModal = useCallback(
    (chapter: StoryChapter) => {
      if (!selectedChapter) {
        savedScrollYRef.current = window.scrollY;
      }
      setSelectedChapter(chapter);
      if (window.location.hash !== `#chapter/${chapter.id}`) {
        window.history.pushState(null, '', `#chapter/${chapter.id}`);
      }
    },
    [selectedChapter]
  );

  const closeChapterModal = useCallback(() => {
    setSelectedChapter(null);
    if (window.location.hash.startsWith('#chapter/')) {
      window.history.replaceState(null, '', isJourneyOpen ? '#journey' : '#timeline');
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
    });
  }, [isJourneyOpen]);

  const openJourney = useCallback(() => {
    setIsJourneyOpen(true);
    if (window.location.hash !== '#journey') {
      window.history.pushState(null, '', '#journey');
    }
  }, []);

  const closeJourney = useCallback(() => {
    setIsJourneyOpen(false);
    if (window.location.hash === '#journey') {
      window.history.replaceState(null, '', '#timeline');
    }
  }, []);

  const openLightbox = useCallback((photos: PhotoItem[], index: number, slideshow = false) => {
    setLightboxState({ photos, index, slideshow });
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', `#${id}`);
    }
  }, []);

  // Sync browser Back/Forward & initial hash routes
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#chapter/')) {
        const chId = hash.replace('#chapter/', '');
        const ch = STORY_CHAPTERS.find((c) => c.id === chId) || null;
        setSelectedChapter(ch);
      } else if (hash === '#journey') {
        setSelectedChapter(null);
        setIsLetterOpen(false);
        setIsJourneyOpen(true);
      } else if (hash === '#letter') {
        setSelectedChapter(null);
        setIsLetterOpen(true);
      } else {
        setSelectedChapter(null);
        setIsLetterOpen(false);
        setIsJourneyOpen(false);
        if (hash && hash.length > 1) {
          const el = document.getElementById(hash.slice(1));
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    if (window.location.hash) {
      syncFromHash();
    }
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const activeNarratingChapter = useMemo(
    () => STORY_CHAPTERS.find((c) => c.id === narration.activeChapterId) || null,
    [narration.activeChapterId]
  );

  // Sync active photo in StorytellerBar with narration progress
  const activeNarratingPhoto = useMemo(() => {
    if (!narration.activeChapterId) return null;
    const chPhotos = photosByChapter[narration.activeChapterId];
    if (!chPhotos || chPhotos.length === 0) return null;
    const idx = Math.min(
      chPhotos.length - 1,
      Math.floor((narration.progress / 100) * chPhotos.length)
    );
    return chPhotos[idx] || chPhotos[0];
  }, [narration.activeChapterId, narration.progress, photosByChapter]);

  const selectedChapterIndex = selectedChapter
    ? STORY_CHAPTERS.findIndex((c) => c.id === selectedChapter.id)
    : -1;

  return (
    <div className="min-h-screen bg-[#FFF9F5] text-[#101010] relative">
      <LoadingScreen isOpen={showLoader} onEnter={() => setShowLoader(false)} />

      {!showLoader && (
        <>
          <ScrollProgressRibbon />
          <FloatingPetals />
        </>
      )}

      {/* Minimalist floating top bar */}
      <header className="fixed top-0 left-0 right-0 z-40 px-2.5 sm:px-8 py-2.5 sm:py-3 pointer-events-none">
        <div className="max-w-7xl 2xl:max-w-[1520px] mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="pointer-events-auto px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#101010]/70 hover:bg-[#101010]/90 text-[#FFF9F5] backdrop-blur-md border border-[#C6A46C]/30 font-script text-base sm:text-2xl whitespace-nowrap shrink-0 transition-colors"
          >
            <span className="sm:hidden">A &amp; A</span>
            <span className="hidden sm:inline">Anunay &amp; Ananya</span>
          </button>

          <nav className="pointer-events-auto flex items-center gap-0.5 sm:gap-2 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-[#101010]/70 backdrop-blur-md border border-[#C6A46C]/30 text-[11px] sm:text-xs text-[#FFF9F5] min-w-0">
            <button
              type="button"
              onClick={() => scrollToSection('timeline')}
              className="px-1.5 sm:px-2.5 py-1 rounded-full hover:bg-white/15 transition-colors"
            >
              Story
            </button>
            <button
              type="button"
              onClick={openJourney}
              className="px-2 sm:px-2.5 py-1 rounded-full bg-[#681D32]/85 hover:bg-[#681D32] text-[#C6A46C] transition-colors"
            >
              Journey
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('counters')}
              className="hidden sm:inline-block px-2.5 py-1 rounded-full hover:bg-white/15 transition-colors"
            >
              Time
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('album')}
              className="px-1.5 sm:px-2.5 py-1 rounded-full hover:bg-white/15 transition-colors"
            >
              Album
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('finale')}
              className="px-1.5 sm:px-2.5 py-1 rounded-full hover:bg-white/15 transition-colors text-[#D8A7A7]"
            >
              Finale
            </button>

            <span className="w-px h-3.5 sm:h-4 bg-white/20 mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={ambientMusic.toggle}
              title={ambientMusic.isPlaying ? 'Mute background music' : 'Play romantic ambient music'}
              aria-label={ambientMusic.isPlaying ? 'Mute background music' : 'Play background music'}
              className={`p-1 sm:p-1.5 rounded-full shrink-0 transition-colors ${
                ambientMusic.isPlaying
                  ? 'bg-[#681D32] text-[#C6A46C]'
                  : 'hover:bg-white/15 text-white/80'
              }`}
            >
              {ambientMusic.isPlaying ? (
                <Music className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <HeroSection
          heroPhoto={heroPhoto}
          onBeginStory={() => scrollToSection('timeline')}
          onListenStory={() => {
            narration.playFullStory();
            scrollToSection('timeline');
          }}
          onViewMemories={() => scrollToSection('album')}
        />

        <TimelineSection
          chapters={STORY_CHAPTERS}
          photosByChapter={photosByChapter}
          onSelectChapter={openChapterModal}
          onNarrateChapter={(chapterId) => narration.playChapter(chapterId, false)}
          onOpenJourneyGame={openJourney}
          activeNarratingChapterId={
            narration.mode !== 'idle' ? narration.activeChapterId : null
          }
        />

        <RelationshipCounters />

        <Suspense fallback={null}>
          <CompleteAlbum
            photos={memoriesData.photos}
            eyesPhoto={memoriesData.eyesPhoto}
            finaleViewed={finaleViewed}
            onOpenPhoto={openLightbox}
          />

          <EyesFinale
            eyesPhoto={memoriesData.eyesPhoto}
            onViewed={() => setFinaleViewed(true)}
            onOpenLetter={() => setIsLetterOpen(true)}
          />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        {/* Interactive Zig-Zag Story Journey Game Mode */}
        <StoryJourneyGame
          isOpen={isJourneyOpen}
          chapters={STORY_CHAPTERS}
          photosByChapter={photosByChapter}
          onClose={closeJourney}
          onElaborateChapter={(chapter) => openChapterModal(chapter)}
          onNarrateChapter={(chapterId) => narration.playChapter(chapterId, false)}
          onGoToFinale={() => {
            closeJourney();
            scrollToSection('finale');
          }}
        />

        {/* Memory Story Modal */}
        <MemoryModal
          chapter={selectedChapter}
          photos={selectedChapter ? photosByChapter[selectedChapter.id] || [] : []}
          hasPrevChapter={selectedChapterIndex > 0}
          hasNextChapter={
            selectedChapterIndex >= 0 && selectedChapterIndex < STORY_CHAPTERS.length - 1
          }
          onClose={closeChapterModal}
          onPrevChapter={() => {
            if (selectedChapterIndex > 0) {
              setSelectedChapter(STORY_CHAPTERS[selectedChapterIndex - 1]);
            }
          }}
          onNextChapter={() => {
            if (selectedChapterIndex < STORY_CHAPTERS.length - 1) {
              setSelectedChapter(STORY_CHAPTERS[selectedChapterIndex + 1]);
            }
          }}
          onOpenLightbox={(photos, idx) => openLightbox(photos, idx, false)}
          narrationMode={narration.mode}
          activeNarratingChapterId={narration.activeChapterId}
          activeParagraphIndex={narration.activeParagraphIndex}
          onNarrateChapter={(chapterId) => narration.playChapter(chapterId, false)}
          onPauseNarration={narration.pause}
          onResumeNarration={narration.resume}
          onStopNarration={narration.stop}
        />

        {/* Full-Screen Photo Lightbox */}
        <PhotoLightbox
          photos={lightboxState?.photos || []}
          currentIndex={lightboxState?.index || 0}
          isOpen={Boolean(lightboxState)}
          initialSlideshow={Boolean(lightboxState?.slideshow)}
          onClose={() => setLightboxState(null)}
          onChangeIndex={(index) =>
            setLightboxState((prev) => (prev ? { ...prev, index } : null))
          }
          onOpenStory={(chapterId) => {
            const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
            if (ch) openChapterModal(ch);
          }}
        />

        {/* Final Love Letter */}
        <FinalLoveLetter
          isOpen={isLetterOpen}
          onClose={() => setIsLetterOpen(false)}
          onReliveStory={() => {
            setIsLetterOpen(false);
            scrollToSection('hero');
          }}
          onViewMemories={() => {
            setIsLetterOpen(false);
            scrollToSection('album');
          }}
          onListenLetter={() =>
            narration.playCustomText('One Last Letter For You', LOVE_LETTER_PARAGRAPHS)
          }
        />
      </Suspense>

      {/* Floating Storyteller Narration Bar */}
      <StorytellerBar
        isSupported={narration.isSupported}
        mode={narration.mode}
        isStoryMode={narration.isStoryMode}
        activeChapter={activeNarratingChapter}
        customTitle={narration.customTitle}
        activePhoto={activeNarratingPhoto}
        voices={narration.voices}
        selectedVoiceURI={narration.selectedVoiceURI}
        onSelectVoice={narration.setSelectedVoiceURI}
        rate={narration.rate}
        onChangeRate={narration.setRate}
        progress={narration.progress}
        onPause={narration.pause}
        onResume={narration.resume}
        onRestart={narration.restart}
        onStop={narration.stop}
        onPrevChapter={narration.prevChapter}
        onNextChapter={narration.nextChapter}
      />
    </div>
  );
}

export default App;
