import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, Shield, Terminal, UserPlus } from 'lucide-react';
import { loginPlayerAccount, registerPlayerAccount } from '../lib/supabase';

// The RPCs answer in Indonesian; keep the English UI English.
const EN_ERRORS = {
  'Username sudah terdaftar': 'That username is already taken.',
  'Email sudah terdaftar': 'That email is already registered.',
  'Akun tidak ditemukan': 'Account not found.',
  'Password tidak valid': 'Wrong password.',
};

export default function AuthGate({ lang = 'id', onToggleLanguage, onAuthenticated }) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    // Usernames are matched with PostgREST filters, so only plain characters are allowed.
    if (mode === 'register' && !/^[A-Za-z0-9_.-]{3,20}$/.test(regUsername.trim())) {
      setErrorMsg(
        isEn
          ? 'Username must be 3-20 characters: letters, numbers, dot, dash, underscore.'
          : 'Username 3-20 karakter: huruf, angka, titik, strip, garis bawah.'
      );
      return;
    }
    if (password.length < 4) {
      setErrorMsg(isEn ? 'Password needs at least 4 characters.' : 'Password minimal 4 karakter.');
      return;
    }
    setLoading(true);
    try {
      const profile =
        mode === 'login'
          ? await loginPlayerAccount({ identifier, password })
          : await registerPlayerAccount({
              username: regUsername,
              email: regEmail,
              password,
              preferredLang: lang,
            });
      if (profile) onAuthenticated(profile);
    } catch (err) {
      const msg = err?.message || (isEn ? 'Authentication failed.' : 'Autentikasi gagal.');
      setErrorMsg(isEn ? EN_ERRORS[msg] || msg : msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-[#090D16] border-2 border-[#334155] focus:border-[#22D3EE] px-3 py-2.5 font-mono text-xs text-[#F8FAFC] outline-none';

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F8FAFC] flex flex-col">
      <header className="h-12 border-b-[3px] border-[#334155] bg-[#141B2D] flex items-center justify-between px-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 bg-[#090D16] border-2 border-[#A3E635] flex items-center justify-center">
            <Terminal className="w-4 h-4 text-[#A3E635]" />
          </span>
          <span className="font-pixel text-[10px] text-[#A3E635] tracking-wider">PIXELCODER</span>
        </div>
        <button
          type="button"
          onClick={() => onToggleLanguage && onToggleLanguage(isEn ? 'id' : 'en')}
          className="px-2 py-1 bg-[#090D16] border-2 border-[#334155] font-mono text-[10px] font-bold text-[#22D3EE] uppercase cursor-pointer"
        >
          {lang.toUpperCase()}
        </button>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl grid lg:grid-cols-2 border-[3px] border-[#334155] shadow-[4px_4px_0_#05080F]">
          <div className="hidden lg:flex flex-col justify-between bg-[#141B2D] p-8 border-r-[3px] border-[#334155]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A3E635]">
                {isEn ? '2D CODING RPG' : 'RPG KODING 2D'}
              </p>
              <h1 className="font-mono font-extrabold text-4xl mt-3 leading-none">
                PIXEL<span className="text-[#A3E635]">CODER</span>
              </h1>
              <p className="text-sm text-[#94A3B8] mt-4 leading-relaxed">
                {isEn
                  ? 'Your progress, heroes and rank live on your account. Sign in to enter the world.'
                  : 'Progres, pahlawan, dan peringkatmu tersimpan di akun. Masuk untuk mulai bermain.'}
              </p>
            </div>
            <ul className="mt-8 space-y-2 font-mono text-[11px] text-[#94A3B8]">
              <li>· 3 {isEn ? 'tracks' : 'jalur'} · 45 stages</li>
              <li>· 8 {isEn ? 'hero classes' : 'kelas pahlawan'}</li>
              <li>· 1v1 By1 arena</li>
            </ul>
          </div>

          <div className="bg-[#141B2D] p-6 sm:p-8">
            <div className="grid grid-cols-2 bg-[#090D16] border-2 border-[#334155] p-1 gap-1">
              {[
                { id: 'login', label: isEn ? 'SIGN IN' : 'MASUK', icon: LogIn },
                { id: 'register', label: isEn ? 'REGISTER' : 'DAFTAR', icon: UserPlus },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setErrorMsg('');
                    }}
                    className={`py-2 font-pixel text-[9px] flex items-center justify-center gap-1.5 cursor-pointer ${
                      active ? 'bg-[#A3E635] text-[#0B0F19]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div className="mt-3 bg-[#2D141C] border-2 border-[#F43F5E] p-2.5 font-mono text-[11px] text-[#F8FAFC]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={submit} className="mt-4 space-y-3">
              {mode === 'login' ? (
                <label className="block">
                  <span className="block font-mono text-[11px] text-[#94A3B8] mb-1">
                    {isEn ? 'Username or email' : 'Username atau email'}
                  </span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="username"
                    className={inputClass}
                  />
                </label>
              ) : (
                <>
                  <label className="block">
                    <span className="block font-mono text-[11px] text-[#94A3B8] mb-1">
                      {isEn ? 'Username' : 'Username'}
                    </span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={32}
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      autoComplete="username"
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="block font-mono text-[11px] text-[#94A3B8] mb-1">Email</span>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      autoComplete="email"
                      className={inputClass}
                    />
                  </label>
                </>
              )}

              <label className="block">
                <span className="block font-mono text-[11px] text-[#94A3B8] mb-1">
                  {isEn ? 'Password' : 'Kata sandi'}
                </span>
                <span className="relative block">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className={inputClass + ' pr-10'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </span>
              </label>

              <button type="submit" disabled={loading} className="arcade-btn arcade-btn-lime w-full py-2.5 font-pixel text-[10px] gap-2">
                <Shield className="w-4 h-4" />
                {loading
                  ? isEn
                    ? 'PLEASE WAIT…'
                    : 'MOHON TUNGGU…'
                  : mode === 'login'
                    ? isEn
                      ? 'ENTER WORLD'
                      : 'MASUK KE DUNIA'
                    : isEn
                      ? 'CREATE ACCOUNT'
                      : 'BUAT AKUN'}
              </button>
            </form>

            <p className="mt-4 font-mono text-[10px] text-[#64748B] leading-relaxed">
              {isEn
                ? 'An account is required — there is no guest mode.'
                : 'Akun wajib — tidak ada mode tamu.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
