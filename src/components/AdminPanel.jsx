import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle, RefreshCw, RotateCcw, ShieldAlert, Swords, Users, X } from 'lucide-react';
import { getPvpRankInfo } from '../data/gameCatalog';
import { t } from '../lib/i18n';
import { fetchAdminDashboardData } from '../lib/supabase';
import useDialogA11y from '../lib/useDialogA11y';

export default function AdminPanel({
  isOpen,
  onClose,
  lang = 'id',
  userRole = 'user',
  auditLogs = [],
  xp,
  clearedTotals,
  onResetProgress,
}) {
  const [activeTab, setActiveTab] = useState(userRole === 'admin' ? 'players' : 'session');
  const [confirmReset, setConfirmReset] = useState(false);
  const [liveData, setLiveData] = useState({ profiles: [], telemetry: [], matches: [] });
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef(null);
  useDialogA11y({ isOpen, onClose, containerRef: dialogRef });

  const loadLive = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setLiveData(res);
    } catch {
      setLiveData({ profiles: [], telemetry: [], matches: [] });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    const tId = setTimeout(() => {
      if (active) loadLive();
    }, 0);
    return () => {
      active = false;
      clearTimeout(tId);
    };
  }, [isOpen, loadLive]);

  if (!isOpen) return null;

  const isAdmin = userRole === 'admin';
  const logsCombined = [
    ...auditLogs.map((l) => ({
      id: l.id,
      user: l.user,
      type: l.type,
      detail: l.detail,
      severity: l.severity,
      time: l.time,
    })),
    ...liveData.telemetry.map((row) => ({
      id: row.id,
      user: row.username,
      type: row.event_type || (row.passed ? 'VERIFIED_STRIKE' : 'FAILED_ATTEMPT'),
      detail: row.detail || `${row.track_id} Stg ${row.stage_number} (${row.weapon_id})`,
      severity: row.severity || 'OK',
      time: row.created_at ? new Date(row.created_at).toLocaleTimeString() : '',
    })),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080F]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Console"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div ref={dialogRef} className="w-full max-w-4xl arcade-modal overflow-hidden text-[#F8FAFC] flex flex-col max-h-[90vh]">
        <div className="bg-[#090D16] p-4 flex items-center justify-between border-b-[3px] border-[#52627A]">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-[#F43F5E]" />
            <div>
              <h2 className="font-display font-extrabold text-base sm:text-lg uppercase">
                {t(lang, 'admin.title')}
              </h2>
              <p className="font-mono text-[11px] text-[#94A3B8]">{t(lang, 'admin.subtitle')}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadLive}
              className="arcade-btn arcade-btn-dark w-8 h-8 p-0"
              aria-label="Refresh Admin Data"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#22D3EE]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="arcade-btn arcade-btn-dark w-11 h-11 p-0"
              aria-label="Close Admin Console"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Role Notice */}
        {!isAdmin && (
          <div className="px-4 py-2 bg-[#2A2514] border-b-2 border-[#FACC15] font-mono text-xs text-[#FACC15]">
            {t(lang, 'admin.restricted')}
          </div>
        )}

        {/* Tabs */}
        <div className="px-4 py-2.5 bg-[#1E293B] border-b-[3px] border-[#52627A] flex flex-wrap gap-2">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('players')}
                className={`px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'players'
                    ? 'bg-[#22D3EE] text-[#0B0F19] border-[#05080F]'
                    : 'bg-[#090D16] text-[#94A3B8] border-[#52627A]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                {t(lang, 'admin.tabPlayers', { n: liveData.profiles.length })}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('matches')}
                className={`px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'matches'
                    ? 'bg-[#FACC15] text-[#0B0F19] border-[#05080F]'
                    : 'bg-[#090D16] text-[#94A3B8] border-[#52627A]'
                }`}
              >
                <Swords className="w-3.5 h-3.5" />
                {t(lang, 'admin.tabMatches', { n: liveData.matches.length })}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('logs')}
                className={`px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'logs'
                    ? 'bg-[#F43F5E] text-white border-[#05080F]'
                    : 'bg-[#090D16] text-[#94A3B8] border-[#52627A]'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {t(lang, 'admin.tabLogs', { n: logsCombined.length })}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('session')}
            className={`px-3 py-1.5 border-2 font-mono text-xs font-bold uppercase cursor-pointer ${
              activeTab === 'session'
                ? 'bg-[#A3E635] text-[#0B0F19] border-[#05080F]'
                : 'bg-[#090D16] text-[#94A3B8] border-[#52627A]'
            }`}
          >
            {t(lang, 'admin.tabSession')}
          </button>
        </div>

        <div className="p-4 overflow-y-auto arcade-scroll flex-1 bg-[#090D16]">
          {activeTab === 'players' && isAdmin && (
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-[#52627A] text-[#94A3B8] text-[10px] uppercase">
                  <th className="py-2 px-2">Username</th>
                  <th className="py-2 px-2">Role</th>
                  <th className="py-2 px-2 text-right">Campaign XP</th>
                  <th className="py-2 px-2">1v1 Rank</th>
                  <th className="py-2 px-2 text-right">W / L</th>
                </tr>
              </thead>
              <tbody>
                {liveData.profiles.map((p) => {
                  const rank = getPvpRankInfo(p.pvp_score ?? 1000);
                  return (
                    <tr key={p.id} className="border-b border-[#52627A] hover:bg-[#1E293B]">
                      <td className="py-2 px-2 font-bold text-[#F8FAFC]">{p.username}</td>
                      <td className="py-2 px-2 uppercase text-[#22D3EE]">{p.role}</td>
                      <td className="py-2 px-2 text-right text-[#FACC15]">
                        LV.{p.level_score} · {Number(p.total_xp || 0).toLocaleString()} XP
                      </td>
                      <td className="py-2 px-2 flex items-center gap-1.5">
                        <img src={rank.sprite} alt={rank.name} className="w-5 h-5 pixelated" />
                        <span style={{ color: rank.color }}>{rank.name} ({p.pvp_score})</span>
                      </td>
                      <td className="py-2 px-2 text-right">
                        {p.pvp_wins}W / {p.pvp_losses}L
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'matches' && isAdmin && (
            <div className="space-y-2">
              {liveData.matches.length === 0 ? (
                <p className="font-mono text-xs text-[#94A3B8] p-4 text-center">{t(lang, 'ranks.emptyBy1')}</p>
              ) : (
                liveData.matches.map((m) => (
                  <div key={m.id} className="p-3 bg-[#141B2D] border-2 border-[#52627A] flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <div>
                      <span className="font-pixel text-[9px] text-[#FACC15] mr-2">{m.room_code}</span>
                      <span className="text-[#F8FAFC] font-bold">
                        {m.player1_username} vs {m.player2_username || 'Waiting...'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[#22D3EE] uppercase">{m.track_id}</span>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          m.status === 'completed'
                            ? 'bg-[#A3E635] text-[#0B0F19]'
                            : m.status === 'active'
                              ? 'bg-[#F43F5E] text-white'
                              : 'bg-[#1E293B] text-[#FACC15]'
                        }`}
                      >
                        {m.status}
                        {m.winner_username ? ` · WIN: ${m.winner_username}` : ''}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'logs' && isAdmin && (
            logsCombined.length === 0 ? (
              <div className="p-6 text-center font-mono text-xs text-[#94A3B8] border-2 border-[#52627A]">
                {t(lang, 'admin.noLogs')}
              </div>
            ) : (
              <div className="space-y-2">
                {logsCombined.map((log, i) => (
                  <div
                    key={`${log.id}-${i}`}
                    className={`p-3 border-2 font-mono text-xs ${
                      log.severity === 'CRITICAL'
                        ? 'bg-[#2D141C] border-[#F43F5E]'
                        : log.severity === 'HIGH'
                          ? 'bg-[#2A2514] border-[#FACC15]'
                          : 'bg-[#141B2D] border-[#52627A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#F8FAFC]">{log.user}</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-[#090D16] border border-[#52627A] text-[#FACC15]">
                        {log.type}
                      </span>
                    </div>
                    <p className="text-[#CBD5E1] mt-1">{log.detail}</p>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'session' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 font-mono text-center">
                <div className="p-3 bg-[#1E293B] border-2 border-[#52627A]">
                  <div className="text-2xl font-bold text-[#22D3EE]">45</div>
                  <div className="text-[11px] uppercase font-bold mt-1 text-[#94A3B8]">Total Stages</div>
                </div>
                <div className="p-3 bg-[#1E293B] border-2 border-[#FACC15]">
                  <div className="text-2xl font-bold text-[#FACC15]">{xp.toLocaleString()}</div>
                  <div className="text-[11px] uppercase font-bold mt-1 text-[#94A3B8]">Campaign Score</div>
                </div>
                <div className="p-3 bg-[#1E293B] border-2 border-[#A3E635]">
                  <div className="text-2xl font-bold text-[#A3E635]">{clearedTotals}</div>
                  <div className="text-[11px] uppercase font-bold mt-1 text-[#94A3B8]">Cleared Stages</div>
                </div>
              </div>

              <div className="p-3 border-2 border-[#F43F5E] bg-[#2D141C] flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs text-[#F8FAFC]">
                  {t(lang, 'admin.resetSave')}
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="arcade-btn bg-[#F43F5E] text-white text-xs px-3 py-1.5 gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> {t(lang, 'admin.resetSave')}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                        onClose();
                      }}
                      className="arcade-btn bg-[#F43F5E] text-white text-xs px-3 py-1.5 gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> {t(lang, 'admin.confirmWipe')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="arcade-btn arcade-btn-dark text-xs px-3 py-1.5"
                    >
                      {t(lang, 'admin.cancel')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
