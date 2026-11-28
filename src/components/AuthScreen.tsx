import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, User, UserPlus } from 'lucide-react';
import { api } from '../api';
import type { SiteSettings, UserProfile } from '../types';
import { PortraitImage } from './PortraitImage';

interface AuthScreenProps {
  settings: SiteSettings;
  onAuthenticated: (token: string, user: UserProfile) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

const SECURITY_QUESTIONS = [
  'Birinchi maktabingiz nomi nima?',
  'Onangizning tug‘ilgan shahri qaysi?',
  'Sevimli tarixiy shaxsingiz kim?',
  'Bolalikdagi eng yaxshi do‘stingiz ismi?',
];

export function AuthScreen({ settings, onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [foundQuestion, setFoundQuestion] = useState<string | null>(null);
  const [forgotAnswer, setForgotAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await api.login(identifier, password);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await api.register({
        fullName,
        username,
        email,
        password: regPassword,
        securityQuestion,
        securityAnswer,
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ro‘yxatdan o‘tishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotLookup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await api.lookupForgotPassword(forgotIdentifier);
      setFoundQuestion(res.securityQuestion);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Foydalanuvchi topilmadi.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await api.resetForgotPassword({
        identifier: forgotIdentifier,
        securityAnswer: forgotAnswer,
        newPassword,
      });
      setSuccessMsg(res.message);
      setFoundQuestion(null);
      setForgotAnswer('');
      setNewPassword('');
      setMode('login');
      setIdentifier(forgotIdentifier);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parolni tiklashda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#031225] text-white flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-[#071B34] border border-[#F5C978]/15 shadow-2xl">
        {/* Editorial Left Showcase */}
        <div className="relative lg:col-span-5 min-h-[220px] lg:min-h-[600px] overflow-hidden bg-[#031225]">
          <PortraitImage
            src="/src/assets/images/alisher_navoiy_portrait_1795755705583.jpg"
            alt="Alisher Navoiy"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#031225] via-[#031225]/55 to-transparent lg:bg-gradient-to-t lg:from-[#031225] lg:via-[#031225]/40 lg:to-[#031225]/25" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <p className="text-xs tracking-widest uppercase text-[#F5C978] font-medium mb-2">
              {settings.home_section_title || 'Buyuk Mutafakkir'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-wide">
              {settings.site_name || 'TARIX ILM'}
            </h1>
            <p className="mt-2 text-sm text-[#CBD5E1] leading-relaxed max-w-sm">
              {settings.site_tagline}
            </p>
          </div>
        </div>

        {/* Auth Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          {/* Mode Switcher */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                {mode === 'login' && 'Tizimga kirish'}
                {mode === 'register' && 'Ro‘yxatdan o‘tish'}
                {mode === 'forgot' && 'Parolni tiklash'}
              </h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                {mode === 'login' && 'Shaxsiy kabinetingizga kirish uchun ma’lumotlaringizni kiriting'}
                {mode === 'register' && 'Yangi hisob yaratib, barcha tarixiy manbalardan foydalaning'}
                {mode === 'forgot' && 'Maxfiy savol orqali hisobingiz parolini yangilang'}
              </p>
            </div>
            {mode !== 'login' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setFoundQuestion(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5C978] hover:text-[#FAD996] px-3 py-2 rounded-lg border border-[#F5C978]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kirishga qaytish
              </button>
            )}
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-500/10 border border-red-400/30 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-3 text-sm text-emerald-200">
              {successMsg}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                  Login yoki elektron pochta
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Masalan: alisher_1441"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978] transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#CBD5E1]">Parol</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs text-[#F5C978] hover:text-[#FAD996] transition-colors cursor-pointer"
                  >
                    Parolni unutdingizmi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white p-1 cursor-pointer"
                    aria-label="Parolni ko‘rsatish"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Tekshirilmoqda...' : 'Tizimga kirish'}
              </button>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-[#94A3B8]">Hisobingiz yo‘qmi?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-[#F5C978] hover:text-[#FAD996] transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Ro‘yxatdan o‘tish
                </button>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                    To‘liq ism-familiya
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masalan: Jasur Karimov"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                    Login (username)
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="jasur_2026"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                    Elektron pochta
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                    Parol (kamida 6 belgi)
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                    Parolni tiklash savoli
                  </label>
                  <select
                    value={securityQuestion}
                    onChange={(e) => setSecurityQuestion(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#031225] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5C978]"
                  >
                    {SECURITY_QUESTIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                    Maxfiy javob
                  </label>
                  <input
                    type="text"
                    required
                    value={securityAnswer}
                    onChange={(e) => setSecurityAnswer(e.target.value)}
                    placeholder="Javobingizni yozing"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Hisob yaratilmoqda...' : 'Ro‘yxatdan o‘tish'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <div className="space-y-4">
              {!foundQuestion ? (
                <form onSubmit={handleForgotLookup} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Login yoki elektron pochta
                    </label>
                    <input
                      type="text"
                      required
                      value={forgotIdentifier}
                      onChange={(e) => setForgotIdentifier(e.target.value)}
                      placeholder="Hisobingiz logini yoki emaili"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Qidirilmoqda...' : 'Hisobni tekshirish'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotReset} className="space-y-4">
                  <div className="rounded-xl bg-[#031225] border border-[#F5C978]/25 p-4">
                    <p className="text-xs text-[#F5C978] font-medium mb-1">Maxfiy savol:</p>
                    <p className="text-sm text-white">{foundQuestion}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Maxfiy savol javobi
                    </label>
                    <input
                      type="text"
                      required
                      value={forgotAnswer}
                      onChange={(e) => setForgotAnswer(e.target.value)}
                      placeholder="Javobni kiriting"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Yangi parol (kamida 6 belgi)
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#031225] border border-white/10 text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#F5C978]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#F5C978] hover:bg-[#FAD996] text-[#031225] font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Saqlanmoqda...' : 'Parolni yangilash'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
