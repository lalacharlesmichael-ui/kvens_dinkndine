'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { MatchResult, RankingCategory } from '../../lib/types';
import { AppImage } from '../common/AppImage';
import { Award, Trophy, TrendingUp, ShieldCheck } from 'lucide-react';

const RANK_CATEGORIES: RankingCategory[] = ['Overall', 'Singles', 'Doubles', 'Weekly', 'Monthly', 'Tournament'];

export const LeaderboardView: React.FC = () => {
  const { playerRankings, matchResults, currentUser, submitMatchResult, addNotification } = usePickle();
  const [category, setCategory] = useState<RankingCategory>('Overall');
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const potw = playerRankings.find((p) => p.isPlayerOfWeek);
  const sorted = [...playerRankings].sort((a, b) => b.rating - a.rating);

  // Match form
  const [matchType, setMatchType] = useState<'Competitive' | 'Casual' | 'Tournament'>('Competitive');
  const [format, setFormat] = useState<'Singles' | 'Doubles'>('Doubles');
  const [t1p1, setT1p1] = useState(currentUser.fullName);
  const [t1p2, setT1p2] = useState('David Tan');
  const [t2p1, setT2p1] = useState('Gabriel Lim');
  const [t2p2, setT2p2] = useState('Rene Ramos');
  const [t1s1, setT1s1] = useState(11);
  const [t2s1, setT2s1] = useState(8);
  const [t1s2, setT1s2] = useState(11);
  const [t2s2, setT2s2] = useState(6);
  const [winner, setWinner] = useState<1 | 2>(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMatchResult({
      matchType,
      format,
      date: new Date().toISOString().split('T')[0],
      team1: { players: format === 'Doubles' ? [t1p1, t1p2] : [t1p1], playerIds: ['p1', 'p2'], scores: [t1s1, t1s2] },
      team2: { players: format === 'Doubles' ? [t2p1, t2p2] : [t2p1], playerIds: ['p3', 'p4'], scores: [t2s1, t2s2] },
      winnerTeam: winner,
    });
    addNotification('Match Result Submitted', `Match score recorded successfully. DUPR ratings updated.`, 'match');
    setShowSubmitModal(false);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111820] via-[#090e12] to-[#172330] border border-[#84d422]/30 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#84d422]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#84d422]/15 text-[#84d422] text-xs font-black border border-[#84d422]/40">
              <Award className="w-3.5 h-3.5 text-[#facc15]" /> PLAYER RANKINGS & LEADERBOARD
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Community <span className="text-[#84d422]">Rankings</span></h1>
            <p className="text-sm text-slate-300">Overall, Singles, Doubles, Weekly, Monthly, and Tournament standings — plus Player of the Week.</p>
          </div>
          <button onClick={() => setShowSubmitModal(true)} className="py-3.5 px-6 rounded-2xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center gap-2 hover:bg-[#96e62e] transition-all shadow-[0_0_18px_rgba(132,212,34,0.35)] shrink-0">
            <TrendingUp className="w-4 h-4" /> Submit Match Result
          </button>
        </div>

        {/* Category filters */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-wrap gap-2">
          {RANK_CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${category === cat ? 'bg-[#84d422] text-[#080c0f] font-extrabold shadow-md' : 'bg-[#090e12] text-slate-400 border border-slate-800 hover:text-white'}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Player of the Week Showcase */}
      {potw && (
        <div className="bg-gradient-to-r from-[#facc15]/15 via-[#111820] to-transparent rounded-3xl border border-[#facc15]/40 p-6 flex items-center gap-6 shadow-xl">
          <div className="relative">
            <AppImage src={potw.avatarUrl} alt={potw.playerName} className="w-20 h-20 rounded-2xl object-cover ring-4 ring-[#facc15]/60" />
            <span className="absolute -top-2 -right-2 text-2xl">⭐</span>
          </div>
          <div className="flex-1">
            <p className="text-xs font-black text-[#facc15] uppercase tracking-widest mb-1">⭐ Player of the Week</p>
            <h3 className="text-2xl font-black text-white">{potw.playerName}</h3>
            <p className="text-xs text-slate-300 mt-1">{potw.skillLevel} · {potw.clubName} · {potw.wins}W {potw.losses}L · {potw.winRate}% win rate</p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-4xl font-black text-[#facc15]">{potw.rating.toFixed(1)}</p>
            <p className="text-xs text-slate-400 font-semibold">Player Score</p>
          </div>
        </div>
      )}

      {/* Rankings Table */}
      <div className="bg-[#111820] rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xl font-black text-white flex items-center gap-2"><Trophy className="w-5 h-5 text-[#facc15]" /> {category} Standings</h3>
          <span className="text-xs text-slate-400">Updated Live</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Rank</th>
                <th className="py-3.5 px-4">Player</th>
                <th className="py-3.5 px-4 text-center">Skill Level</th>
                <th className="py-3.5 px-4 text-center">Player Score</th>
                <th className="py-3.5 px-4 text-center">W</th>
                <th className="py-3.5 px-4 text-center">L</th>
                <th className="py-3.5 px-4 text-center">Played</th>
                <th className="py-3.5 px-4 text-center">Win Rate</th>
                <th className="py-3.5 px-4">Club</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {sorted.map((player, idx) => {
                const rank = idx + 1;
                const isMe = player.playerId === currentUser.id;
                const medalColors = ['text-amber-400', 'text-slate-300', 'text-amber-700'];
                return (
                  <tr key={player.playerId} className={`hover:bg-[#172330] transition-colors ${isMe ? 'bg-[#84d422]/10 border-l-4 border-l-[#84d422]' : ''}`}>
                    <td className="py-4 px-4">
                      <span className={`text-base font-black ${rank <= 3 ? medalColors[rank - 1] : 'text-slate-500'}`}>
                        {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : `#${rank}`}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <AppImage src={player.avatarUrl} alt={player.playerName} className="w-9 h-9 rounded-xl object-cover ring-2 ring-slate-700" />
                        <div>
                          <p className="font-bold text-white">{player.playerName}</p>
                          {isMe && <span className="text-[10px] text-[#84d422] font-extrabold">You</span>}
                          {player.isPlayerOfWeek && <span className="text-[10px] text-[#facc15] font-black ml-1">⭐ POTW</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-[#84d422]">{player.skillLevel}</td>
                    <td className="py-4 px-4 text-center font-black text-white">{player.rating.toFixed(1)}</td>
                    <td className="py-4 px-4 text-center font-bold text-emerald-400">{player.wins}</td>
                    <td className="py-4 px-4 text-center font-bold text-rose-400">{player.losses}</td>
                    <td className="py-4 px-4 text-center text-slate-300 font-bold">{player.matchesPlayed}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-extrabold border border-emerald-500/20">{player.winRate}%</span>
                    </td>
                    <td className="py-4 px-4 text-slate-400 font-medium">{player.clubName || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Match History */}
      <div className="bg-[#111820] rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
        <h3 className="text-xl font-black text-white">Recent Verified Match Results</h3>
        {matchResults.length === 0 && <p className="text-xs text-slate-400">No match results yet. Submit one above!</p>}
        <div className="space-y-3">
          {matchResults.map((m) => (
            <div key={m.id} className="p-4 bg-[#090e12] rounded-2xl border border-slate-800 flex items-center justify-between text-xs flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold text-[10px]">{m.matchType} {m.format}</span>
                  <span className="text-slate-400">{m.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-bold ${m.winnerTeam === 1 ? 'text-[#84d422]' : 'text-slate-300'}`}>{m.team1.players.join(' & ')}</span>
                  <span className="text-slate-500 font-mono">vs</span>
                  <span className={`font-bold ${m.winnerTeam === 2 ? 'text-[#84d422]' : 'text-slate-300'}`}>{m.team2.players.join(' & ')}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-black text-sm text-[#84d422]">{m.team1.scores.join('-')} vs {m.team2.scores.join('-')}</div>
                <span className="text-[10px] text-emerald-400 flex items-center justify-end gap-1"><ShieldCheck className="w-3 h-3" /> Verified</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090e12]/80 backdrop-blur-md">
          <div className="bg-[#111820] border border-[#84d422]/40 rounded-3xl max-w-md w-full p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Submit Match Result</h3>
              <button onClick={() => setShowSubmitModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-300 font-semibold mb-1">Format</label>
                  <select value={format} onChange={(e) => setFormat(e.target.value as MatchResult['format'])} className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white">
                    <option value="Doubles">Doubles</option><option value="Singles">Singles</option>
                  </select>
                </div>
                <div><label className="block text-slate-300 font-semibold mb-1">Match Type</label>
                  <select value={matchType} onChange={(e) => setMatchType(e.target.value as MatchResult['matchType'])} className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                    <option value="Competitive">Competitive</option><option value="Casual">Casual</option><option value="Tournament">Tournament</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2 p-3 bg-[#090e12] rounded-xl border border-slate-800">
                  <p className="font-bold text-[#84d422]">Team 1</p>
                  <input value={t1p1} onChange={(e) => setT1p1(e.target.value)} placeholder="Player 1" className="w-full bg-[#111820] border border-slate-700 rounded-lg p-2 text-white" />
                  {format === 'Doubles' && <input value={t1p2} onChange={(e) => setT1p2(e.target.value)} placeholder="Player 2" className="w-full bg-[#111820] border border-slate-700 rounded-lg p-2 text-white" />}
                </div>
                <div className="space-y-2 p-3 bg-[#090e12] rounded-xl border border-slate-800">
                  <p className="font-bold text-[#facc15]">Team 2</p>
                  <input value={t2p1} onChange={(e) => setT2p1(e.target.value)} placeholder="Opponent 1" className="w-full bg-[#111820] border border-slate-700 rounded-lg p-2 text-white" />
                  {format === 'Doubles' && <input value={t2p2} onChange={(e) => setT2p2(e.target.value)} placeholder="Opponent 2" className="w-full bg-[#111820] border border-slate-700 rounded-lg p-2 text-white" />}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-300 font-semibold mb-1">Set 1 Scores (T1 / T2)</label>
                  <div className="flex gap-2"><input type="number" value={t1s1} onChange={(e) => setT1s1(+e.target.value)} className="w-full bg-[#090e12] border border-slate-700 rounded-xl p-2 text-center text-white font-black" /><input type="number" value={t2s1} onChange={(e) => setT2s1(+e.target.value)} className="w-full bg-[#090e12] border border-slate-700 rounded-xl p-2 text-center text-white font-black" /></div>
                </div>
                <div><label className="block text-slate-300 font-semibold mb-1">Set 2 Scores</label>
                  <div className="flex gap-2"><input type="number" value={t1s2} onChange={(e) => setT1s2(+e.target.value)} className="w-full bg-[#090e12] border border-slate-700 rounded-xl p-2 text-center text-white font-black" /><input type="number" value={t2s2} onChange={(e) => setT2s2(+e.target.value)} className="w-full bg-[#090e12] border border-slate-700 rounded-xl p-2 text-center text-white font-black" /></div>
                </div>
              </div>
              <div><label className="block text-slate-300 font-semibold mb-1">Winner</label>
                <select value={winner} onChange={(e) => setWinner(+e.target.value as 1 | 2)} className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                  <option value={1}>Team 1 Won</option><option value={2}>Team 2 Won</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setShowSubmitModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold">Save Result</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
