import { useState } from 'react';
import { BookOpen, ChevronRight, Heart, X } from 'lucide-react';
import type { Ghazal, HistoricalFigure } from '../types';
import { PortraitImage } from './PortraitImage';

interface SavedSectionProps {
  figures: HistoricalFigure[];
  ghazals: Ghazal[];
  savedFigureIds: string[];
  savedGhazalIds: number[];
  onSelectFigure: (figureId: string) => void;
  onToggleFavoriteFigure: (figureId: string) => void;
  onToggleFavoriteGhazal: (ghazalId: number) => void;
}

export function SavedSection({
  figures,
  ghazals,
  savedFigureIds,
  savedGhazalIds,
  onSelectFigure,
  onToggleFavoriteFigure,
  onToggleFavoriteGhazal,
}: SavedSectionProps) {
  const [selectedGhazal, setSelectedGhazal] = useState<Ghazal | null>(null);

  const savedFigures = figures.filter((f) => savedFigureIds.includes(f.id));
  const savedGhazals = ghazals.filter((g) => savedGhazalIds.includes(g.id));

  return (
    <section className="space-y-8">
      <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#F5C978] font-medium mb-1">
            Shaxsiy to‘plam
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Saqlanganlar
          </h2>
        </div>
        <p className="text-sm text-[#94A3B8] tabular-nums">
          {savedFigures.length} ta siymo · {savedGhazals.length} ta g‘azal
        </p>
      </div>

      {savedFigures.length === 0 && savedGhazals.length === 0 ? (
        <div className="rounded-2xl bg-[#071B34] border border-white/10 p-10 text-center space-y-2">
          <Heart className="w-8 h-8 text-[#F5C978]/60 mx-auto" />
          <h3 className="font-display text-lg font-semibold text-white">
            Hozircha saqlangan ma’lumotlar yo‘q
          </h3>
          <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
            Hukmdorlar profili yoki g‘azallar yonidagi yurakcha tugmasini bosib, sevimlilaringizni shu yerga jamlang.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {savedFigures.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs tracking-widest uppercase text-[#94A3B8] font-medium">
                Saqlangan tarixiy shaxslar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedFigures.map((fig) => (
                  <div
                    key={fig.id}
                    className="rounded-2xl bg-[#071B34] border border-white/10 p-3.5 flex items-center gap-4"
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
                        <p className="text-xs text-[#94A3B8] truncate mt-0.5">{fig.stateName}</p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteFigure(fig.id)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#F5C978] hover:bg-white/5 cursor-pointer"
                        aria-label="Sevimlilardan olish"
                      >
                        <Heart className="w-4 h-4" fill="currentColor" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectFigure(fig.id)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#94A3B8] hover:text-[#F5C978] cursor-pointer"
                        aria-label="Profilni ochish"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {savedGhazals.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs tracking-widest uppercase text-[#94A3B8] font-medium">
                Saqlangan g‘azallar
              </h3>
              <div className="divide-y divide-white/10 rounded-2xl bg-[#071B34] border border-white/10 overflow-hidden">
                {savedGhazals.map((g) => (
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
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#F5C978] hover:bg-white/5 cursor-pointer shrink-0"
                      aria-label="Sevimlilardan olish"
                    >
                      <Heart className="w-4 h-4" fill="currentColor" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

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
