'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { OpenPlaySession, SkillLevel } from '../../lib/types';
import { Users, Clock, Calendar, Plus, CheckCircle2, UserPlus, UserMinus, Mail } from 'lucide-react';

export const OpenPlayView: React.FC = () => {
  const {
    openPlaySessions,
    joinOpenPlay,
    leaveOpenPlay,
    joinOpenPlayWaitlist,
    invitePlayerToOpenPlay,
    createOpenPlaySession,
    currentUser,
    courts,
  } = usePickle();

  const [skillFilter, setSkillFilter] = useState<string>('All');
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [inviteSession, setInviteSession] = useState<OpenPlaySession | null>(null);
  const [invitePlayerName, setInvitePlayerName] = useState<string>('');
  const [joiningSession, setJoiningSession] = useState<OpenPlaySession | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Men's Doubles");

  // Form State
  const [title, setTitle] = useState<string>('');
  const [courtId, setCourtId] = useState<string>(courts[0]?.id || 'court-1');
  const [sessionDate, setSessionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState<string>('18:00');
  const [endTime, setEndTime] = useState<string>('21:00');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Intermediate');
  const [maxPlayers, setMaxPlayers] = useState<number>(12);
  const [entryFee, setEntryFee] = useState<number>(150);
  const [formatType, setFormatType] = useState<OpenPlaySession['formatType']>('Open Rotation');
  const [description, setDescription] = useState<string>('');

  const filteredSessions = openPlaySessions.filter((s) => {
    if (skillFilter === 'All') return true;
    return s.skillLevel.toLowerCase() === skillFilter.toLowerCase();
  });

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const courtObj = courts.find((c) => c.id === courtId);
    createOpenPlaySession({
      courtId,
      courtName: courtObj?.name || 'Court 1',
      title: title || `${skillLevel} Open Rotation`,
      sessionDate,
      startTime,
      endTime,
      skillLevel,
      maxPlayers,
      entryFee,
      formatType,
      organizerName: currentUser.fullName,
      hostName: currentUser.fullName,
      description: description || `Open play rotation session for ${skillLevel} players.`,
      rules: ['Paddle rack rotation', 'Games to 11 points (win by 2)', 'Sudden death at 13-13'],
    });
    setShowCreateModal(false);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteSession || !invitePlayerName.trim()) return;
    invitePlayerToOpenPlay(inviteSession.id, invitePlayerName.trim());
    setInvitePlayerName('');
    setInviteSession(null);
  };

  return (
    <div className="space-y-8">
      
      {/* Compact Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#111820] via-[#090e12] to-[#172330] border border-[#84d422]/30 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-400 text-xs font-bold border border-cyan-500/30">
              <Users className="w-3.5 h-3.5" />
              <span>DROP-IN OPEN PLAY ROTATION SESSIONS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Open Play <span className="text-[#84d422]">Sessions</span>
            </h1>
            <p className="text-xs text-slate-300">
              Join rotation sessions by skill level. Automatic waitlist promotion when spots free up.
            </p>
          </div>

          {currentUser.role === 'facility_admin' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="py-3 px-5 rounded-2xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center gap-2 hover:bg-[#96e62e] transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Open Play</span>
            </button>
          )}
        </div>

        {/* Skill Filter Buttons */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-400 mr-2">Filter Skill:</span>
          {['All', 'Beginner', 'Novice', 'Intermediate', 'Advanced'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSkillFilter(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                skillFilter.toLowerCase() === lvl.toLowerCase()
                  ? 'bg-[#84d422] text-[#080c0f] font-extrabold shadow-md'
                  : 'bg-[#090e12] text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Open Play Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSessions.map((session) => {
          const isJoined = session.participantIds.includes(currentUser.id);
          const isWaitlisted = session.waitlistIds.includes(currentUser.id);
          const isFull = session.currentPlayers >= session.maxPlayers;

          return (
            <div
              key={session.id}
              className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl space-y-6 relative"
            >
              <div className="space-y-4">
                
                {/* Header Card Badges */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-white uppercase tracking-wider">
                    OPEN PLAY
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#ccff00]/10 text-[#ccff00] text-xs font-black border border-[#ccff00]/30">
                    {session.skillLevel}
                  </span>
                </div>

                {/* Date & Time Big Display */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 space-y-2">
                  <h3 className="text-lg font-black text-white">{session.title}</h3>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#ccff00]">
                    <Calendar className="w-4 h-4" />
                    <span>{session.sessionDate}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{session.startTime} - {session.endTime}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-medium">{session.courtName}</p>
                </div>

                {/* Player Ratio & Fee */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <div>
                    <span className="text-slate-400 font-semibold">Players:</span>
                    <p className="text-base font-black text-white">
                      {session.participantIds.length} / {session.maxPlayers}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 font-semibold">Entry Fee:</span>
                    <p className="text-lg font-black text-[#ccff00]">₱{session.entryFee}</p>
                  </div>
                </div>

                {/* Description & Organizer */}
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                  {session.description}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Organizer: <strong className="text-white">{session.organizerName}</strong></span>
                  {session.waitlistIds.length > 0 && (
                    <span className="text-amber-400 font-bold">{session.waitlistIds.length} on Waitlist</span>
                  )}
                </div>

              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                {isJoined ? (
                  <div className="space-y-2">
                    <div className="py-2.5 px-4 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 border border-emerald-500/30">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Registered Player ✓</span>
                    </div>
                    <button
                      onClick={() => leaveOpenPlay(session.id)}
                      className="w-full py-2 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center justify-center gap-2 border border-rose-500/30 transition-colors"
                    >
                      <UserMinus className="w-4 h-4" />
                      <span>Leave Open Play</span>
                    </button>
                  </div>
                ) : isWaitlisted ? (
                  <div className="py-3 px-4 rounded-xl bg-amber-500/20 text-amber-400 font-bold text-xs text-center border border-amber-500/30">
                    On Waitlist (Auto-promotes when spot opens)
                  </div>
                ) : isFull ? (
                  <button
                    onClick={() => joinOpenPlayWaitlist(session.id)}
                    className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-colors shadow-lg"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Join Waitlist</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setJoiningSession(session)}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#ccff00] hover:bg-[#d8ff33] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)]"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>JOIN OPEN PLAY</span>
                  </button>
                )}

                <button
                  onClick={() => setInviteSession(session)}
                  className="w-full py-2 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-800 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#ccff00]" />
                  <span>Invite Players</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Invite Players Modal */}
      {inviteSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-white space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Invite Player to Open Play</h3>
              <button onClick={() => setInviteSession(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Player Username / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Tan"
                  value={invitePlayerName}
                  onChange={(e) => setInvitePlayerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setInviteSession(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black"
                >
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Open Play Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative text-white space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Create Open Play Session</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Friday Night Kitchen warfare"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Skill Level</label>
                  <select
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Novice">Novice</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Court</label>
                  <select
                    value={courtId}
                    onChange={(e) => setCourtId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    {courts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Max Players</label>
                  <input
                    type="number"
                    value={maxPlayers}
                    onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fee (₱)</label>
                  <input
                    type="number"
                    value={entryFee}
                    onChange={(e) => setEntryFee(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Format Type</label>
                <select
                  value={formatType}
                  onChange={(e) => setFormatType(e.target.value as OpenPlaySession['formatType'])}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                >
                  <option value="Open Rotation">Open Rotation</option>
                  <option value="King of the Court">King of the Court</option>
                  <option value="Beginner Friendly Mixer">Beginner Friendly Mixer</option>
                  <option value="Competitive Ladder">Competitive Ladder</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe rotation format and player requirements..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black"
                >
                  Publish Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Selection Join Modal */}
      {joiningSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 relative text-white">
            <h3 className="text-xl font-black text-white">Select Playing Category</h3>
            <p className="text-xs text-slate-300">
              Select the game format category you will be playing for <strong className="text-[#ccff00]">{joiningSession.title}</strong>:
            </p>

            <div className="space-y-2 pt-2">
              {[
                "Men's Singles",
                "Women's Singles",
                "Men's Doubles",
                "Women's Doubles",
                "Mixed Doubles",
                "Open Rotation",
              ].map((cat) => (
                <label
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#ccff00]/15 border-[#ccff00] text-white font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="text-xs">{cat}</span>
                  <input
                    type="radio"
                    name="joinCategory"
                    checked={selectedCategory === cat}
                    onChange={() => setSelectedCategory(cat)}
                    className="accent-[#ccff00]"
                  />
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setJoiningSession(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  joinOpenPlay(joiningSession.id, selectedCategory);
                  setJoiningSession(null);
                }}
                className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black text-xs hover:bg-[#b5e600] transition-all"
              >
                Confirm & Join Session
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
