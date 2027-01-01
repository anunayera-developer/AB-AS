import React, { useMemo, useState } from 'react';
import { Play, ArrowUpDown, Lock, Sparkles } from 'lucide-react';
import { PhotoItem } from '../types';

interface CompleteAlbumProps {
  photos: PhotoItem[];
  eyesPhoto: PhotoItem | null;
  finaleViewed: boolean;
  onOpenPhoto: (filteredList: PhotoItem[], index: number, slideshow?: boolean) => void;
}

export const CompleteAlbum: React.FC<CompleteAlbumProps> = ({
  photos,
  eyesPhoto,
  finaleViewed,
  onOpenPhoto,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'oldest' | 'newest'>('oldest');

  const allAvailablePhotos = useMemo(() => {
    if (finaleViewed && eyesPhoto) {
      return [...photos, eyesPhoto];
    }
    return photos;
  }, [photos, eyesPhoto, finaleViewed]);

  const eventOptions = useMemo(() => {
    const map = new Map<string, string>();
    allAvailablePhotos.forEach((p) => {
      if (!map.has(p.eventKey)) map.set(p.eventKey, p.eventName);
    });
    return Array.from(map.entries()).map(([key, name]) => ({ key, name }));
  }, [allAvailablePhotos]);

  const monthOptions = useMemo(() => {
    const map = new Map<string, string>();
    allAvailablePhotos.forEach((p) => {
      if (p.monthKey && p.monthLabel && !map.has(p.monthKey)) {
        map.set(p.monthKey, p.monthLabel);
      }
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, label]) => ({ key, label }));
  }, [allAvailablePhotos]);

  const yearOptions = useMemo(() => {
    const set = new Set<string>();
    allAvailablePhotos.forEach((p) => {
      if (p.year) set.add(p.year);
    });
    return Array.from(set).sort();
  }, [allAvailablePhotos]);

  const filteredPhotos = useMemo(() => {
    const list = allAvailablePhotos.filter((p) => {
      if (selectedEvent !== 'all' && p.eventKey !== selectedEvent) return false;
      if (selectedMonth !== 'all' && p.monthKey !== selectedMonth) return false;
      if (selectedYear !== 'all' && p.year !== selectedYear) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (!a.captureDate && !b.captureDate) return a.filename.localeCompare(b.filename);
      if (!a.captureDate) return 1;
      if (!b.captureDate) return -1;
      const cmp = a.captureDate.localeCompare(b.captureDate);
      return sortOrder === 'oldest' ? cmp : -cmp;
    });
  }, [allAvailablePhotos, selectedEvent, selectedMonth, selectedYear, sortOrder]);

  return (
    <section id="album" className="relative py-16 sm:py-24 lg:py-28 px-3.5 sm:px-6 lg:px-10 bg-[#FFF9F5]">
      <div className="max-w-7xl 2xl:max-w-[1520px] mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C6A46C] font-medium">
            Complete Memory Album
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#681D32] font-medium">
            Every Little Piece of Us
          </h2>
          <p className="mt-3 font-serif italic text-lg sm:text-xl text-[#101010]/75">
            Because one photograph is never enough.
          </p>
        </div>

        {/* Action & filter controls */}
        <div className="mt-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white/80 border border-[#D8A7A7]/30 rounded-2xl p-3.5 sm:p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Filter by month"
                className="rounded-full border border-[#D8A7A7]/45 bg-[#FFF9F5] px-3.5 py-2 text-xs sm:text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#681D32]/30"
              >
                <option value="all">All Months</option>
                {monthOptions.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Filter by year"
                className="rounded-full border border-[#D8A7A7]/45 bg-[#FFF9F5] px-3.5 py-2 text-xs sm:text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#681D32]/30"
              >
                <option value="all">All Years</option>
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setSortOrder((s) => (s === 'oldest' ? 'newest' : 'oldest'))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8A7A7]/45 bg-[#FFF9F5] hover:bg-[#F8E6E8] px-3.5 py-2 text-xs sm:text-sm text-[#681D32] transition-colors"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortOrder === 'oldest' ? 'Oldest First' : 'Newest First'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-[#101010]/60 tabular-nums">
                {filteredPhotos.length} {filteredPhotos.length === 1 ? 'memory' : 'memories'}
              </span>
              <button
                type="button"
                disabled={filteredPhotos.length === 0}
                onClick={() => onOpenPhoto(filteredPhotos, 0, true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#681D32] hover:bg-[#7d243d] text-[#FFF9F5] text-xs sm:text-sm font-medium shadow-sm disabled:opacity-40 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#C6A46C]" />
                Play Our Memories
              </button>
            </div>
          </div>

          {/* Event filter pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 romantic-scroll">
            <button
              type="button"
              onClick={() => setSelectedEvent('all')}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm transition-colors border ${
                selectedEvent === 'all'
                  ? 'bg-[#681D32] text-[#FFF9F5] border-[#681D32]'
                  : 'bg-white text-[#681D32] border-[#D8A7A7]/45 hover:bg-[#F8E6E8]'
              }`}
            >
              All Memories
            </button>

            {eventOptions.map((ev) => (
              <button
                key={ev.key}
                type="button"
                onClick={() => setSelectedEvent(ev.key)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm transition-colors border ${
                  selectedEvent === ev.key
                    ? 'bg-[#681D32] text-[#FFF9F5] border-[#681D32]'
                    : 'bg-white text-[#681D32] border-[#D8A7A7]/45 hover:bg-[#F8E6E8]'
                }`}
              >
                {ev.name}
              </button>
            ))}

            {!finaleViewed && eyesPhoto && (
              <span
                title="View the final emotional section to unlock this special photograph"
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs bg-[#F8E6E8]/60 text-[#681D32]/65 border border-dashed border-[#D8A7A7]"
              >
                <Lock className="w-3 h-3" />
                Finale Memory Locked
              </span>
            )}
            {finaleViewed && eyesPhoto && (
              <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs bg-[#C6A46C]/20 text-[#681D32] border border-[#C6A46C]/40">
                <Sparkles className="w-3 h-3 text-[#C6A46C]" />
                Finale Unlocked
              </span>
            )}
          </div>
        </div>

        {/* Masonry gallery */}
        {filteredPhotos.length === 0 ? (
          <div className="mt-12 text-center py-16 rounded-3xl border border-dashed border-[#D8A7A7]/50 bg-white/50">
            <p className="font-serif text-xl text-[#681D32]">
              No photographs match the selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedEvent('all');
                setSelectedMonth('all');
                setSelectedYear('all');
              }}
              className="mt-3 text-sm underline text-[#681D32]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 columns-2 sm:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {filteredPhotos.map((photo, idx) => (
              <div
                key={photo.id}
                onClick={() => onOpenPhoto(filteredPhotos, idx, false)}
                className="masonry-card break-inside-avoid group cursor-pointer relative rounded-2xl overflow-hidden bg-white p-1.5 shadow-sm hover:shadow-polaroid hover:-translate-y-1 border border-[#D8A7A7]/25 hover:border-[#C6A46C]/60 transition-all duration-300"
              >
                <div className="relative overflow-hidden rounded-xl bg-[#F8E6E8]/30">
                  <img
                    src={photo.thumbUrl}
                    alt={photo.caption}
                    loading="lazy"
                    decoding="async"
                    width={photo.width}
                    height={photo.height}
                    className="w-full h-auto block object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-3">
                    <p className="text-[11px] uppercase tracking-wider text-[#C6A46C] font-medium">
                      {photo.eventName}
                    </p>
                    {photo.displayDate && (
                      <p className="text-[11px] text-[#FFF9F5]/85">{photo.displayDate}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
