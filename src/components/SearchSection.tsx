import { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Heart, Search, X } from 'lucide-react';
import type { Ghazal, HistoricalFigure } from '../types';
import { PortraitImage } from './PortraitImage';

interface SearchSectionProps {
  figures: HistoricalFigure[];
  ghazals: Ghazal[];
  savedFigureIds: string[];
  savedGhazalIds: number[];
  onSelectFigure: (figureId: string) => void;
  onToggleFavoriteFigure: (figureId: string) => void;
  onToggleFavoriteGhazal: (ghazalId: number) => void;
}

type SearchFilter = 'all' | 'figures' | 'ghazals';

export function SearchSection({
  figures,
  ghazals,
  savedFigureIds,
  savedGhazalIds,
  onSelectFigure,
  onToggleFavoriteFigure,
  onToggleFavoriteGhazal,
}: SearchSectionProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const [selectedGhazal, setSelectedGhazal] = useState<Ghazal | null>(null);

  const normalized = query.trim().toLowerCase();

  const matchedFigures = useMemo(() => {
    if (!normalized) return figures;
    return figures.filter(
      (f) =>
        f.name.toLowerCase().includes(normalized) ||
        f.stateName.toLowerCase().includes(normalized) ||
        f.yearsDisplay.toLowerCase().includes(normalized) ||
        f.shortBio.toLowerCase().includes(normalized)
    );
  }, [figures, normalized]);

  const matchedGhazals = useMemo(() => {
    if (!normalized) return ghazals;
    return ghazals.filter(
      (g) =>
        g.title.toLowerCase().includes(normalized) ||
        g.category.toLowerCase().includes(normalized) ||
        g.excerpt.toLowerCase().includes(normalized) ||
        g.fullText.toLowerCase().includes(normalized)
    );
  }, [ghazals, normalized]);

  return (
    <section className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-xs tracking-widest uppercase text-[#F5C978] font-medium mb-1">
          Arxiv bo‘ylab izlash
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">Qidiruv</h2>
      </div>

      {/* Search Bar & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tarixiy shaxs, hukmdor, davlat yoki g‘azal nomini yozing..."
            className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#071B34] border border-white/10 rounded-xl w-fit">
          {(
            [
              { id: 'all', label: 'Barchasi' },
              { id: 'figures', label: 'Siymolar' },
              { id: 'ghazals', label: 'G‘azallar' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#F5C978] text-[#031225] font-semibold'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results: Historical Figures */}
      {(filter === 'all' || filter === 'figures') && (
        <div className="space-y-3">
          <h3 className="text-xs tracking-widest uppercase text-[#94A3B8] font-medium">
            Tarixiy siymolar ({matchedFigures.length})
          </h3>
          {matchedFigures.length === 0 ? (
            <p className="text-sm text-[#94A3B8] bg-[#071B34] border border-white/10 rounded-xl p-5">
              So‘rovingiz bo‘yicha tarixiy shaxslar topilmadi.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchedFigures.map((fig) => {
                const isSaved = savedFigureIds.includes(fig.id);
                return (
                  <div
                    key={fig.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#071B34] border border-white/10 hover:border-[#F5C978]/35 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectFigure(fig.id)}
                      className="flex items-center gap-3.5 flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#031225] shrink-0">
                        <PortraitImage src={fig.portraitUrl} alt={fig.name} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-base font-semibold text-white truncate">
                          {fig.name}
                        </h4>
                        <p className="font-mono-tabular text-xs text-[#F5C978] mt-0.5">
                          {fig.yearsDisplay}
                        </p>
                        <p className="text-xs text-[#94A3B8] mt-0.5 truncate">{fig.stateName}</p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteFigure(fig.id)}
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                          isSaved ? 'text-[#F5C978]' : 'text-[#94A3B8] hover:text-[#F5C978]'
                        }`}
                        aria-label="Sevimlilarga qo‘shish"
                      >
                        <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectFigure(fig.id)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#94A3B8] hover:text-[#F5C978] cursor-pointer"
                        aria-label="Ochish"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Results: Ghazals */}
      {(filter === 'all' || filter === 'ghazals') && (
        <div className="space-y-3">
          <h3 className="text-xs tracking-widest uppercase text-[#94A3B8] font-medium">
            G‘azallar ({matchedGhazals.length})
          </h3>
          {matchedGhazals.length === 0 ? (
            <p className="text-sm text-[#94A3B8] bg-[#071B34] border border-white/10 rounded-xl p-5">
              So‘rovingiz bo‘yicha g‘azallar topilmadi.
            </p>
          ) : (
            <div className="divide-y divide-white/10 rounded-2xl bg-[#071B34] border border-white/10 overflow-hidden">
              {matchedGhazals.map((g) => {
                const isSaved = savedGhazalIds.includes(g.id);
                return (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#0B2342] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedGhazal(g)}
                      className="flex items-start gap-4 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <span className="font-mono-tabular text-sm text-[#F5C978] pt-0.5 shrink-0">
                        {String(g.number).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-semibold text-white truncate">
                            {g.title}
                          </span>
                          <span className="text-xs text-[#94A3B8]">·</span>
                          <span className="text-xs text-[#F5C978]">{g.category}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#94A3B8] line-clamp-1 mt-1">
                          {g.excerpt}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavoriteGhazal(g.id)}
                      className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 ${
                        isSaved ? 'text-[#F5C978]' : 'text-[#94A3B8] hover:text-[#F5C978]'
                      }`}
                      aria-label="Sevimlilarga qo‘shish"
                    >
                      <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Ghazal Modal */}
      {selectedGhazal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl bg-[#071B34] border border-[#F5C978]/25 rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10">
              <div>
                <p className="text-xs text-[#F5C978] font-mono-tabular">
                  G‘azal № {String(selectedGhazal.number).padStart(2, '0')} · {selectedGhazal.category}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-white mt-1">
                  {selectedGhazal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGhazal(null)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              <div className="rounded-2xl bg-[#031225] border border-white/10 p-5 sm:p-7">
                <p className="font-serif-editorial text-lg leading-loose text-white whitespace-pre-line">
                  {selectedGhazal.fullText}
                </p>
              </div>
              {selectedGhazal.commentary && (
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#F5C978] font-medium mb-1.5">
                    <BookOpen className="w-4 h-4" />
                    <span>Adabiy sharh</span>
                  </div>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    {selectedGhazal.commentary}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
