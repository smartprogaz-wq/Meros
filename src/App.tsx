/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bookmark, Home, Search, Settings, ShieldCheck } from 'lucide-react';
import { api } from './api';
import { AdminPanelModal } from './components/AdminPanelModal';
import { AiAssistantModal } from './components/AiAssistantModal';
import { AuthScreen } from './components/AuthScreen';
import { FigureProfileView } from './components/FigureProfileView';
import { GhazalsSection } from './components/GhazalsSection';
import { RulersSection } from './components/RulersSection';
import { SavedSection } from './components/SavedSection';
import { SearchSection } from './components/SearchSection';
import { SettingsSection } from './components/SettingsSection';
import type {
  BottomNavTab,
  FavoritesState,
  Ghazal,
  HistoricalFigure,
  HomeSubView,
  SiteSettings,
  UserProfile,
} from './types';

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'TARIX ILM',
  site_tagline: 'O‘zbekiston va Markaziy Osiyo buyuk siymolari hamda mumtoz adabiyoti xazinasi',
  home_section_title: 'Buyuk Mutafakkir',
  rulers_section_title: 'Tarixiy Hukmdorlar',
  ghazals_section_title: 'G‘azallar Xazinasi',
  footer_note: 'TARIX ILM — Milliy tarix va adabiy meros akademiyasi',
};

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [ghazals, setGhazals] = useState<Ghazal[]>([]);
  const [favorites, setFavorites] = useState<FavoritesState>({ figures: [], ghazals: [] });
  const [loadingData, setLoadingData] = useState(false);

  const [bottomTab, setBottomTab] = useState<BottomNavTab>('home');
  const [homeSubView, setHomeSubView] = useState<HomeSubView>('navoiy');
  const [selectedFigureId, setSelectedFigureId] = useState<string>('amir-temur');

  const [aiFigure, setAiFigure] = useState<HistoricalFigure | null>(null);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  // Load public branding for login screen
  useEffect(() => {
    api
      .getSiteMeta()
      .then((res) => {
        if (res.settings) {
          setSettings((prev) => ({ ...prev, ...res.settings }));
        }
      })
      .catch(() => {
        // Keep defaults if offline
      });
  }, []);

  const loadBootstrapData = useCallback(async (authToken: string) => {
    setLoadingData(true);
    try {
      const data = await api.getBootstrap(authToken);
      setSettings((prev) => ({ ...prev, ...data.settings }));
      setFigures(data.figures);
      setGhazals(data.ghazals);
      setFavorites(data.favorites);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleAuthenticated = (newToken: string, newUser: UserProfile) => {
    setToken(newToken);
    setUser(newUser);
    setBottomTab('home');
    setHomeSubView('navoiy');
    void loadBootstrapData(newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setAdminToken(null);
    setFigures([]);
    setGhazals([]);
    setFavorites({ figures: [], ghazals: [] });
  };

  const handleToggleFavoriteFigure = async (figureId: string) => {
    if (!token) return;
    setFavorites((prev) => {
      const exists = prev.figures.includes(figureId);
      return {
        ...prev,
        figures: exists
          ? prev.figures.filter((id) => id !== figureId)
          : [...prev.figures, figureId],
      };
    });
    try {
      await api.toggleFavorite(token, 'figure', figureId);
    } catch {
      if (token) void loadBootstrapData(token);
    }
  };

  const handleToggleFavoriteGhazal = async (ghazalId: number) => {
    if (!token) return;
    setFavorites((prev) => {
      const exists = prev.ghazals.includes(ghazalId);
      return {
        ...prev,
        ghazals: exists
          ? prev.ghazals.filter((id) => id !== ghazalId)
          : [...prev.ghazals, ghazalId],
      };
    });
    try {
      await api.toggleFavorite(token, 'ghazal', ghazalId);
    } catch {
      if (token) void loadBootstrapData(token);
    }
  };

  const openFigureDetail = (figureId: string) => {
    const target = figures.find((f) => f.id === figureId);
    if (target?.isFeaturedHome) {
      setBottomTab('home');
      setHomeSubView('navoiy');
    } else {
      setSelectedFigureId(figureId);
      setBottomTab('home');
      setHomeSubView('figure-detail');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const featuredNavoiy = useMemo(
    () => figures.find((f) => f.isFeaturedHome) || figures.find((f) => f.id === 'alisher-navoiy'),
    [figures]
  );

  const rulersList = useMemo(
    () => figures.filter((f) => f.roleType === 'ruler' || !f.isFeaturedHome),
    [figures]
  );

  const selectedFigure = useMemo(
    () => figures.find((f) => f.id === selectedFigureId) || rulersList[0] || featuredNavoiy,
    [figures, selectedFigureId, rulersList, featuredNavoiy]
  );

  const fontSizeClass =
    fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg' : 'text-base';

  if (!user || !token) {
    return <AuthScreen settings={settings} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-[#031225] text-white flex flex-col">
      {/* Top 3-Zone Header */}
      <header className="sticky top-0 z-30 bg-[#031225]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setBottomTab('home');
              setHomeSubView('navoiy');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F5C978] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {settings.site_name || 'TARIX ILM'}
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setBottomTab('home');
                setHomeSubView('navoiy');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                bottomTab === 'home' && homeSubView === 'navoiy'
                  ? 'border-[#F5C978] text-[#F5C978]'
                  : 'border-transparent text-[#CBD5E1] hover:text-white'
              }`}
            >
              Alisher Navoiy
            </button>
            <button
              type="button"
              onClick={() => {
                setBottomTab('home');
                setHomeSubView('ghazals');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                bottomTab === 'home' && homeSubView === 'ghazals'
                  ? 'border-[#F5C978] text-[#F5C978]'
                  : 'border-transparent text-[#CBD5E1] hover:text-white'
              }`}
            >
              G‘azallar
            </button>
            <button
              type="button"
              onClick={() => {
                setBottomTab('home');
                setHomeSubView('rulers');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                bottomTab === 'home' &&
                (homeSubView === 'rulers' || homeSubView === 'figure-detail')
                  ? 'border-[#F5C978] text-[#F5C978]'
                  : 'border-transparent text-[#CBD5E1] hover:text-white'
              }`}
            >
              Hukmdorlar
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('saved')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                bottomTab === 'saved'
                  ? 'border-[#F5C978] text-[#F5C978]'
                  : 'border-transparent text-[#CBD5E1] hover:text-white'
              }`}
            >
              Saqlanganlar
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="h-9 px-3.5 rounded-lg bg-[#071B34] hover:bg-[#0B2342] border border-[#F5C978]/35 text-xs font-semibold text-[#F5C978] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Secondary Section Switcher when on Home */}
      {bottomTab === 'home' && (
        <div className="md:hidden border-b border-white/10 bg-[#071B34]/70">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setHomeSubView('navoiy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                homeSubView === 'navoiy'
                  ? 'bg-[#F5C978] text-[#031225] font-semibold'
                  : 'text-[#CBD5E1]'
              }`}
            >
              Alisher Navoiy
            </button>
            <button
              type="button"
              onClick={() => setHomeSubView('ghazals')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                homeSubView === 'ghazals'
                  ? 'bg-[#F5C978] text-[#031225] font-semibold'
                  : 'text-[#CBD5E1]'
              }`}
            >
              G‘azallar
            </button>
            <button
              type="button"
              onClick={() => setHomeSubView('rulers')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                homeSubView === 'rulers' || homeSubView === 'figure-detail'
                  ? 'bg-[#F5C978] text-[#031225] font-semibold'
                  : 'text-[#CBD5E1]'
              }`}
            >
              Hukmdorlar
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-24">
        {loadingData && figures.length === 0 ? (
          <div className="rounded-2xl bg-[#071B34] border border-white/10 p-10 text-center text-sm text-[#94A3B8]">
            Tarixiy ma’lumotlar yuklanmoqda...
          </div>
        ) : (
          <>
            {bottomTab === 'home' && homeSubView === 'navoiy' && featuredNavoiy && (
              <FigureProfileView
                figure={featuredNavoiy}
                ghazals={ghazals}
                isSaved={favorites.figures.includes(featuredNavoiy.id)}
                savedGhazalIds={favorites.ghazals}
                onToggleFavoriteFigure={(id) => void handleToggleFavoriteFigure(id)}
                onToggleFavoriteGhazal={(id) => void handleToggleFavoriteGhazal(id)}
                onOpenAi={(fig) => setAiFigure(fig)}
                onNavigateSection={(sec) => {
                  setHomeSubView(sec);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                fontSizeClass={fontSizeClass}
              />
            )}

            {bottomTab === 'home' && homeSubView === 'ghazals' && (
              <GhazalsSection
                ghazals={ghazals}
                savedGhazalIds={favorites.ghazals}
                onToggleFavorite={(id) => void handleToggleFavoriteGhazal(id)}
                title={settings.ghazals_section_title}
                fontSizeClass={fontSizeClass}
              />
            )}

            {bottomTab === 'home' && homeSubView === 'rulers' && (
              <RulersSection
                rulers={rulersList}
                savedFigureIds={favorites.figures}
                onSelectFigure={openFigureDetail}
                onToggleFavorite={(id) => void handleToggleFavoriteFigure(id)}
                title={settings.rulers_section_title}
              />
            )}

            {bottomTab === 'home' && homeSubView === 'figure-detail' && selectedFigure && (
              <FigureProfileView
                figure={selectedFigure}
                ghazals={ghazals}
                isSaved={favorites.figures.includes(selectedFigure.id)}
                savedGhazalIds={favorites.ghazals}
                onToggleFavoriteFigure={(id) => void handleToggleFavoriteFigure(id)}
                onToggleFavoriteGhazal={(id) => void handleToggleFavoriteGhazal(id)}
                onOpenAi={(fig) => setAiFigure(fig)}
                onBack={() => setHomeSubView('rulers')}
                fontSizeClass={fontSizeClass}
              />
            )}

            {bottomTab === 'search' && (
              <SearchSection
                figures={figures}
                ghazals={ghazals}
                savedFigureIds={favorites.figures}
                savedGhazalIds={favorites.ghazals}
                onSelectFigure={openFigureDetail}
                onToggleFavoriteFigure={(id) => void handleToggleFavoriteFigure(id)}
                onToggleFavoriteGhazal={(id) => void handleToggleFavoriteGhazal(id)}
              />
            )}

            {bottomTab === 'saved' && (
              <SavedSection
                figures={figures}
                ghazals={ghazals}
                savedFigureIds={favorites.figures}
                savedGhazalIds={favorites.ghazals}
                onSelectFigure={openFigureDetail}
                onToggleFavoriteFigure={(id) => void handleToggleFavoriteFigure(id)}
                onToggleFavoriteGhazal={(id) => void handleToggleFavoriteGhazal(id)}
              />
            )}

            {bottomTab === 'settings' && (
              <SettingsSection
                user={user}
                token={token}
                savedCount={favorites.figures.length + favorites.ghazals.length}
                fontSize={fontSize}
                onChangeFontSize={setFontSize}
                onUserUpdated={setUser}
                onOpenAdmin={() => setShowAdminModal(true)}
                onLogout={handleLogout}
              />
            )}
          </>
        )}

        <footer className="mt-12 pt-6 border-t border-white/10 text-center text-xs text-[#94A3B8]">
          {settings.footer_note}
        </footer>
      </main>

      {/* Fixed Bottom Navigation (Bosh sahifa, Qidiruv, Saqlanganlar, Sozlamalar) */}
      <nav
        aria-label="Pastki menyu"
        className="fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#031225]/95 backdrop-blur-md border-t border-white/10"
      >
        <div className="max-w-3xl mx-auto h-full grid grid-cols-4 items-center">
          {(
            [
              { id: 'home', label: 'Bosh sahifa', Icon: Home },
              { id: 'search', label: 'Qidiruv', Icon: Search },
              { id: 'saved', label: 'Saqlanganlar', Icon: Bookmark },
              { id: 'settings', label: 'Sozlamalar', Icon: Settings },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isActive = bottomTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setBottomTab(id);
                  if (id === 'home' && homeSubView === 'figure-detail') {
                    setHomeSubView('navoiy');
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#F5C978]' : 'text-[#94A3B8] hover:text-[#CBD5E1]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* AI Historical Assistant Modal */}
      {aiFigure && (
        <AiAssistantModal
          figure={aiFigure}
          token={token}
          onClose={() => setAiFigure(null)}
        />
      )}

      {/* Admin Panel Modal */}
      {showAdminModal && (
        <AdminPanelModal
          figures={figures}
          ghazals={ghazals}
          settings={settings}
          adminToken={adminToken}
          onAdminTokenChange={setAdminToken}
          onDataChanged={() => loadBootstrapData(token)}
          onClose={() => setShowAdminModal(false)}
        />
      )}
    </div>
  );
}
