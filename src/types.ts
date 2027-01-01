export interface PhotoItem {
  id: string;
  filename: string;
  folder?: string;
  fullUrl: string;
  thumbUrl: string;
  width: number;
  height: number;
  aspectRatio: number;
  captureDate: string | null;
  displayDate: string | null;
  monthKey: string | null;
  monthLabel: string | null;
  year: string | null;
  chapterId: string;
  eventKey: string;
  eventName: string;
  caption: string;
  reservedForFinale: boolean;
}

export interface MemoriesData {
  generatedAt: string;
  stats: {
    totalScanned: number;
    uniquePhotos: number;
    albumPhotos: number;
    duplicatesSkipped: { skipped: string; duplicateOf: string }[];
    heicConverted: number;
    unresolved: string[];
    byEvent: Record<string, number>;
  };
  eyesPhoto: PhotoItem | null;
  photos: PhotoItem[];
}

export interface StoryChapter {
  id: string;
  chapterNumber: string;
  title: string;
  dateLabel?: string;
  location?: string;
  eventKey: string;
  shortStory: string;
  expandedStory: string[];
  specialType?: 'august12' | 'august17';
  handwrittenNote?: string;
  isAdditionalEvent?: boolean;
}
