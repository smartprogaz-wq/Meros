import { useState, type FormEvent } from 'react';
import { LogOut, ShieldCheck, Type, User } from 'lucide-react';
import { api } from '../api';
import type { UserProfile } from '../types';

interface SettingsSectionProps {
  user: UserProfile;
  token: string;
  savedCount: number;
  fontSize: 'sm' | 'base' | 'lg';
  onChangeFontSize: (size: 'sm' | 'base' | 'lg') => void;
  onUserUpdated: (user: UserProfile) => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export function SettingsSection({
  user,
  token,
  savedCount,
  fontSize,
  onChangeFontSize,
  onUserUpdated,
  onOpenAdmin,
  onLogout,
}: SettingsSectionProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [bio, setBio] = useState(user.bio || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await api.updateProfile(token, {
        fullName,
        bio,
        currentPassword: newPassword ? currentPassword : undefined,
        newPassword: newPassword || undefined,
      });
      onUserUpdated(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Shaxsiy profil ma’lumotlari muvaffaqiyatli yangilandi.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profilni saqlashda xatolik yuz berdi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-8">
      <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#F5C978] font-medium mb-1">
            Shaxsiy kabinet va boshqaruv
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Sozlamalar
          </h2>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="h-10 px-4 rounded-xl bg-red-500/10 border border-red-400/30 text-red-200 hover:bg-red-500/20 text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors w-fit cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Tizimdan chiqish</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Shaxsiy Profil Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-2xl bg-[#071B34] border border-white/10 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-12 h-12 rounded-xl bg-[#F5C978]/15 border border-[#F5C978]/30 flex items-center justify-center text-[#F5C978]">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Shaxsiy profil</h3>
              <p className="text-xs text-[#94A3B8]">
                @{user.username} · {user.email} · {savedCount} ta saqlangan
              </p>
            </div>
          </div>

          {message && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-3 text-xs sm:text-sm text-emerald-200">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-400/30 px-4 py-3 text-xs sm:text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                Ism-familiya
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5C978]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                Qisqacha o‘zingiz haqingizda
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tarix va adabiyotga qiziqishlaringiz haqida..."
                className="w-full p-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
              />
            </div>

            <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                  Joriy parol (o‘zgartirish uchun)
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                  Yangi parol
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Kamida 6 belgi"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="h-11 px-6 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
          </button>
        </form>

        {/* Right Column: Reading Preferences + Admin Panel Access */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#071B34] border border-white/10 p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <Type className="w-5 h-5 text-[#F5C978]" />
              <h3 className="font-display text-lg font-semibold">Matn o‘lchami</h3>
            </div>
            <p className="text-xs text-[#94A3B8]">
              Tarixiy maqolalar va g‘azallarni o‘qish uchun qulay shrift o‘lchamini tanlang.
            </p>
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#031225] border border-white/10 rounded-xl">
              {(
                [
                  { id: 'sm', label: 'Kichik' },
                  { id: 'base', label: 'O‘rta' },
                  { id: 'lg', label: 'Katta' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFontSize(opt.id)}
                  className={`py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    fontSize === opt.id
                      ? 'bg-[#F5C978] text-[#031225] font-semibold'
                      : 'text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#071B34] border border-[#F5C978]/25 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#F5C978]/15 border border-[#F5C978]/30 flex items-center justify-center text-[#F5C978] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Administrator paneli
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Tarixiy shaxslar, rasmlar, g‘azallar va foydalanuvchilarni boshqarish
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="w-full h-11 rounded-xl bg-[#031225] hover:bg-[#0B2342] border border-[#F5C978]/40 text-[#F5C978] font-semibold text-sm transition-colors cursor-pointer"
            >
              Admin panelga kirish
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
