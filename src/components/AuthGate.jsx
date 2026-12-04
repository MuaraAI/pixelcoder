import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LogIn, Shield, Terminal, UserPlus } from 'lucide-react';
import { loginPlayerAccount, registerPlayerAccount } from '../lib/supabase';

// The RPCs answer in Indonesian; keep the English UI English.
const EN_ERRORS = {
  'Username sudah terdaftar': 'That username is already taken.',
  'Email sudah terdaftar': 'That email is already registered.',
  'Akun tidak ditemukan': 'Account not found.',
  'Password tidak valid': 'Wrong password.',
};

export default function AuthGate({ lang = 'id', onToggleLanguage, onAuthenticated, initialMode = 'login', onBack, onPlayGuest }) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    // Registration gets the stricter floor; older accounts may still sign in with 4.
    const minPassword = mode === 'register' ? 8 : 4;
    if (password.length < minPassword) {
      setErrorMsg(
        isEn
          ? `Password needs at least ${minPassword} characters.`
          : `Password minimal ${minPassword} karakter.`
      );
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg(isEn ? 'Passwords do not match.' : 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (mode === 'register' && !regEmail.includes('@')) {
      setErrorMsg(isEn ? 'Enter a valid email address.' : 'Masukkan alamat email yang valid.');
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
      // One generic answer for unknown user and wrong password: the login form
      // should not tell a stranger which usernames exist.
      const isCredentialMiss =
        msg === 'Akun tidak ditemukan' || msg === 'Password tidak valid' || msg === 'Email tidak ditemukan';
      if (mode === 'login' && isCredentialMiss) {
        setErrorMsg(isEn ? 'Wrong username/email or password.' : 'Username/email atau kata sandi salah.');
      } else {
        setErrorMsg(isEn ? EN_ERRORS[msg] || msg : msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-[#0B0F19] border-2 border-[#52627A] focus:border-[#22D3EE] px-3 py-2.5 font-mono text-[16px] sm:text-xs text-[#F8FAFC] outline-none placeholder:text-[#94A3B8] transition-colors';

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F8FAFC] flex flex-col">
      <header className="h-16 border-b-2 border-[#243044] bg-[#0F1524]">
        <div className="max-w-6xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-11 h-11 bg-[#0B0F19] border-2 border-[#243044] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B] cursor-pointer flex items-center justify-center"
                aria-label={isEn ? 'Back to homepage' : 'Kembali ke beranda'}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <span className="flex items-center gap-2.5">
              <span className="w-8 h-8 bg-[#090D16] border-2 border-[#A3E635] flex items-center justify-center">
                <Terminal className="w-4 h-4 text-[#A3E635]" />
              </span>
              <span className="font-pixel text-[10px] text-[#F8FAFC] tracking-wider">
                PIXEL<span className="text-[#A3E635]">CODER</span>
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onToggleLanguage && onToggleLanguage(isEn ? 'id' : 'en')}
            className="h-11 min-w-11 px-2 bg-[#090D16] border-2 border-[#243044] font-mono text-[10px] font-bold text-[#94A3B8] uppercase cursor-pointer hover:text-[#22D3EE] hover:border-[#64748B]"
            aria-label={isEn ? 'Ganti ke Indonesia' : 'Switch to English'}
          >
            {lang.toUpperCase()}
          </button>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-4xl grid lg:grid-cols-[1.05fr_1fr] border-2 border-[#243044] bg-[#0F1524] shadow-[8px_8px_0_#05080F]">
          {/* Left: the product itself, not a pitch. */}
          <div className="hidden lg:flex relative flex-col justify-end overflow-hidden border-r-2 border-[#243044]">
            <img
              src="/assets/screens/game-overworld.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-center pixelated"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080C14] via-[#080C1499] to-transparent" />
            <div className="relative p-8">
              <p className="kicker text-[#A3E635]">{isEn ? '2D CODING RPG' : 'RPG KODING 2D'}</p>
              <h1 className="display text-4xl mt-3">
                {isEn ? (
                  <>
                    Code is your
                    <br />
                    weapon.
                  </>
                ) : (
                  <>
                    Kode jadi
                    <br />
                    senjata.
                  </>
                )}
              </h1>
              <p className="text-sm text-[#94A3B8] mt-3 max-w-xs leading-relaxed">
                {isEn
                  ? 'Progress stays in this browser. Account sync is still being fixed, so do not clear browser data.'
                  : 'Progres tersimpan di browser ini. Sinkron akun masih diperbaiki, jadi jangan hapus data browser.'}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div role="tablist" aria-label={isEn ? 'Sign in or register' : 'Masuk atau daftar'} className="grid grid-cols-2 bg-[#0B0F19] border-2 border-[#243044] p-1 gap-1">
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
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMode(tab.id);
                      setErrorMsg('');
                    }}
                    className={`min-h-11 py-2 font-pixel text-[9px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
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
              <div
                role="alert"
                className="mt-3 bg-[#2D141C] border-2 border-[#F43F5E] p-2.5 font-mono text-[11px] text-[#F8FAFC]"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={submit} noValidate className="mt-5 space-y-3.5">
              {mode === 'login' ? (
                <label className="block">
                  <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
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
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                      {isEn ? 'Username' : 'Username'}
                    </span>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={20}
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      autoComplete="username"
                      className={inputClass}
                    />
                    <span className="block font-mono text-[10px] text-[#94A3B8] mt-1">
                      {isEn ? '3-20 characters, no spaces.' : '3-20 karakter, tanpa spasi.'}
                    </span>
                  </label>
                  <label className="block">
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                      Email
                    </span>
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
                <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  {isEn ? 'Password' : 'Kata sandi'}
                </span>
                <span className="relative block">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 8 : 4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className={inputClass + ' pr-12'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label={showPass ? (isEn ? 'Hide password' : 'Sembunyikan kata sandi') : isEn ? 'Show password' : 'Tampilkan kata sandi'}
                    aria-pressed={showPass}
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </span>
                <span className="block font-mono text-[10px] text-[#94A3B8] mt-1">
                  {mode === 'register'
                    ? isEn
                      ? 'At least 8 characters.'
                      : 'Minimal 8 karakter.'
                    : isEn
                      ? 'Forgot it? Ask the admin to reset it for now.'
                      : 'Lupa? Untuk sementara minta admin mengatur ulang.'}
                </span>
              </label>

              {mode === 'register' && (
                <label className="block">
                  <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    {isEn ? 'Confirm password' : 'Ulangi kata sandi'}
                  </span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </label>
              )}

              {mode === 'register' && (
                <p className="font-mono text-[10px] text-[#94A3B8] leading-relaxed">
                  {isEn
                    ? 'We only use your email to sign you in. There is no newsletter and no email verification yet.'
                    : 'Email hanya dipakai untuk masuk. Belum ada newsletter maupun verifikasi email.'}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="arcade-btn arcade-btn-lime w-full py-3 font-pixel text-[10px] gap-2"
              >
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

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center min-h-11 font-mono text-[10px] text-[#94A3B8] hover:text-[#F8FAFC] underline underline-offset-4 cursor-pointer"
              >
                {isEn ? 'Back to homepage' : 'Kembali ke beranda'}
              </button>
              {onPlayGuest && (
                <button
                  type="button"
                  onClick={onPlayGuest}
                  className="h-11 sm:h-9 px-2.5 border-2 border-[#52627A] font-mono text-[10px] font-bold uppercase text-[#CBD5E1] hover:border-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                >
                  {isEn ? 'Try as guest' : 'Coba tanpa akun'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
