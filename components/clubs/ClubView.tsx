'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { Club, SkillLevel } from '../../lib/types';
import { AppImage } from '../common/AppImage';
import { Users, MapPin, Plus, CheckCircle2, Clock, UserPlus, UserMinus, ShieldCheck } from 'lucide-react';

const ROLE_COLORS: Record<string, string> = {
  Owner: 'text-[#facc15] bg-[#facc15]/10 border-[#facc15]/30',
  Admin: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  Organizer: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  Member: 'text-slate-400 bg-slate-800 border-slate-700',
};

const SKILL_BADGE: Record<string, string> = {
  Beginner: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Novice: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  Intermediate: 'bg-[#84d422]/20 text-[#84d422] border-[#84d422]/30',
  Advanced: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
};

type DiscoverFilter = 'All' | 'Nearby' | 'Popular' | 'New' | 'Beginner' | 'Novice' | 'Intermediate' | 'Advanced';

export const ClubView: React.FC = () => {
  const { clubs, currentUser, toggleJoinClub, approveClubMember, createClub, addNotification } = usePickle();

  const [filter, setFilter] = useState<DiscoverFilter>('All');
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form
  const [form, setForm] = useState({
    name: '', description: '', locationBarangay: 'Barangay San Antonio', foundedDate: new Date().toISOString().split('T')[0],
    skillFocus: 'Intermediate' as SkillLevel, requiresApproval: true,
    logoUrl: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?auto=format&fit=crop&q=80&w=200',
    bannerUrl: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=800',
    ownerName: currentUser.fullName,
  });

  const filtered = clubs.filter((c) => {
    if (filter === 'All') return true;
    if (filter === 'Popular') return c.memberCount > 20;
    if (filter === 'New') return c.foundedDate >= '2025-01-01';
    if (filter === 'Nearby') return c.locationBarangay.includes('San Antonio') || c.locationBarangay.includes('Kapitolyo');
    return c.skillFocus === filter;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createClub(form);
    addNotification('Club Created!', `"${form.name}" has been created and published.`, 'system');
    setShowCreateModal(false);
  };

  const handleToggleJoin = (c: Club) => {
    toggleJoinClub(c.id);
    const joined = !(c.isJoined || c.members.some((m) => m.id === currentUser.id));
    if (joined) {
      addNotification('Club Join Request', c.requiresApproval ? `Request sent to join ${c.name}` : `Joined ${c.name} successfully!`, 'system');
    }
  };

  const myClubs = clubs.filter((c) => c.isJoined || c.members.some((m) => m.id === currentUser.id));

  const club = selectedClub ? clubs.find((c) => c.id === selectedClub.id) || selectedClub : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111820] via-[#090e12] to-[#172330] border border-[#84d422]/30 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 text-purple-400 text-xs font-bold border border-purple-500/30">
              <Users className="w-3.5 h-3.5" /> PICKLEBALL CLUBS & COMMUNITY
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Discover <span className="text-[#84d422]">Clubs</span></h1>
            <p className="text-sm text-slate-300">Browse nearby, popular, and new clubs. Join instantly or request membership approval.</p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="py-3.5 px-6 rounded-2xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center gap-2 hover:bg-[#96e62e] transition-all shadow-[0_0_18px_rgba(132,212,34,0.35)] shrink-0">
            <Plus className="w-4 h-4" /> Create Club
          </button>
        </div>

        {/* Discovery Filters */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-wrap gap-2">
          {(['All', 'Nearby', 'Popular', 'New', 'Beginner', 'Novice', 'Intermediate', 'Advanced'] as DiscoverFilter[]).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-[#84d422] text-[#080c0f] shadow-md font-extrabold' : 'bg-[#090e12] text-slate-400 border border-slate-800 hover:text-white'}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* My Clubs */}
      {myClubs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-black text-white">My Clubs</h3>
          <div className="flex flex-wrap gap-3">
            {myClubs.map((c) => (
              <button key={c.id} onClick={() => setSelectedClub(c)} className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border ${selectedClub?.id === c.id ? 'bg-[#84d422] text-[#080c0f] border-[#84d422]' : 'bg-[#111820] text-slate-200 border-slate-800 hover:border-[#84d422]/40'}`}>
                <AppImage src={c.logoUrl} alt="" className="w-6 h-6 rounded-lg object-cover" />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Club Detail */}
      {club && (
        <div className="bg-[#111820] rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="relative h-40 overflow-hidden">
            <AppImage src={club.bannerUrl} alt={club.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111820] via-[#111820]/50 to-transparent" />
            <div className="absolute bottom-4 left-5 flex items-end gap-4">
              <AppImage src={club.logoUrl} alt="" className="w-16 h-16 rounded-2xl object-cover ring-4 ring-[#111820] shadow-xl" />
              <div>
                <h3 className="text-2xl font-black text-white">{club.name}</h3>
                <p className="text-xs text-slate-300 flex items-center gap-1"><MapPin className="w-3 h-3 text-[#84d422]" /> {club.locationBarangay}</p>
              </div>
            </div>
            <button onClick={() => setSelectedClub(null)} className="absolute top-3 right-3 p-2 rounded-full bg-[#090e12]/80 text-slate-400 hover:text-white">✕</button>
          </div>

          <div className="p-6 space-y-6">
            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="text-center p-3 bg-[#090e12] rounded-2xl border border-slate-800"><p className="text-2xl font-black text-[#84d422]">{club.memberCount}</p><p className="text-slate-400 mt-0.5">Members</p></div>
              <div className="text-center p-3 bg-[#090e12] rounded-2xl border border-slate-800"><p className="text-sm font-black text-white">{club.skillFocus || 'All Levels'}</p><p className="text-slate-400 mt-0.5">Skill Focus</p></div>
              <div className="text-center p-3 bg-[#090e12] rounded-2xl border border-slate-800"><p className="text-sm font-black text-white">{club.foundedDate}</p><p className="text-slate-400 mt-0.5">Founded</p></div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{club.description}</p>

            {/* Admin: Pending Approval Requests */}
            {(currentUser.role === 'facility_admin' || currentUser.fullName === club.ownerName) && club.pendingRequests.length > 0 && (
              <div className="space-y-3 p-4 bg-amber-500/10 rounded-2xl border border-amber-500/30">
                <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider">Pending Membership Requests ({club.pendingRequests.length})</h4>
                {club.pendingRequests.map((req) => (
                  <div key={req.userId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                    <AppImage src={req.avatar} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      <span className="text-xs font-bold text-white">{req.name}</span>
                      <span className="text-[10px] text-slate-400">{req.requestedAt}</span>
                    </div>
                    <button onClick={() => approveClubMember(club.id, req.userId)} className="px-3 py-1 rounded-xl bg-emerald-500 text-slate-950 font-black text-[10px] hover:bg-emerald-400 transition-colors">
                      Approve Member
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Members List */}
            <div className="space-y-3">
              <h4 className="text-sm font-black text-white">Members ({club.members.length})</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {club.members.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 p-3 bg-[#090e12] rounded-2xl border border-slate-800 text-xs">
                  <AppImage src={m.avatar} alt="" className="w-10 h-10 rounded-xl object-cover ring-2 ring-slate-700" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white truncate">{m.name}</p>
                      <p className="text-slate-400">Joined {m.joinedAt || '—'}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${ROLE_COLORS[m.role] || ''}`}>{m.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Club Discovery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((c) => {
          const isJoined = c.isJoined || c.members.some((m) => m.id === currentUser.id);
          const isPending = c.pendingRequests.some((r) => r.userId === currentUser.id);

          return (
            <div key={c.id} className="bg-[#111820] rounded-3xl border border-slate-800 overflow-hidden hover:border-[#84d422]/50 transition-all shadow-xl flex flex-col">
              {/* Banner */}
              <div className="relative h-32 overflow-hidden cursor-pointer group" onClick={() => setSelectedClub(c)}>
                  <AppImage src={c.bannerUrl} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111820] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 flex items-end gap-3">
                    <AppImage src={c.logoUrl} alt="" className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#111820]" />
                  <div>
                    <h4 className="font-black text-white text-base">{c.name}</h4>
                    <p className="text-[10px] text-slate-300 flex items-center gap-1"><MapPin className="w-3 h-3 text-[#84d422]" /> {c.locationBarangay}</p>
                  </div>
                </div>
                {c.skillFocus && (
                  <div className="absolute top-3 right-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${SKILL_BADGE[c.skillFocus]}`}>{c.skillFocus}</span>
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{c.description}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#84d422]" /> <span className="font-bold text-slate-200">{c.memberCount}</span> members</div>
                    <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-400" /> Est. {c.foundedDate.slice(0, 4)}</div>
                  </div>
                  {c.requiresApproval && <p className="text-[10px] text-amber-400 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Membership requires approval</p>}
                </div>

                <div className="space-y-2">
                  {isJoined ? (
                    <>
                      <div className="py-2.5 px-3 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 border border-emerald-500/30">
                        <CheckCircle2 className="w-4 h-4" /> Club Member ✓
                      </div>
                      <button onClick={() => handleToggleJoin(c)} className="w-full py-2 px-3 rounded-xl bg-rose-500/10 text-rose-400 font-bold text-xs flex items-center justify-center gap-2 border border-rose-500/30 hover:bg-rose-500/20 transition-colors">
                        <UserMinus className="w-3.5 h-3.5" /> Leave Club
                      </button>
                    </>
                  ) : isPending ? (
                    <div className="py-2.5 px-3 rounded-xl bg-amber-500/20 text-amber-400 font-bold text-xs text-center border border-amber-500/30">
                      Membership Request Pending...
                    </div>
                  ) : (
                    <button onClick={() => handleToggleJoin(c)} className="w-full py-3 px-3 rounded-xl bg-[#84d422] hover:bg-[#96e62e] text-[#080c0f] font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-md">
                      <UserPlus className="w-4 h-4" /> {c.requiresApproval ? 'Request to Join' : 'JOIN CLUB'}
                    </button>
                  )}
                  <button onClick={() => setSelectedClub(c)} className="w-full py-2 px-3 rounded-xl bg-[#090e12] hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-800 transition-colors">
                    View Club Details
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Club Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090e12]/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#111820] border border-[#84d422]/40 rounded-3xl max-w-md w-full p-6 shadow-2xl text-white my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Create New Club</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div><label className="block text-slate-300 font-semibold mb-1">Club Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ortigas Picklers Club" className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white" /></div>
              <div><label className="block text-slate-300 font-semibold mb-1">Description</label><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is your club about?" className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-300 font-semibold mb-1">Location</label><input value={form.locationBarangay} onChange={(e) => setForm({ ...form, locationBarangay: e.target.value })} className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white" /></div>
                <div><label className="block text-slate-300 font-semibold mb-1">Founded Date</label><input type="date" value={form.foundedDate} onChange={(e) => setForm({ ...form, foundedDate: e.target.value })} className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-300 font-semibold mb-1">Skill Focus</label>
                  <select value={form.skillFocus} onChange={(e) => setForm({ ...form, skillFocus: e.target.value as SkillLevel })} className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3 py-2 text-white font-bold">
                    <option>Beginner</option><option>Novice</option><option>Intermediate</option><option>Advanced</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300 text-xs">
                    <input type="checkbox" checked={form.requiresApproval} onChange={(e) => setForm({ ...form, requiresApproval: e.target.checked })} />
                    Require Approval
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold">Create Club</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
