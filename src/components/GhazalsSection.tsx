import { useMemo, useState } from 'react';
import { BookOpen, Heart, X } from 'lucide-react';
import type { Ghazal } from '../types';

interface GhazalsSectionProps {
  ghazals: Ghazal[];
  savedGhazalIds: number[];
  onToggleFavorite: (ghazalId: number) => void;
  title?: string;
  compact?: boolean;
  fontSizeClass?: string;
}

export function GhazalsSection({
  ghazals,
  savedGhazalIds,
  onToggleFavorite,
  title = 'G‘azallar',
  compact = false,
  fontSizeClass = 'text-base',
}: GhazalsSectionProps) {
  const categories = useMemo(() => {
    const base = ['Barchasi', 'Mashhur', 'Xamsa'];
    const extras = Array.from(new Set(ghazals.map((g) => g.category))).filter(
      (c) => !base.includes(c)
    );
    return [...base, ...extras];
  }, [ghazals]);

  const [activeCategory, setActiveCategory] = useState<string>('Barchasi');
  const [selectedGhazal, setSelectedGhazal] = useState<Ghazal | null>(null);

  const filteredGhazals = useMemo(() => {
    if (activeCategory === 'Barchasi') return ghazals;
    return ghazals.filter((g) => g.category.toLowerCase() === activeCategory.toLowerCase());
  }, [ghazals, activeCategory]);

  return (
    <section className="space-y-5">
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs tracking-widest uppercase text-[#F5C978] font-medium mb-1">
              Mumtoz adabiyot
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              {title}
            </h2>
          </div>
          <p className="text-sm text-[#94A3B8] tabular-nums">
            Jami {filteredGhazals.length} ta g‘azal
          </p>
        </div>
      )}

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-1.5 p-1 bg-[#071B34] border border-white/10 rounded-xl w-fit max-w-full overflow-x-auto">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#F5C978] text-[#031225] font-semibold'
                  : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Single-Row Ghazal List */}
      {filteredGhazals.length === 0 ? (
        <div className="rounded-2xl bg-[#071B34] border border-white/10 p-8 text-center text-sm text-[#94A3B8]">
          Ushbu kategoriyada hozircha g‘azallar mavjud emas.
        </div>
      ) : (
        <div className="divide-y divide-white/10 rounded-2xl bg-[#071B34] border border-white/10 overflow-hidden">
          {filteredGhazals.map((ghazal) => {
            const isSaved = savedGhazalIds.includes(ghazal.id);
            return (
              <div
                key={ghazal.id}
                className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 hover:bg-[#0B2342] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setSelectedGhazal(ghazal)}
                  className="flex items-start gap-4 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <span className="font-mono-tabular text-sm sm:text-base font-medium text-[#F5C978] pt-0.5 shrink-0 w-8">
                    {String(ghazal.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                        {ghazal.title}
                      </h3>
                      <span className="text-xs text-[#94A3B8]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-[#F5C978]/90">{ghazal.category}</span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#94A3B8] line-clamp-2 whitespace-pre-line leading-relaxed">
                      {ghazal.excerpt}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(ghazal.id)}
                  aria-label={isSaved ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-colors shrink-0 cursor-pointer ${
                    isSaved
                      ? 'bg-[#F5C978]/15 border-[#F5C978]/40 text-[#F5C978]'
                      : 'border-white/10 text-[#94A3B8] hover:text-[#F5C978] hover:border-[#F5C978]/30'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Ghazal Reader Modal */}
      {selectedGhazal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl bg-[#071B34] border border-[#F5C978]/25 rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#F5C978] mb-1">
                  <span className="font-mono-tabular">
                    G‘azal № {String(selectedGhazal.number).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedGhazal.category}</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                  {selectedGhazal.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(selectedGhazal.id)}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    savedGhazalIds.includes(selectedGhazal.id)
                      ? 'bg-[#F5C978]/15 border-[#F5C978]/40 text-[#F5C978]'
                      : 'border-white/10 text-[#94A3B8] hover:text-[#F5C978]'
                  }`}
                  aria-label="Sevimlilarga qo‘shish"
                >
                  <Heart
                    className="w-4 h-4"
                    fill={savedGhazalIds.includes(selectedGhazal.id) ? 'currentColor' : 'none'}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedGhazal(null)}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  aria-label="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="rounded-2xl bg-[#031225] border border-white/10 p-5 sm:p-7">
                <p
                  className={`font-serif-editorial ${fontSizeClass} sm:text-lg leading-loose text-[#F8FAFC] whitespace-pre-line`}
                >
                  {selectedGhazal.fullText}
                </p>
              </div>

              {selectedGhazal.commentary && (
                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#F5C978] mb-2">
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
