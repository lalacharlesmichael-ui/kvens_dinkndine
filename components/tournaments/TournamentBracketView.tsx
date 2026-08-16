'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { Tournament, TournamentMatch, TournamentTeam } from '../../lib/types';
import { AppImage } from '../common/AppImage';
import { Trophy, Plus, CheckCircle2, Sparkles, MapPin, Clock, GitBranch } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'Payment Required': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  Verified: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Rejected: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  Cancelled: 'bg-slate-700/40 text-slate-400 border-slate-700',
};

export const TournamentBracketView: React.FC = () => {
  const {
    tournaments, courts, updateTournamentMatchScore, assignMatchToCourt,
    registerTeamForTournament, updateTeamRegistrationStatus,
    createTournament, addCustomCategory, generateBrackets,
    facilitySettings, currentUser,
  } = usePickle();

  const [selectedId, setSelectedId] = useState<string>(tournaments[0]?.id || '');
  const [subTab, setSubTab] = useState<'bracket' | 'live' | 'courts' | 'teams' | 'rules'>('bracket');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState<TournamentMatch | null>(null);
  const [assigningMatch, setAssigningMatch] = useState<TournamentMatch | null>(null);
  const [courtConflict, setCourtConflict] = useState(false);

  // Create form state
  const [form, setForm] = useState({ name: '', description: '', startDate: '', endDate: '', registrationDeadline: '', venue: 'KVENZ PLACE Pickleball Court', entryFee: 600, prizePool: 25000, prizeInfo: '₱25,000 Total Cash Purse', format: 'Single Elimination' as Tournament['format'] });
  const [selectedCats, setSelectedCats] = useState<string[]>(["Men's Doubles", 'Mixed Doubles']);
  const [customCatInput, setCustomCatInput] = useState('');

  // Registration form
  const [regForm, setRegForm] = useState({ teamName: '', category: "Men's Doubles", format: 'Doubles' as 'Singles' | 'Doubles', playerAName: currentUser.fullName, playerBName: '' });

  // Score edit
  const [s1, setS1] = useState(0);
  const [s2, setS2] = useState(0);

  // Court assignment
  const [assignCourtId, setAssignCourtId] = useState('');
  const [assignTime, setAssignTime] = useState('10:00 AM');

  const t = tournaments.find((x) => x.id === selectedId);
  const round1 = t?.matches.filter((m) => m.round === 1) || [];
  const round2 = t?.matches.filter((m) => m.round === 2) || [];
  const round3 = t?.matches.filter((m) => m.round === 3) || [];

  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMatch || !t) return;
    updateTournamentMatchScore(t.id, editingMatch.id, s1, s2);
    setEditingMatch(null);
  };

  const handleAssignCourt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningMatch || !t) return;
    const court = courts.find((c) => c.id === assignCourtId);
    const ok = assignMatchToCourt(t.id, assigningMatch.id, assignCourtId, court?.name || '', assignTime);
    if (!ok) { setCourtConflict(true); return; }
    setAssigningMatch(null);
    setCourtConflict(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTournament({ ...form, coverImage: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=1200', categories: selectedCats, maxTeams: 8, organizer: currentUser.fullName, rules: ['Standard USAPA rules', 'Best of 3 to 11 points'] });
    setShowCreateModal(false);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!t) return;
    registerTeamForTournament(t.id, {
      tournamentId: t.id,
      teamName: regForm.teamName,
      category: regForm.category,
      format: regForm.format,
      playerA: { id: currentUser.id, name: regForm.playerAName, avatar: currentUser.avatarUrl },
      playerB: regForm.format === 'Doubles' ? { id: 'partner-id', name: regForm.playerBName, avatar: '' } : undefined,
      registrationStatus: 'Pending',
      entryFee: t.entryFee,
    });
    setShowRegisterModal(false);
  };

  const MatchCard = ({ m, highlight }: { m: TournamentMatch; highlight?: boolean }) => (
    <div
      className={`bg-slate-950 rounded-2xl border p-3.5 space-y-2 transition-all ${highlight ? 'border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.15)]' : 'border-slate-800 hover:border-[#ccff00]/40'} cursor-pointer`}
    >
      <div
        onClick={() => { setEditingMatch(m); setS1(m.score1); setS2(m.score2); }}
        className="space-y-2"
      >
        <div className="flex items-center justify-between text-xs">
          <span className={`font-bold ${m.winner === m.player1 ? 'text-[#ccff00]' : 'text-slate-200'}`}>{m.player1}</span>
          <span className="font-mono font-black text-sm w-8 text-center py-0.5 bg-slate-900 rounded border border-slate-800">{m.score1}</span>
        </div>
        <div className="h-px bg-slate-800" />
        <div className="flex items-center justify-between text-xs">
          <span className={`font-bold ${m.winner === m.player2 ? 'text-[#ccff00]' : 'text-slate-200'}`}>{m.player2}</span>
          <span className="font-mono font-black text-sm w-8 text-center py-0.5 bg-slate-900 rounded border border-slate-800">{m.score2}</span>
        </div>
      </div>

      {m.courtName && (
        <div className="pt-1 border-t border-slate-900 text-[10px] text-slate-400 font-medium flex items-center justify-between">
          <span className="text-slate-500">{m.courtName}</span>
          <span>{m.scheduledTime}</span>
        </div>
      )}

      {currentUser.role === 'facility_admin' && (
        <button
          onClick={(e) => { e.stopPropagation(); setAssigningMatch(m); setAssignCourtId(courts[0]?.id || ''); setCourtConflict(false); }}
          className="w-full text-[10px] text-slate-500 hover:text-[#ccff00] font-semibold py-0.5 flex items-center justify-center gap-1 transition-colors"
        >
          <MapPin className="w-3 h-3" /> {m.courtId ? 'Reassign Court' : 'Assign Court'}
        </button>
      )}

      {m.winner && (
        <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
          <CheckCircle2 className="w-3 h-3" /> Winner: {m.winner}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Compact Section Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#111820] via-[#090e12] to-[#172330] border border-[#84d422]/30 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#facc15]/15 text-[#facc15] text-xs font-bold border border-[#facc15]/30">
              <Trophy className="w-3.5 h-3.5" /> TOURNAMENTS & LIVE BRACKETS
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Tournaments & <span className="text-[#84d422]">Brackets</span></h1>
            <p className="text-xs text-slate-300">Register teams, view live brackets, enter match scores, and track standings.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {currentUser.role === 'facility_admin' && (
              <>
                <button onClick={() => setShowCreateModal(true)} className="py-2.5 px-4 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center gap-2 hover:bg-[#96e62e] transition-all shadow-md">
                  <Plus className="w-4 h-4" /> Create Tournament
                </button>
                <button onClick={() => setShowCatModal(true)} className="py-2.5 px-3.5 rounded-xl bg-[#090e12] text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700 hover:bg-slate-800 transition-colors">
                  <Sparkles className="w-4 h-4 text-[#84d422]" /> Add Category
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tournament Tabs */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap gap-2">
          {tournaments.map((tour) => (
            <button key={tour.id} onClick={() => setSelectedId(tour.id)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${selectedId === tour.id ? 'bg-[#84d422] text-[#080c0f] font-extrabold shadow-md' : 'bg-[#090e12] text-slate-300 border border-slate-800 hover:text-white'}`}>
              <Trophy className="w-3.5 h-3.5" /> {tour.name}
            </button>
          ))}
        </div>
      </div>

      {t && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
          {/* Cover */}
          <div className="relative h-56 overflow-hidden">
            <AppImage src={t.coverImage} alt={t.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">{t.status.replace('_', ' ').toUpperCase()}</span>
                <h2 className="text-2xl font-black text-white mt-1">{t.name}</h2>
                <p className="text-xs text-slate-300">Venue: <strong className="text-white">{t.venue}</strong> · Organizer: <strong className="text-[#84d422]">{t.organizer}</strong></p>
              </div>
              <button onClick={() => setShowRegisterModal(true)} className="py-3 px-6 rounded-2xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs hover:bg-[#96e62e] transition-all shadow-lg shrink-0">
                Register Team
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-[#090e12] rounded-2xl border border-slate-800 text-xs">
              <div><span className="text-slate-400">Registration Deadline:</span><p className="font-bold text-[#facc15] mt-0.5">{t.registrationDeadline}</p></div>
              <div><span className="text-slate-400">Entry Fee:</span><p className="font-bold text-white mt-0.5">₱{t.entryFee} / team</p></div>
              <div><span className="text-slate-400">Prize Purse:</span><p className="font-bold text-[#84d422] mt-0.5">₱{t.prizePool.toLocaleString()}</p></div>
              <div><span className="text-slate-400">Teams:</span><p className="font-bold text-slate-200 mt-0.5">{t.registeredTeamsCount} / {t.maxTeams}</p></div>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {t.categories.map((cat, i) => (
                <span key={i} className="px-3 py-1.5 rounded-xl bg-slate-950 text-slate-200 font-bold text-xs border border-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#ccff00]" /> {cat}
                </span>
              ))}
            </div>

            {/* Sub Tabs */}
            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-800">
              {(['bracket', 'live', 'courts', 'teams', 'rules'] as const).map((tab) => (
                <button key={tab} onClick={() => setSubTab(tab)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all capitalize ${subTab === tab ? 'bg-slate-800 text-[#ccff00] border border-[#ccff00]/40' : 'text-slate-400 hover:text-white'}`}>
                  {tab === 'live' ? 'Live Scores' : tab === 'courts' ? 'Court Assignments' : tab}
                </button>
              ))}
            </div>

            {/* BRACKET TAB */}
            {subTab === 'bracket' && (
              <div className="overflow-x-auto pb-4">
                <div className="min-w-[720px] grid grid-cols-3 gap-8 items-center">
                  <div className="space-y-4">
                    <div className="text-center text-xs font-black text-slate-300 uppercase tracking-widest mb-3 border-b border-slate-800 pb-2">Quarterfinals</div>
                    {round1.map((m) => <MatchCard key={m.id} m={m} />)}
                  </div>
                  <div className="space-y-12">
                    <div className="text-center text-xs font-black text-slate-300 uppercase tracking-widest mb-3 border-b border-slate-800 pb-2">Semifinals</div>
                    {round2.map((m) => <MatchCard key={m.id} m={m} />)}
                  </div>
                  <div className="space-y-16">
                    <div className="text-center text-xs font-black text-amber-400 uppercase tracking-widest mb-3 border-b border-slate-800 pb-2">Championship Final</div>
                    {round3.map((m) => <MatchCard key={m.id} m={m} highlight />)}
                  </div>
                </div>

                {currentUser.role === 'facility_admin' && (
                  <button onClick={() => generateBrackets(t.id)} className="mt-4 py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700 transition-colors">
                    <GitBranch className="w-4 h-4 text-[#ccff00]" /> Auto-Generate Brackets
                  </button>
                )}
              </div>
            )}

            {/* LIVE SCORES TAB */}
            {subTab === 'live' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {t.matches.filter((m) => m.status === 'in_progress').length === 0 && t.matches.filter((m) => m.status === 'scheduled').length === 0 ? (
                    <div className="col-span-2 text-center text-slate-500 py-8 text-xs">No live or upcoming matches right now.</div>
                  ) : null}
                  {t.matches.map((m) => (
                    <div key={m.id} className={`p-4 bg-slate-950 rounded-2xl border text-xs space-y-3 ${m.status === 'in_progress' ? 'border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'border-slate-800'}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-400 uppercase tracking-wider">Round {m.round} · Match {m.matchNumber}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${m.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : m.status === 'in_progress' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>{m.status.toUpperCase()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`font-black text-sm ${m.winner === m.player1 ? 'text-[#ccff00]' : 'text-white'}`}>{m.player1}</span>
                        <span className="font-mono font-black text-3xl text-[#ccff00]">{m.score1}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`font-black text-sm ${m.winner === m.player2 ? 'text-[#ccff00]' : 'text-white'}`}>{m.player2}</span>
                        <span className="font-mono font-black text-3xl text-[#ccff00]">{m.score2}</span>
                      </div>
                      {m.courtName && <p className="text-slate-400">{m.courtName} · {m.scheduledTime}</p>}
                      {(currentUser.role === 'facility_admin') && (
                        <button onClick={() => { setEditingMatch(m); setS1(m.score1); setS2(m.score2); }} className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors">
                          Enter / Update Score
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COURT ASSIGNMENTS TAB */}
            {subTab === 'courts' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400">Assign tournament matches to specific courts. The system prevents conflicting court/time assignments.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {courts.filter((c) => c.status === 'active').map((court) => {
                    const assignedMatches = t.matches.filter((m) => m.courtId === court.id);
                    return (
                      <div key={court.id} className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#ccff00]" />
                          <span className="font-black text-white text-sm">{court.name}</span>
                        </div>
                        {assignedMatches.length === 0 ? (
                          <p className="text-xs text-slate-500">No matches assigned yet.</p>
                        ) : (
                          assignedMatches.map((m) => (
                            <div key={m.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs space-y-1">
                              <div className="font-bold text-white">{m.player1} vs {m.player2}</div>
                              <div className="text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {m.scheduledTime}</div>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.status === 'completed' ? 'text-emerald-400' : 'text-amber-400'}`}>{m.status.toUpperCase()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TEAMS TAB */}
            {subTab === 'teams' && (
              <div className="space-y-3">
                {t.teams.length === 0 ? (
                  <div className="text-center text-slate-500 py-8 text-xs">No team registrations yet.</div>
                ) : (
                  t.teams.map((team) => (
                    <div key={team.id} className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-4">
                        <div className="flex -space-x-2">
                          {team.playerA.avatar && <AppImage src={team.playerA.avatar} className="w-8 h-8 rounded-full ring-2 ring-slate-900 object-cover" alt="" />}
                          {team.playerB?.avatar && <AppImage src={team.playerB.avatar} className="w-8 h-8 rounded-full ring-2 ring-slate-900 object-cover" alt="" />}
                        </div>
                        <div>
                          <p className="font-black text-white text-sm">{team.teamName}</p>
                          <p className="text-xs text-slate-400">{team.playerA.name}{team.playerB ? ` & ${team.playerB.name}` : ''} · {team.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${STATUS_COLORS[team.registrationStatus] || ''}`}>{team.registrationStatus}</span>
                        {currentUser.role === 'facility_admin' && (
                          <select
                            value={team.registrationStatus}
                            onChange={(e) => updateTeamRegistrationStatus(t.id, team.id, e.target.value as TournamentTeam['registrationStatus'])}
                            className="bg-slate-900 border border-slate-700 rounded-xl px-2 py-1 text-white text-xs font-bold"
                          >
                            {['Pending', 'Payment Required', 'Verified', 'Rejected', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                          </select>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* RULES TAB */}
            {subTab === 'rules' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="font-bold text-white text-sm">Prize Information</h4>
                  <p className="text-[#ccff00] font-bold">{t.prizeInfo}</p>
                </div>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="font-bold text-white text-sm">Tournament Regulations</h4>
                  <ul className="space-y-1.5 text-slate-300 list-disc pl-4">{t.rules.map((r, i) => <li key={i}>{r}</li>)}</ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCORE EDIT MODAL */}
      {editingMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black">Enter Live Score</h3>
              <button onClick={() => setEditingMatch(null)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={handleScoreSubmit} className="space-y-3 text-xs">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-slate-100">{editingMatch.player1}</span>
                <input type="number" value={s1} onChange={(e) => setS1(+e.target.value)} className="w-16 bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-black text-[#ccff00]" />
              </div>
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-slate-100">{editingMatch.player2}</span>
                <input type="number" value={s2} onChange={(e) => setS2(+e.target.value)} className="w-16 bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-black text-[#ccff00]" />
              </div>
              <p className="text-slate-400">Winner is automatically determined. Bracket advances automatically.</p>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingMatch(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">Save Score</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COURT ASSIGN MODAL */}
      {assigningMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black">Assign Court</h3>
              <button onClick={() => setAssigningMatch(null)} className="text-slate-400">✕</button>
            </div>
            <p className="text-xs text-slate-300">{assigningMatch.player1} vs {assigningMatch.player2}</p>
            {courtConflict && <p className="text-xs text-rose-400 font-bold">⚠ Court conflict detected at that time. Choose a different time or court.</p>}
            <form onSubmit={handleAssignCourt} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Select Court</label>
                <select value={assignCourtId} onChange={(e) => setAssignCourtId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                  {courts.filter((c) => c.status === 'active').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Scheduled Time</label>
                <input type="text" value={assignTime} onChange={(e) => setAssignTime(e.target.value)} placeholder="e.g. 10:00 AM" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setAssigningMatch(null); setCourtConflict(false); }} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REGISTER TEAM MODAL */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black">Register Team / Player</h3>
              <button onClick={() => setShowRegisterModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Category</label>
                  <select value={regForm.category} onChange={(e) => setRegForm({ ...regForm, category: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                    {t?.categories.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Format</label>
                  <select value={regForm.format} onChange={(e) => setRegForm({ ...regForm, format: e.target.value as TournamentTeam['format'] })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                    <option value="Singles">Singles</option>
                    <option value="Doubles">Doubles</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Team Name</label>
                <input required value={regForm.teamName} onChange={(e) => setRegForm({ ...regForm, teamName: e.target.value })} placeholder='e.g. "Team Smash"' className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>
              <div className={`space-y-2 p-3 bg-slate-950 rounded-xl border border-slate-800`}>
                <p className="font-bold text-slate-300">Player A</p>
                <input value={regForm.playerAName} onChange={(e) => setRegForm({ ...regForm, playerAName: e.target.value })} placeholder="Player A name" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                {regForm.format === 'Doubles' && (
                  <>
                    <p className="font-bold text-slate-400 text-center">+</p>
                    <p className="font-bold text-slate-300">Player B</p>
                    <input required={regForm.format === 'Doubles'} value={regForm.playerBName} onChange={(e) => setRegForm({ ...regForm, playerBName: e.target.value })} placeholder="Partner's name" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  </>
                )}
              </div>
              <p className="text-slate-400 text-[11px]">Entry fee: <strong className="text-[#ccff00]">₱{t?.entryFee}</strong> — Pay via GCash/Maya after registration.</p>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowRegisterModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">Submit Registration</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE TOURNAMENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl text-white my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black">Create New Tournament</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tournament Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Metro Manila Open 2026" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Start Date</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Reg. Deadline</label>
                  <input type="date" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Venue</label>
                  <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Format</label>
                  <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as Tournament['format'] })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                    <option>Single Elimination</option>
                    <option>Round Robin</option>
                    <option>Knockout</option>
                    <option>Group Stage + Knockout</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-2">Divisions / Categories</label>
                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-950 rounded-xl border border-slate-800">
                  {facilitySettings.tournamentCategories.map((cat) => (
                    <label key={cat} className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input type="checkbox" checked={selectedCats.includes(cat)} onChange={() => setSelectedCats((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat])} />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-slate-300 font-semibold mb-1">Entry Fee (₱)</label><input type="number" value={form.entryFee} onChange={(e) => setForm({ ...form, entryFee: +e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold" /></div>
                <div><label className="block text-slate-300 font-semibold mb-1">Prize Pool (₱)</label><input type="number" value={form.prizePool} onChange={(e) => setForm({ ...form, prizePool: +e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold" /></div>
                <div><label className="block text-slate-300 font-semibold mb-1">Prize Info</label><input value={form.prizeInfo} onChange={(e) => setForm({ ...form, prizeInfo: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" /></div>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">Publish Tournament</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD CUSTOM CATEGORY MODAL */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black">Add Custom Division</h3>
              <button onClick={() => setShowCatModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (customCatInput.trim()) { addCustomCategory(customCatInput.trim()); setCustomCatInput(''); setShowCatModal(false); } }} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Category Name</label>
                <input required value={customCatInput} onChange={(e) => setCustomCatInput(e.target.value)} placeholder="e.g. Juniors U18 Doubles" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowCatModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">Add Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
