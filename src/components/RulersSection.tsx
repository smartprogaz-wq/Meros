import { ChevronRight, Heart } from 'lucide-react';
import type { HistoricalFigure } from '../types';
import { PortraitImage } from './PortraitImage';

interface RulersSectionProps {
  rulers: HistoricalFigure[];
  savedFigureIds: string[];
  onSelectFigure: (figureId: string) => void;
  onToggleFavorite: (figureId: string) => void;
  title?: string;
}

export function RulersSection({
  rulers,
  savedFigureIds,
  onSelectFigure,
  onToggleFavorite,
  title = 'Tarixiy Hukmdorlar',
}: RulersSectionProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#F5C978] font-medium mb-1">
            Sulolalar va saltanatlar
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            {title}
          </h2>
        </div>
        <p className="text-sm text-[#94A3B8] tabular-nums">
          {rulers.length} nafar buyuk hukmdor
        </p>
      </div>

      {rulers.length === 0 ? (
        <div className="rounded-2xl bg-[#071B34] border border-white/10 p-8 text-center text-sm text-[#94A3B8]">
          Hozircha hukmdorlar ro‘yxati bo‘sh.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rulers.map((ruler) => {
            const isSaved = savedFigureIds.includes(ruler.id);
            return (
              <div
                key={ruler.id}
                className="group rounded-2xl bg-[#071B34] border border-white/10 hover:border-[#F5C978]/35 transition-colors overflow-hidden flex items-center gap-4 p-3.5"
              >
                <button
                  type="button"
                  onClick={() => onSelectFigure(ruler.id)}
                  className="flex items-center gap-4 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#031225] border border-white/10 shrink-0">
                    <PortraitImage
                      src={ruler.portraitUrl}
                      alt={ruler.name}
                      className="transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-semibold text-white group-hover:text-[#F5C978] transition-colors truncate">
                      {ruler.name}
                    </h3>
                    <p className="font-mono-tabular text-xs text-[#F5C978] mt-1">
                      {ruler.yearsDisplay}
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-1 truncate">{ruler.stateName}</p>
                  </div>
                </button>

                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(ruler.id)}
                    aria-label={isSaved ? 'Sevimlilardan olish' : 'Sevimlilarga qo‘shish'}
                    className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                      isSaved
                        ? 'text-[#F5C978] bg-[#F5C978]/15'
                        : 'text-[#94A3B8] hover:text-[#F5C978] hover:bg-white/5'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectFigure(ruler.id)}
                    aria-label={`${ruler.name} profilini ochish`}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#94A3B8] group-hover:text-[#F5C978] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
