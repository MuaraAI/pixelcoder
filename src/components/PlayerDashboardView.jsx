import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Play,
  Save,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { HERO_CLASSES, getHeroStats, getLevelFromXp } from '../data/gameCatalog';
import { getDarkFantasyRank, updatePlayerCredentials } from '../lib/supabase';
import { soundEngine } from '../lib/soundEngine';

const EN_ERRORS = {
  'Password saat ini tidak valid': 'Current password is incorrect.',
  'Akun tidak ditemukan': 'Account not found.',
  'Username sudah terdaftar': 'Username already taken.',
  'Password minimal 4 karakter': 'Password must be at least 4 characters.',
  'Username 3-20 karakter: huruf, angka, titik, garis bawah, strip':
    'Username must be 3-20 characters: letters, numbers, dot, underscore, dash.',
  'Sesi tidak valid. Silakan login ulang.': 'Invalid session. Please log in again.',
};

const TRACK_META = [
  { id: 'python', label: 'Python', color: '#38BDF8', total: 15 },
  { id: 'cpp', label: 'C++', color: '#A3E635', total: 15 },
  { id: 'javascript', label: 'JavaScript', color: '#FACC15', total: 15 },
];

function StatCard({ icon: Icon, label, value, hint, color }) {
  return (
    <div className="bg-[#0F1524] border-2 border-[#243044] p-4 flex flex-col gap-2 transition-colors hover:border-[#3b4a63]">
      <div className="flex items-center justify-between gap-2">
        <span className="kicker" style={{ color }}>{label}</span>
        <Icon className="w-4 h-4 opacity-60" style={{ color }} />
      </div>
      <div className="display text-2xl text-[#F8FAFC] tabular-nums leading-none">{value}</div>
      {hint && <div className="text-[11px] text-[#94A3B8] font-sans leading-tight">{hint}</div>}
    </div>
  );
}

export default function PlayerDashboardView({
  lang = 'id',
  state,
  onSelectHero,
  onUnlockHeroWithGold,
  onStartAdventure,
  onOpenPvp,
  onOpenLeaderboard,
  onLogout,
  onProfileUpdated,
  isGuest = false,
  onOpenAuth,
}) {
  const isEn = lang === 'en';
  const xp = state?.xp || 0;
  const gold = state?.gold || 0;
  const pvpScore = state?.pvpScore || 1000;
  const username = state?.username || 'PixelKnight';
  const unlockedHeroes = state?.unlockedHeroes || ['hero_coder', 'hero_mage'];
  const selectedHeroId = state?.selectedHero || 'hero_coder';
  const equippedWeaponId = state?.equippedWeapon || 'weapon_wood_sword';
  const equippedArmorId = state?.equippedArmor || 'armor_leather_tunic';

  const heroStats = getHeroStats(selectedHeroId, equippedWeaponId, equippedArmorId, xp);
  const playerLevel = getLevelFromXp(xp);
  const rankInfo = getDarkFantasyRank(pvpScore);

  const [purchaseMsg, setPurchaseMsg] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const clearedByTrack = {
    python: state?.clearedStages?.python?.length || 0,
    cpp: state?.clearedStages?.cpp?.length || 0,
    javascript: state?.clearedStages?.javascript?.length || 0,
  };
  const totalCleared = clearedByTrack.python + clearedByTrack.cpp + clearedByTrack.javascript;

  const handleBuyHero = (hero) => {
    const cost = hero.unlockCost || 250;
    if (gold < cost) {
      soundEngine.playError(state?.soundMuted);
      setPurchaseMsg(
        isEn
          ? `Not enough Gold. You need ${cost} G (balance: ${gold} G).`
          : `Emas tidak cukup. Butuh ${cost} G (saldo: ${gold} G).`
      );
      setTimeout(() => setPurchaseMsg(''), 4000);
      return;
    }

    soundEngine.playVictory(state?.soundMuted);
    onUnlockHeroWithGold(hero.id, cost);
    setPurchaseMsg(
      isEn ? `${hero.name} recruited and equipped.` : `${hero.name} direkrut dan dipasang.`
    );
    setTimeout(() => setPurchaseMsg(''), 4000);
  };

  const resetEditForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setNewUsername(username);
    setFeedback(null);
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    const trimmedUser = newUsername.trim();
    const usernameChanged = trimmedUser !== '' && trimmedUser !== username;
    const passwordChanged = newPassword !== '';

    if (!currentPassword) {
      setFeedback({ type: 'err', text: isEn ? 'Enter your current password.' : 'Masukkan password saat ini.' });
      return;
    }
    if (!usernameChanged && !passwordChanged) {
      setFeedback({ type: 'err', text: isEn ? 'Nothing to change.' : 'Tidak ada yang diubah.' });
      return;
    }
    if (usernameChanged && !/^[A-Za-z0-9_.-]{3,20}$/.test(trimmedUser)) {
      setFeedback({
        type: 'err',
        text: isEn ? 'Username must be 3-20 characters: letters, numbers, . _ -' : 'Username 3-20 karakter: huruf, angka, titik, garis bawah, strip.',
      });
      return;
    }
    if (passwordChanged && newPassword.length < 4) {
      setFeedback({ type: 'err', text: isEn ? 'Password must be at least 4 characters.' : 'Password minimal 4 karakter.' });
      return;
    }
    if (passwordChanged && newPassword !== confirmPassword) {
      setFeedback({ type: 'err', text: isEn ? 'Password confirmation does not match.' : 'Konfirmasi password tidak sama.' });
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      const data = await updatePlayerCredentials({
        userId: state?.userId,
        currentPassword,
        newUsername: usernameChanged ? trimmedUser : '',
        newPassword: passwordChanged ? newPassword : '',
      });
      onProfileUpdated?.(data);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      if (data?.username) setNewUsername(data.username);
      setFeedback({ type: 'ok', text: isEn ? 'Profile updated.' : 'Profil berhasil diperbarui.' });
      soundEngine.playVictory(state?.soundMuted);
    } catch (err) {
      const message = err?.message || '';
      setFeedback({ type: 'err', text: (isEn && EN_ERRORS[message]) || message || 'Error' });
      soundEngine.playError(state?.soundMuted);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section
      aria-label={isEn ? 'Player profile' : 'Profil pemain'}
      className="w-full max-w-5xl mx-auto flex flex-col gap-4 pb-16 page-enter text-[#F8FAFC]"
    >
      {/* IDENTITY */}
      <div className="bg-[#0F1524] border-2 border-[#243044] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-20 h-20 bg-gradient-to-b from-[#1a2438] to-[#0B0F19] border-2 border-[#a3e635]/40 flex items-center justify-center shrink-0">
            <img
              src={heroStats.hero.frames?.idle?.[0]}
              alt={heroStats.hero.name}
              width="48"
              height="48"
              className="w-14 h-14 object-contain pixelated"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="display text-2xl sm:text-3xl truncate">{username}</h1>
              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-[#14532D] text-[#86EFAC] border border-[#22C55E] uppercase">
                {isGuest ? (isEn ? 'Guest' : 'Tamu') : 'Online'}
              </span>
              {state?.role === 'admin' && (
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-[#7F1D1D] text-[#FCA5A5] border border-[#991B1B] uppercase">
                  Admin
                </span>
              )}
            </div>
            <div className="text-xs text-[#94A3B8] font-sans mt-0.5">
              LV. {playerLevel} · {rankInfo?.name || 'Ash Squire'} · {pvpScore} RP
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onStartAdventure}
            className="px-3 py-2 bg-[#A3E635] hover:bg-[#86EFAC] text-[#090D16] font-mono font-bold text-[11px] uppercase border-2 border-[#1E293B] shadow-[0_2px_0_0_#14532D] cursor-pointer flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {isEn ? 'Continue' : 'Lanjut'}
          </button>
          <button
            type="button"
            onClick={onOpenPvp}
            className="px-3 py-2 bg-[#7F1D1D] hover:bg-[#991B1B] text-[#FCA5A5] font-mono font-bold text-[11px] uppercase border-2 border-[#991B1B] shadow-[0_2px_0_0_#450A0A] cursor-pointer flex items-center gap-1.5"
          >
            <Swords className="w-3.5 h-3.5" />
            {isEn ? 'Arena' : 'Arena'}
          </button>
          {!isGuest && (
            <button
              type="button"
              onClick={() => {
                resetEditForm();
                setIsEditing((v) => !v);
              }}
              aria-expanded={isEditing}
              className="px-3 py-2 bg-[#1E293B] hover:bg-[#334155] text-[#F8FAFC] font-mono font-bold text-[11px] uppercase border-2 border-[#52627A] cursor-pointer flex items-center gap-1.5"
            >
              {isEditing ? <X className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              {isEditing ? (isEn ? 'Cancel' : 'Batal') : isEn ? 'Edit profile' : 'Edit profil'}
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="w-11 h-11 flex items-center justify-center bg-[#1E293B] hover:bg-[#334155] text-[#EF4444] border-2 border-[#52627A] cursor-pointer"
            title={isGuest ? (isEn ? 'Leave guest mode' : 'Keluar mode tamu') : isEn ? 'Log out' : 'Keluar'}
            aria-label={isEn ? 'Log out' : 'Keluar'}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isGuest && (
        <div className="bg-[#141B2D] border-2 border-[#A3E635] p-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-[#94A3B8]">
            {isEn
              ? 'Guest mode. Progress is not saved and arena is locked.'
              : 'Mode tamu. Progres tidak tersimpan dan arena terkunci.'}
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth && onOpenAuth('register')}
            className="px-3 py-1.5 bg-[#A3E635] text-[#0B0F19] font-mono font-bold text-[11px] uppercase border-2 border-[#1E293B] cursor-pointer"
          >
            {isEn ? 'Create account' : 'Buat akun'}
          </button>
        </div>
      )}

      {purchaseMsg && (
        <div className="p-3 bg-[#0B0F19] border-2 border-[#A3E635] text-[#A3E635] text-xs font-mono text-center">
          {purchaseMsg}
        </div>
      )}

      {/* EDIT PROFILE */}
      {isEditing && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-[#141B2D] border-2 border-[#22D3EE] p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2 border-b border-[#1E293B] pb-2">
            <KeyRound className="w-4 h-4 text-[#22D3EE]" />
            <h2 className="font-mono font-bold text-sm uppercase">
              {isEn ? 'Change name & password' : 'Ganti nama & password'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
                {isEn ? 'New username' : 'Username baru'}
              </span>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                autoComplete="username"
                maxLength={20}
                className="bg-[#0B0F19] border-2 border-[#52627A] px-2 py-1.5 font-mono text-xs focus:border-[#22D3EE] outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
                {isEn ? 'Current password' : 'Password saat ini'}
              </span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="bg-[#0B0F19] border-2 border-[#52627A] px-2 py-1.5 font-mono text-xs focus:border-[#22D3EE] outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
                {isEn ? 'New password (optional)' : 'Password baru (opsional)'}
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                minLength={4}
                className="bg-[#0B0F19] border-2 border-[#52627A] px-2 py-1.5 font-mono text-xs focus:border-[#22D3EE] outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
                {isEn ? 'Repeat new password' : 'Ulangi password baru'}
              </span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                className="bg-[#0B0F19] border-2 border-[#52627A] px-2 py-1.5 font-mono text-xs focus:border-[#22D3EE] outline-none"
              />
            </label>
          </div>

          {feedback && (
            <p
              role="status"
              className={`font-mono text-[11px] ${feedback.type === 'ok' ? 'text-[#A3E635]' : 'text-[#F87171]'}`}
            >
              {feedback.text}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono text-[10px] text-[#94A3B8]">
              {isEn
                ? 'Changing your name also updates your arena match history.'
                : 'Ganti nama otomatis memperbarui riwayat match arena.'}
            </span>
            <button
              type="submit"
              disabled={isSaving}
              className="px-3 py-2 bg-[#22D3EE] hover:bg-[#67E8F9] disabled:opacity-50 text-[#0B0F19] font-mono font-bold text-[11px] uppercase border-2 border-[#0E7490] cursor-pointer flex items-center gap-1.5"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              {isSaving ? (isEn ? 'Saving...' : 'Menyimpan...') : isEn ? 'Save changes' : 'Simpan perubahan'}
            </button>
          </div>
        </form>
      )}

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={Sparkles}
          label={isEn ? 'Coding level' : 'Level koding'}
          value={`LV. ${playerLevel}`}
          hint={`${xp} XP`}
          color="#A3E635"
        />
        <StatCard
          icon={Coins}
          label={isEn ? 'Gold' : 'Emas'}
          value={gold}
          hint={isEn ? '+50 per new clear' : '+50 tiap stage baru'}
          color="#FACC15"
        />
        <StatCard
          icon={Trophy}
          label={isEn ? 'Arena rank' : 'Rank arena'}
          value={rankInfo?.name || 'Ash Squire'}
          hint={`${pvpScore} RP · ${state?.pvpWins || 0}W / ${state?.pvpLosses || 0}L`}
          color="#F87171"
        />
        <StatCard
          icon={CheckCircle2}
          label={isEn ? 'Stages cleared' : 'Stage selesai'}
          value={`${totalCleared} / 45`}
          hint={`PY ${clearedByTrack.python} · C++ ${clearedByTrack.cpp} · JS ${clearedByTrack.javascript}`}
          color="#38BDF8"
        />
      </div>

      {/* LOADOUT + TRACK PROGRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-[#141B2D] border-2 border-[#1E293B] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
            <h2 className="font-sans font-bold text-[13px] tracking-tight flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#A3E635]" />
              {isEn ? 'Combat loadout' : 'Perlengkapan tempur'}
            </h2>
            <span className="font-mono text-[10px] text-[#94A3B8] truncate">
              {heroStats.hero.name}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: isEn ? 'MAX HP' : 'NYAWA MAKS', value: heroStats.maxHp, hint: heroStats.hero.name, color: '#EF4444' },
              { label: isEn ? 'ATTACK' : 'SERANGAN', value: heroStats.atk, hint: heroStats.weapon.name, color: '#F59E0B' },
              { label: isEn ? 'DEFENSE' : 'PERTAHANAN', value: heroStats.def, hint: heroStats.armor.name, color: '#38BDF8' },
              { label: isEn ? 'CRIT' : 'KRITIS', value: `${Math.round(heroStats.critChance * 100)}%`, color: '#A855F7' },
            ].map((item) => (
              <div key={item.label} className="bg-[#0B0F19] border border-[#1E293B] p-2.5">
                <div className="font-mono text-[9px] uppercase" style={{ color: item.color }}>
                  {item.label}
                </div>
                <div className="font-mono text-base font-bold">{item.value}</div>
                <div className="font-sans text-[9px] text-[#94A3B8] truncate">{item.hint}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="mt-auto px-3 py-2 bg-[#0B0F19] hover:bg-[#1E293B] border-2 border-[#52627A] font-mono font-bold text-[11px] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-[#FACC15]" />
            {isEn ? 'View leaderboard' : 'Lihat peringkat'}
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-[#141B2D] border-2 border-[#1E293B] p-4 flex flex-col gap-3">
          <h2 className="font-sans font-bold text-[13px] tracking-tight flex items-center gap-2 border-b border-[#1E293B] pb-2">
            <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />
            {isEn ? 'Track progress' : 'Progres jalur'}
          </h2>

          {TRACK_META.map((track) => {
            const done = clearedByTrack[track.id] || 0;
            const pct = Math.round((done / track.total) * 100);
            return (
              <div key={track.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="font-bold uppercase" style={{ color: track.color }}>
                    {track.label}
                  </span>
                  <span className="text-[#94A3B8] tabular-nums">
                    {done}/{track.total}
                  </span>
                </div>
                <div className="h-1.5 bg-[#0B0F19] overflow-hidden">
                  <div
                    className="h-full bar-fill"
                    style={{ width: `${pct}%`, backgroundColor: track.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ROSTER */}
      <div className="bg-[#141B2D] border-2 border-[#1E293B] p-4 flex flex-col gap-3">
        <div className="border-b border-[#1E293B] pb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans font-bold text-[13px] tracking-tight flex items-center gap-2">
            <User className="w-4 h-4 text-[#FACC15]" />
            {isEn ? 'Hero roster' : 'Koleksi hero'}
          </h2>
          <span className="font-mono text-[10px] text-[#FACC15]">{gold} G</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {HERO_CLASSES.map((hero) => {
            const isSelected = hero.id === selectedHeroId;
            const isUnlocked =
              unlockedHeroes.includes(hero.id) ||
              hero.unlockType === 'free' ||
              (hero.unlockType === 'xp' && xp >= (hero.unlockXp || 0));

            return (
              <div key={hero.id} className="card-lift bg-[#0B0F19] border-2 border-[#243044] hover:border-[#3b4a63] p-3 flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={hero.frames?.idle?.[0]}
                    alt={hero.name}
                    loading="lazy"
                    decoding="async"
                    width="40"
                    height="40"
                    className="w-10 h-10 object-contain pixelated bg-[#141B2D] border border-[#52627A]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[11px] font-bold truncate">{hero.name}</div>
                    <div className="font-mono text-[9px] uppercase text-[#38BDF8] truncate">
                      {hero.role_id || hero.role}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="font-mono text-[8px] bg-[#14532D] text-[#86EFAC] px-1 py-0.5 border border-[#22C55E]">
                      ON
                    </span>
                  )}
                </div>

                <p className="font-sans text-[10px] text-[#94A3B8] leading-tight line-clamp-2">
                  {hero.description_id || hero.description}
                </p>

                <div className="mt-auto pt-1.5 border-t border-[#1E293B]">
                  {isSelected ? (
                    <div className="w-full py-1.5 bg-[#14532D] text-[#86EFAC] font-mono font-bold text-[10px] border border-[#22C55E] text-center">
                      {isEn ? 'ACTIVE' : 'AKTIF'}
                    </div>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectHero(hero.id)}
                      className="w-full py-1.5 bg-[#1E293B] hover:bg-[#334155] font-mono font-bold text-[10px] border border-[#475569] cursor-pointer flex items-center justify-center gap-1"
                    >
                      {isEn ? 'Equip' : 'Pakai'}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ) : hero.unlockType === 'gold' ? (
                    <button
                      type="button"
                      onClick={() => handleBuyHero(hero)}
                      className="w-full py-1.5 bg-[#78350F] hover:bg-[#B45309] text-[#FDE68A] font-mono font-bold text-[10px] border border-[#F59E0B] cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Coins className="w-3 h-3" />
                      {hero.unlockCost || 250} G
                    </button>
                  ) : (
                    <div className="w-full py-1.5 bg-[#1E293B]/60 text-[#94A3B8] font-mono text-[10px] text-center border border-[#52627A] flex items-center justify-center gap-1">
                      <Lock className="w-3 h-3" />
                      {hero.unlockXp || 400} XP
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
