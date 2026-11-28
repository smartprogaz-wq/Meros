import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Bot, Crown, Heart, ScrollText } from 'lucide-react';
import type { Ghazal, HistoricalFigure } from '../types';
import { GhazalsSection } from './GhazalsSection';
import { PortraitImage } from './PortraitImage';

interface FigureProfileViewProps {
  figure: HistoricalFigure;
  ghazals: Ghazal[];
  isSaved: boolean;
  savedGhazalIds: number[];
  onToggleFavoriteFigure: (figureId: string) => void;
  onToggleFavoriteGhazal: (ghazalId: number) => void;
  onOpenAi: (figure: HistoricalFigure) => void;
  onBack?: () => void;
  onNavigateSection?: (section: 'ghazals' | 'rulers') => void;
  fontSizeClass?: string;
}

type ProfileTab = 'life' | 'works' | 'third' | 'info';

export function FigureProfileView({
  figure,
  ghazals,
  isSaved,
  savedGhazalIds,
  onToggleFavoriteFigure,
  onToggleFavoriteGhazal,
  onOpenAi,
  onBack,
  onNavigateSection,
  fontSizeClass = 'text-base',
}: FigureProfileViewProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('life');

  useEffect(() => {
    setActiveTab('life');
  }, [figure.id]);

  const isPoet = figure.roleType === 'poet';

  const tabs: Array<{ id: ProfileTab; label: string }> = [
    { id: 'life', label: 'Hayoti' },
    { id: 'works', label: isPoet ? 'Asarlari' : figure.worksOrActivityTitle || 'Faoliyati' },
    { id: 'third', label: isPoet ? 'G‘azallari' : 'Yutuqlari' },
    { id: 'info', label: 'Ma’lumotlari' },
  ];

  return (
    <div className="space-y-8">
      {onBack && (
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-[#CBD5E1] hover:text-[#F5C978] transition-colors cursor-pointer py-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Hukmdorlar ro‘yxatiga qaytish</span>
          </button>
        </div>
      )}

      {/* Hero Editorial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        {/* Large High-Resolution Portrait */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[3/4] max-h-[540px] w-full rounded-2xl overflow-hidden bg-[#071B34] border border-[#F5C978]/20 shadow-2xl">
            <PortraitImage
              src={figure.portraitUrl}
              alt={figure.name}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#031225] via-[#031225]/55 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
              <div>
                <p className="font-mono-tabular text-xs sm:text-sm text-[#F5C978] font-medium">
                  {figure.yearsDisplay}
                </p>
                <p className="text-xs text-[#CBD5E1] mt-0.5">{figure.stateName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary & Primary Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#071B34] border border-white/10 rounded-2xl p-6 sm:p-8">
          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#F5C978] font-medium mb-2">
                <span>{isPoet ? 'Buyuk mutafakkir va shoir' : 'Tarixiy hukmdor'}</span>
                <span aria-hidden="true">·</span>
                <span>{figure.stateName}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-white tracking-wide leading-tight">
                {figure.name}
              </h1>
            </div>

            {/* Key Dates / State Metadata Row (No pills, clean typographic hairline grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-white/10">
              {isPoet ? (
                <>
                  <div>
                    <p className="text-xs text-[#94A3B8]">Tug‘ilgan sanasi</p>
                    <p className="font-mono-tabular text-lg font-semibold text-[#F5C978] mt-0.5">
                      {figure.birthYear}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#94A3B8]">Vafot etgan sanasi</p>
                    <p className="font-mono-tabular text-lg font-semibold text-[#F5C978] mt-0.5">
                      {figure.deathYear}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xs text-[#94A3B8]">Davlat</p>
                    <p className="text-base font-semibold text-white mt-0.5">{figure.stateName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#94A3B8]">Hukmronlik davri</p>
                    <p className="font-mono-tabular text-base font-semibold text-[#F5C978] mt-0.5">
                      {figure.reignPeriod}
                    </p>
                  </div>
                </>
              )}
            </div>

            <p className={`${fontSizeClass} text-[#CBD5E1] leading-relaxed`}>
              {figure.shortBio}
            </p>

            {/* Quick Nav Cards on Home (Alisher Navoiy) for immediate discovery of Ghazals & Rulers */}
            {onNavigateSection && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateSection('ghazals')}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#031225] border border-white/10 hover:border-[#F5C978]/40 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ScrollText className="w-5 h-5 text-[#F5C978] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">G‘azallar bo‘limi</p>
                      <p className="text-xs text-[#94A3B8] truncate">Barchasi, Mashhur, Xamsa</p>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('rulers')}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#031225] border border-white/10 hover:border-[#F5C978]/40 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Crown className="w-5 h-5 text-[#F5C978] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">Hukmdorlar bo‘limi</p>
                      <p className="text-xs text-[#94A3B8] truncate">Buyuk saltanat rahnamolari</p>
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Primary Actions: Sevimlilarga qo'shish & AI Yordamchi */}
          <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-white/10">
            <button
              type="button"
              onClick={() => onToggleFavoriteFigure(figure.id)}
              className={`h-11 px-5 rounded-xl text-sm font-medium inline-flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSaved
                  ? 'bg-[#F5C978]/15 border-[#F5C978]/50 text-[#F5C978]'
                  : 'bg-[#031225] border-white/15 text-white hover:border-[#F5C978]/40 hover:text-[#F5C978]'
              }`}
            >
              <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Sevimlilarda saqlangan' : 'Sevimlilarga qo‘shish'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAi(figure)}
              className="h-11 px-5 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>AI yordamchi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Profile Tabs */}
      <div className="space-y-6">
        <div className="flex items-center gap-1.5 p-1.5 bg-[#071B34] border border-white/10 rounded-xl overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#F5C978] text-[#031225] font-semibold'
                    : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panel Content */}
        {activeTab === 'life' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-[#071B34] border border-white/10 p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                Hayoti va davri
              </h2>
              <p className={`${fontSizeClass} text-[#CBD5E1] leading-relaxed whitespace-pre-line`}>
                {figure.lifeContent}
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#071B34] border border-white/10 p-6 sm:p-8 space-y-4">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F5C978]">
                {isPoet ? 'Mashhur asarlari' : 'Asosiy yutuqlari'}
              </h3>

              {isPoet && figure.famousWorks.length > 0 ? (
                <div className="divide-y divide-white/10">
                  {figure.famousWorks.map((work) => (
                    <div key={work.title} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#F5C978] shrink-0" />
                        <h4 className="font-semibold text-white text-base">{work.title}</h4>
                      </div>
                      <p className="text-xs text-[#94A3B8] mt-1">{work.subtitle}</p>
                      <p className="text-sm text-[#CBD5E1] mt-1.5 leading-relaxed">
                        {work.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <ol className="space-y-3">
                  {figure.achievements.map((item, idx) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#CBD5E1]">
                      <span className="font-mono-tabular text-xs font-semibold text-[#F5C978] pt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        )}

        {activeTab === 'works' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#071B34] border border-white/10 p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                {isPoet ? 'Adabiy va ilmiy merosi' : `${figure.worksOrActivityTitle || 'Faoliyati'}`}
              </h2>
              <p className={`${fontSizeClass} text-[#CBD5E1] leading-relaxed whitespace-pre-line`}>
                {figure.worksOrActivityContent}
              </p>
            </div>

            {figure.famousWorks.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {figure.famousWorks.map((work) => (
                  <div
                    key={work.title}
                    className="rounded-2xl bg-[#071B34] border border-white/10 p-6 space-y-2.5"
                  >
                    <p className="text-xs text-[#F5C978] font-medium">{work.subtitle}</p>
                    <h3 className="font-display text-xl font-semibold text-white">{work.title}</h3>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">{work.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'third' &&
          (isPoet ? (
            <GhazalsSection
              ghazals={ghazals}
              savedGhazalIds={savedGhazalIds}
              onToggleFavorite={onToggleFavoriteGhazal}
              compact
              fontSizeClass={fontSizeClass}
            />
          ) : (
            <div className="rounded-2xl bg-[#071B34] border border-white/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                Asosiy yutuqlari ro‘yxati
              </h2>
              {figure.achievements.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">Yutuqlar ro‘yxati kiritilmagan.</p>
              ) : (
                <div className="divide-y divide-white/10">
                  {figure.achievements.map((achievement, index) => (
                    <div key={achievement} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                      <span className="font-mono-tabular text-sm font-semibold text-[#F5C978] shrink-0 pt-0.5">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <p className={`${fontSizeClass} text-[#CBD5E1] leading-relaxed`}>
                        {achievement}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

        {activeTab === 'info' && (
          <div className="rounded-2xl bg-[#071B34] border border-white/10 p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              Tarixiy ma’lumotnoma
            </h2>
            <dl className="divide-y divide-white/10">
              {figure.infoFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                >
                  <dt className="text-xs sm:text-sm text-[#94A3B8]">{fact.label}</dt>
                  <dd className="text-sm sm:text-base font-medium text-white sm:text-right">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
