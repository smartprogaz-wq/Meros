import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Edit3,
  ImagePlus,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { api } from '../api';
import type { AdminUserRecord, Ghazal, HistoricalFigure, SiteSettings } from '../types';
import { PortraitImage } from './PortraitImage';

interface AdminPanelModalProps {
  figures: HistoricalFigure[];
  ghazals: Ghazal[];
  settings: SiteSettings;
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onDataChanged: () => Promise<void>;
  onClose: () => void;
}

type AdminTab = 'figures' | 'ghazals' | 'users' | 'settings';

export function AdminPanelModal({
  figures,
  ghazals,
  settings,
  adminToken,
  onAdminTokenChange,
  onDataChanged,
  onClose,
}: AdminPanelModalProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [envManaged, setEnvManaged] = useState(false);

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('figures');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Users state
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Figure Editor state
  const [editingFigureId, setEditingFigureId] = useState<string | null>(null);
  const [showFigureForm, setShowFigureForm] = useState(false);
  const [figName, setFigName] = useState('');
  const [figRoleType, setFigRoleType] = useState<'ruler' | 'poet'>('ruler');
  const [figBirthYear, setFigBirthYear] = useState('');
  const [figDeathYear, setFigDeathYear] = useState('');
  const [figYearsDisplay, setFigYearsDisplay] = useState('');
  const [figStateName, setFigStateName] = useState('');
  const [figReignPeriod, setFigReignPeriod] = useState('');
  const [figPortraitUrl, setFigPortraitUrl] = useState('');
  const [figShortBio, setFigShortBio] = useState('');
  const [figLifeContent, setFigLifeContent] = useState('');
  const [figWorksTitle, setFigWorksTitle] = useState('Faoliyati');
  const [figWorksContent, setFigWorksContent] = useState('');
  const [figAchievementsText, setFigAchievementsText] = useState('');
  const [figFactsText, setFigFactsText] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Ghazal Editor state
  const [editingGhazalId, setEditingGhazalId] = useState<number | null>(null);
  const [showGhazalForm, setShowGhazalForm] = useState(false);
  const [ghNumber, setGhNumber] = useState('1');
  const [ghTitle, setGhTitle] = useState('');
  const [ghCategory, setGhCategory] = useState('Mashhur');
  const [ghExcerpt, setGhExcerpt] = useState('');
  const [ghFullText, setGhFullText] = useState('');
  const [ghCommentary, setGhCommentary] = useState('');

  // Site settings state
  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  const [newAdminPasscode, setNewAdminPasscode] = useState('');

  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  useEffect(() => {
    let mounted = true;
    api
      .getAdminStatus()
      .then((res) => {
        if (!mounted) return;
        setConfigured(res.configured);
        setEnvManaged(res.envManaged);
      })
      .catch(() => {
        if (mounted) setConfigured(true);
      })
      .finally(() => {
        if (mounted) setStatusLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const loadUsers = async (tok: string) => {
    setUsersLoading(true);
    try {
      const res = await api.getAdminUsers(tok);
      setUsers(res.users);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Foydalanuvchilarni yuklashda xatolik.');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken && activeTab === 'users') {
      void loadUsers(adminToken);
    }
  }, [adminToken, activeTab]);

  const handleBootstrapAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Parollar bir xil emas.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await api.bootstrapAdmin(passcodeInput);
      onAdminTokenChange(res.adminToken);
      setConfigured(true);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Parol o‘rnatishda xatolik.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await api.loginAdmin(passcodeInput);
      onAdminTokenChange(res.adminToken);
      setPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Parol noto‘g‘ri.');
    } finally {
      setAuthLoading(false);
    }
  };

  const resetFigureForm = () => {
    setEditingFigureId(null);
    setFigName('');
    setFigRoleType('ruler');
    setFigBirthYear('');
    setFigDeathYear('');
    setFigYearsDisplay('');
    setFigStateName('');
    setFigReignPeriod('');
    setFigPortraitUrl('');
    setFigShortBio('');
    setFigLifeContent('');
    setFigWorksTitle('Faoliyati');
    setFigWorksContent('');
    setFigAchievementsText('');
    setFigFactsText('');
  };

  const openEditFigure = (fig: HistoricalFigure) => {
    setEditingFigureId(fig.id);
    setFigName(fig.name);
    setFigRoleType(fig.roleType);
    setFigBirthYear(fig.birthYear);
    setFigDeathYear(fig.deathYear);
    setFigYearsDisplay(fig.yearsDisplay);
    setFigStateName(fig.stateName);
    setFigReignPeriod(fig.reignPeriod);
    setFigPortraitUrl(fig.portraitUrl);
    setFigShortBio(fig.shortBio);
    setFigLifeContent(fig.lifeContent);
    setFigWorksTitle(fig.worksOrActivityTitle);
    setFigWorksContent(fig.worksOrActivityContent);
    setFigAchievementsText(fig.achievements.join('\n'));
    setFigFactsText(fig.infoFacts.map((f) => `${f.label}: ${f.value}`).join('\n'));
    setShowFigureForm(true);
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;

    setUploadingImg(true);
    setErrorMsg(null);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Faylni o‘qishda xatolik'));
        reader.readAsDataURL(file);
      });

      const uploaded = await api.uploadImage(adminToken, {
        mimeType: file.type,
        dataBase64: base64,
      });
      setFigPortraitUrl(uploaded.url);
      setFeedback('Rasm muvaffaqiyatli yuklandi.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Rasm yuklashda xatolik.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveFigure = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setErrorMsg(null);
    setFeedback(null);

    const achievements = figAchievementsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const infoFacts = figFactsText
      .split('\n')
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx === -1) return null;
        return {
          label: line.slice(0, idx).trim(),
          value: line.slice(idx + 1).trim(),
        };
      })
      .filter((x): x is { label: string; value: string } => Boolean(x && x.label && x.value));

    const payload: Partial<HistoricalFigure> = {
      name: figName,
      roleType: figRoleType,
      birthYear: figBirthYear,
      deathYear: figDeathYear,
      yearsDisplay: figYearsDisplay || (figBirthYear && figDeathYear ? `${figBirthYear}–${figDeathYear}` : ''),
      stateName: figStateName,
      reignPeriod: figReignPeriod,
      portraitUrl: figPortraitUrl,
      shortBio: figShortBio,
      lifeContent: figLifeContent,
      worksOrActivityTitle: figWorksTitle,
      worksOrActivityContent: figWorksContent,
      achievements,
      infoFacts,
    };

    try {
      if (editingFigureId) {
        await api.updateFigure(adminToken, editingFigureId, payload);
        setFeedback('Tarixiy shaxs ma’lumotlari yangilandi.');
      } else {
        await api.createFigure(adminToken, payload);
        setFeedback('Yangi tarixiy shaxs qo‘shildi.');
      }
      setShowFigureForm(false);
      resetFigureForm();
      await onDataChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi.');
    }
  };

  const handleDeleteFigure = async (id: string, name: string) => {
    if (!adminToken) return;
    setErrorMsg(null);
    try {
      await api.deleteFigure(adminToken, id);
      setFeedback(`"${name}" ro‘yxatdan o‘chirildi.`);
      await onDataChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘chirishda xatolik.');
    }
  };

  const resetGhazalForm = () => {
    setEditingGhazalId(null);
    setGhNumber(String(ghazals.length + 1));
    setGhTitle('');
    setGhCategory('Mashhur');
    setGhExcerpt('');
    setGhFullText('');
    setGhCommentary('');
  };

  const openEditGhazal = (g: Ghazal) => {
    setEditingGhazalId(g.id);
    setGhNumber(String(g.number));
    setGhTitle(g.title);
    setGhCategory(g.category);
    setGhExcerpt(g.excerpt);
    setGhFullText(g.fullText);
    setGhCommentary(g.commentary);
    setShowGhazalForm(true);
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleSaveGhazal = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setErrorMsg(null);
    setFeedback(null);

    const payload = {
      number: Number(ghNumber) || 1,
      title: ghTitle,
      category: ghCategory,
      excerpt: ghExcerpt,
      fullText: ghFullText,
      commentary: ghCommentary,
    };

    try {
      if (editingGhazalId !== null) {
        await api.updateGhazal(adminToken, editingGhazalId, payload);
        setFeedback('G‘azal tahrirlandi.');
      } else {
        await api.createGhazal(adminToken, payload);
        setFeedback('Yangi g‘azal qo‘shildi.');
      }
      setShowGhazalForm(false);
      resetGhazalForm();
      await onDataChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'G‘azalni saqlashda xatolik.');
    }
  };

  const handleDeleteGhazal = async (id: number) => {
    if (!adminToken) return;
    try {
      await api.deleteGhazal(adminToken, id);
      setFeedback('G‘azal o‘chirildi.');
      await onDataChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘chirishda xatolik.');
    }
  };

  const handleToggleUserStatus = async (u: AdminUserRecord) => {
    if (!adminToken) return;
    try {
      await api.updateAdminUser(adminToken, u.id, { isActive: !u.isActive });
      await loadUsers(adminToken);
      setFeedback(`Foydalanuvchi @${u.username} holati yangilandi.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi.');
    }
  };

  const handleDeleteUser = async (u: AdminUserRecord) => {
    if (!adminToken) return;
    try {
      await api.deleteAdminUser(adminToken, u.id);
      await loadUsers(adminToken);
      setFeedback(`Foydalanuvchi @${u.username} o‘chirildi.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘chirishda xatolik.');
    }
  };

  const handleSaveSiteSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setErrorMsg(null);
    setFeedback(null);
    try {
      await api.updateSettings(adminToken, siteForm);
      if (newAdminPasscode.trim()) {
        await api.updateAdminPasscode(adminToken, newAdminPasscode.trim());
        setNewAdminPasscode('');
      }
      setFeedback('Sayt ma’lumotlari muvaffaqiyatli yangilandi.');
      await onDataChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sozlamalarni saqlashda xatolik.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6">
      <div className="w-full max-w-5xl bg-[#071B34] border border-[#F5C978]/30 rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 bg-[#031225]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#F5C978]" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                TARIX ILM · Administrator Paneli
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Shaxslar, rasmlar, g‘azallar, foydalanuvchilar va sayt boshqaruvi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <button
                type="button"
                onClick={() => onAdminTokenChange(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#CBD5E1] hover:text-white border border-white/10 cursor-pointer"
              >
                Chiqish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate or Admin Workspace */}
        {!adminToken ? (
          <div className="p-6 sm:p-10 flex items-center justify-center overflow-y-auto">
            {statusLoading ? (
              <p className="text-sm text-[#94A3B8]">Tekshirilmoqda...</p>
            ) : !configured ? (
              <form
                onSubmit={handleBootstrapAdmin}
                className="w-full max-w-md bg-[#031225] border border-[#F5C978]/25 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center gap-2.5 text-[#F5C978]">
                  <Lock className="w-5 h-5" />
                  <h3 className="font-display text-lg font-semibold text-white">
                    Admin parolini o‘rnatish
                  </h3>
                </div>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  Birinchi marta kirishda administrator parolini belgilang. Parol serverda xavfsiz xeshlangan holda saqlanadi.
                </p>

                {authError && (
                  <div className="rounded-xl bg-red-500/10 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-[#CBD5E1] mb-1.5">Yangi admin paroli</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Kamida 4 belgi"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5C978]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#CBD5E1] mb-1.5">Parolni tasdiqlang</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Parolni qayta kiriting"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5C978]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full h-11 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors cursor-pointer"
                >
                  {authLoading ? 'Saqlanmoqda...' : 'Parolni o‘rnatish va kirish'}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleAdminLogin}
                className="w-full max-w-md bg-[#031225] border border-[#F5C978]/25 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center gap-2.5 text-[#F5C978]">
                  <Lock className="w-5 h-5" />
                  <h3 className="font-display text-lg font-semibold text-white">
                    Administrator kirishi
                  </h3>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Davom etish uchun administrator parolini kiriting.
                </p>

                {authError && (
                  <div className="rounded-xl bg-red-500/10 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-[#CBD5E1] mb-1.5">Admin paroli</label>
                  <input
                    type="password"
                    required
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="••••"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5C978]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full h-11 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors cursor-pointer"
                >
                  {authLoading ? 'Tekshirilmoqda...' : 'Kirish'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Admin Tabs */}
            <div className="flex items-center gap-1.5 px-6 py-3 border-b border-white/10 bg-[#031225]/50 overflow-x-auto">
              {(
                [
                  { id: 'figures', label: `Tarixiy shaxslar (${figures.length})` },
                  { id: 'ghazals', label: `G‘azallar (${ghazals.length})` },
                  { id: 'users', label: 'Foydalanuvchilar' },
                  { id: 'settings', label: 'Sayt ma’lumotlari' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFeedback(null);
                    setErrorMsg(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#F5C978] text-[#031225] font-semibold'
                      : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {feedback && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-3 text-xs sm:text-sm text-emerald-200 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-red-500/10 border border-red-400/30 px-4 py-3 text-xs sm:text-sm text-red-200">
                  {errorMsg}
                </div>
              )}

              {/* TAB 1: FIGURES */}
              {activeTab === 'figures' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-white">
                      Tarixiy shaxslar va hukmdorlar
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        resetFigureForm();
                        setShowFigureForm((s) => !s);
                      }}
                      className="h-10 px-4 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{showFigureForm ? 'Ro‘yxatga qaytish' : 'Yangi shaxs qo‘shish'}</span>
                    </button>
                  </div>

                  {showFigureForm ? (
                    <form
                      onSubmit={handleSaveFigure}
                      className="rounded-2xl bg-[#031225] border border-white/10 p-5 sm:p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-[#CBD5E1] mb-1">Ismi</label>
                          <input
                            type="text"
                            required
                            value={figName}
                            onChange={(e) => setFigName(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">Toifa</label>
                          <select
                            value={figRoleType}
                            onChange={(e) =>
                              setFigRoleType(e.target.value === 'poet' ? 'poet' : 'ruler')
                            }
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          >
                            <option value="ruler">Hukmdor</option>
                            <option value="poet">Mutafakkir / Shoir</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">Tug‘ilgan yili</label>
                          <input
                            type="text"
                            value={figBirthYear}
                            onChange={(e) => setFigBirthYear(e.target.value)}
                            placeholder="1336"
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">Vafot yili</label>
                          <input
                            type="text"
                            value={figDeathYear}
                            onChange={(e) => setFigDeathYear(e.target.value)}
                            placeholder="1405"
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">Davlat</label>
                          <input
                            type="text"
                            value={figStateName}
                            onChange={(e) => setFigStateName(e.target.value)}
                            placeholder="Temuriylar davlati"
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">
                            Hukmronlik davri
                          </label>
                          <input
                            type="text"
                            value={figReignPeriod}
                            onChange={(e) => setFigReignPeriod(e.target.value)}
                            placeholder="1370–1405"
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                      </div>

                      {/* Image Upload & Replacement */}
                      <div className="rounded-xl bg-[#071B34] border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#031225] shrink-0">
                          <PortraitImage src={figPortraitUrl} alt={figName || 'Portret'} />
                        </div>
                        <div className="flex-1 space-y-2 w-full">
                          <label className="block text-xs text-[#CBD5E1]">
                            Portret rasmini yuklash yoki havola kiritish
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5C978]/15 border border-[#F5C978]/35 text-[#F5C978] text-xs font-medium cursor-pointer hover:bg-[#F5C978]/25 transition-colors">
                              <ImagePlus className="w-4 h-4" />
                              <span>{uploadingImg ? 'Yuklanmoqda...' : 'Kompyuterdan rasm yuklash'}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageFileChange}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              value={figPortraitUrl}
                              onChange={(e) => setFigPortraitUrl(e.target.value)}
                              placeholder="/api/uploads/... yoki https://..."
                              className="flex-1 min-w-[200px] h-9 px-3 rounded-lg bg-[#031225] border border-white/10 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-[#CBD5E1] mb-1">Qisqa ta’rif</label>
                        <textarea
                          rows={2}
                          required
                          value={figShortBio}
                          onChange={(e) => setFigShortBio(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#CBD5E1] mb-1">Hayoti (batafsil)</label>
                        <textarea
                          rows={3}
                          value={figLifeContent}
                          onChange={(e) => setFigLifeContent(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">
                            Faoliyati / Asarlari matni
                          </label>
                          <textarea
                            rows={3}
                            value={figWorksContent}
                            onChange={(e) => setFigWorksContent(e.target.value)}
                            className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">
                            Asosiy yutuqlari (har biri yangi qatorda)
                          </label>
                          <textarea
                            rows={3}
                            value={figAchievementsText}
                            onChange={(e) => setFigAchievementsText(e.target.value)}
                            className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-[#CBD5E1] mb-1">
                          Qo‘shimcha ma’lumotlar (Nomi: Qiymati — har biri yangi qatorda)
                        </label>
                        <textarea
                          rows={2}
                          value={figFactsText}
                          onChange={(e) => setFigFactsText(e.target.value)}
                          placeholder="Poytaxti: Samarqand"
                          className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <button
                          type="submit"
                          className="h-10 px-5 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm cursor-pointer"
                        >
                          Saqlash
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowFigureForm(false);
                            resetFigureForm();
                          }}
                          className="h-10 px-4 rounded-xl border border-white/10 text-sm text-[#CBD5E1] cursor-pointer"
                        >
                          Bekor qilish
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="divide-y divide-white/10 rounded-2xl bg-[#031225] border border-white/10 overflow-hidden">
                      {figures.map((fig) => (
                        <div
                          key={fig.id}
                          className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-12 h-14 rounded-lg overflow-hidden bg-[#071B34] shrink-0">
                              <PortraitImage src={fig.portraitUrl} alt={fig.name} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{fig.name}</p>
                              <p className="text-xs text-[#94A3B8] truncate">
                                <span className="font-mono-tabular text-[#F5C978]">
                                  {fig.yearsDisplay}
                                </span>{' '}
                                · {fig.stateName}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditFigure(fig)}
                              className="p-2 rounded-lg text-[#CBD5E1] hover:text-[#F5C978] hover:bg-white/5 cursor-pointer"
                              aria-label="Tahrirlash"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {!fig.isFeaturedHome && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteFigure(fig.id, fig.name)}
                                className="p-2 rounded-lg text-[#94A3B8] hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                                aria-label="O‘chirish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: GHAZALS */}
              {activeTab === 'ghazals' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-white">
                      G‘azallar boshqaruvi
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        resetGhazalForm();
                        setShowGhazalForm((s) => !s);
                      }}
                      className="h-10 px-4 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{showGhazalForm ? 'Ro‘yxatga qaytish' : 'G‘azal qo‘shish'}</span>
                    </button>
                  </div>

                  {showGhazalForm ? (
                    <form
                      onSubmit={handleSaveGhazal}
                      className="rounded-2xl bg-[#031225] border border-white/10 p-5 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">Raqami</label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={ghNumber}
                            onChange={(e) => setGhNumber(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-[#CBD5E1] mb-1">G‘azal nomi</label>
                          <input
                            type="text"
                            required
                            value={ghTitle}
                            onChange={(e) => setGhTitle(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#CBD5E1] mb-1">Kategoriya</label>
                          <select
                            value={ghCategory}
                            onChange={(e) => setGhCategory(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                          >
                            <option value="Mashhur">Mashhur</option>
                            <option value="Xamsa">Xamsa</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-[#CBD5E1] mb-1">Qisqa parcha</label>
                        <textarea
                          rows={2}
                          required
                          value={ghExcerpt}
                          onChange={(e) => setGhExcerpt(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#CBD5E1] mb-1">To‘liq matn</label>
                        <textarea
                          rows={6}
                          required
                          value={ghFullText}
                          onChange={(e) => setGhFullText(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#CBD5E1] mb-1">Adabiy sharh</label>
                        <textarea
                          rows={2}
                          value={ghCommentary}
                          onChange={(e) => setGhCommentary(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          className="h-10 px-5 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm cursor-pointer"
                        >
                          Saqlash
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowGhazalForm(false);
                            resetGhazalForm();
                          }}
                          className="h-10 px-4 rounded-xl border border-white/10 text-sm text-[#CBD5E1] cursor-pointer"
                        >
                          Bekor qilish
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="divide-y divide-white/10 rounded-2xl bg-[#031225] border border-white/10 overflow-hidden">
                      {ghazals.map((g) => (
                        <div
                          key={g.id}
                          className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono-tabular text-xs text-[#F5C978] w-7">
                              {String(g.number).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{g.title}</p>
                              <p className="text-xs text-[#94A3B8] truncate">{g.category}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditGhazal(g)}
                              className="p-2 rounded-lg text-[#CBD5E1] hover:text-[#F5C978] hover:bg-white/5 cursor-pointer"
                              aria-label="Tahrirlash"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteGhazal(g.id)}
                              className="p-2 rounded-lg text-[#94A3B8] hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                              aria-label="O‘chirish"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: USERS */}
              {activeTab === 'users' && (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-semibold text-white">
                    Ro‘yxatdan o‘tgan foydalanuvchilar
                  </h3>
                  {usersLoading ? (
                    <p className="text-sm text-[#94A3B8]">Yuklanmoqda...</p>
                  ) : users.length === 0 ? (
                    <p className="text-sm text-[#94A3B8]">Hozircha foydalanuvchilar yo‘q.</p>
                  ) : (
                    <div className="divide-y divide-white/10 rounded-2xl bg-[#031225] border border-white/10 overflow-hidden">
                      {users.map((u) => (
                        <div
                          key={u.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-white truncate">
                                {u.fullName}
                              </p>
                              <span className="text-xs text-[#94A3B8]">@{u.username}</span>
                              <span className="text-xs text-[#94A3B8]">·</span>
                              <span
                                className={`text-xs font-medium ${
                                  u.isActive ? 'text-emerald-300' : 'text-red-300'
                                }`}
                              >
                                {u.isActive ? 'Faol' : 'Bloklangan'}
                              </span>
                            </div>
                            <p className="text-xs text-[#94A3B8] truncate">{u.email}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleToggleUserStatus(u)}
                              className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-[#CBD5E1] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {u.isActive ? (
                                <>
                                  <UserX className="w-3.5 h-3.5 text-amber-300" />
                                  <span>Bloklash</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
                                  <span>Faollashtirish</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(u)}
                              className="p-2 rounded-lg text-[#94A3B8] hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                              aria-label="Foydalanuvchini o‘chirish"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SITE SETTINGS */}
              {activeTab === 'settings' && (
                <form
                  onSubmit={handleSaveSiteSettings}
                  className="rounded-2xl bg-[#031225] border border-white/10 p-5 sm:p-6 space-y-4"
                >
                  <h3 className="font-display text-lg font-semibold text-white">
                    Sayt ma’lumotlarini yangilash
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#CBD5E1] mb-1">Sayt nomi</label>
                      <input
                        type="text"
                        value={siteForm.site_name}
                        onChange={(e) =>
                          setSiteForm((s) => ({ ...s, site_name: e.target.value }))
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#CBD5E1] mb-1">Bosh sahifa sarlavhasi</label>
                      <input
                        type="text"
                        value={siteForm.home_section_title}
                        onChange={(e) =>
                          setSiteForm((s) => ({ ...s, home_section_title: e.target.value }))
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#CBD5E1] mb-1">Sayt shiori / tavsifi</label>
                    <input
                      type="text"
                      value={siteForm.site_tagline}
                      onChange={(e) =>
                        setSiteForm((s) => ({ ...s, site_tagline: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#CBD5E1] mb-1">
                        Hukmdorlar bo‘limi sarlavhasi
                      </label>
                      <input
                        type="text"
                        value={siteForm.rulers_section_title}
                        onChange={(e) =>
                          setSiteForm((s) => ({ ...s, rulers_section_title: e.target.value }))
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#CBD5E1] mb-1">
                        G‘azallar bo‘limi sarlavhasi
                      </label>
                      <input
                        type="text"
                        value={siteForm.ghazals_section_title}
                        onChange={(e) =>
                          setSiteForm((s) => ({ ...s, ghazals_section_title: e.target.value }))
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#CBD5E1] mb-1">Pastki izoh (footer)</label>
                    <input
                      type="text"
                      value={siteForm.footer_note}
                      onChange={(e) =>
                        setSiteForm((s) => ({ ...s, footer_note: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                    />
                  </div>

                  {!envManaged && (
                    <div className="pt-3 border-t border-white/10">
                      <label className="block text-xs text-[#CBD5E1] mb-1">
                        Yangi administrator paroli (o‘zgartirish ixtiyoriy)
                      </label>
                      <input
                        type="password"
                        minLength={4}
                        value={newAdminPasscode}
                        onChange={(e) => setNewAdminPasscode(e.target.value)}
                        placeholder="Yangi parol"
                        className="w-full sm:max-w-xs h-10 px-3 rounded-xl bg-[#071B34] border border-white/10 text-sm text-white"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm cursor-pointer"
                  >
                    Sayt ma’lumotlarini saqlash
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
