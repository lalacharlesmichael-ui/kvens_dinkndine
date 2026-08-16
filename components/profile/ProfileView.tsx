'use client';

import React, { useState, useRef } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { ALL_ACHIEVEMENTS, SkillLevel, UserProfile } from '../../lib/types';
import { AppImage } from '../common/AppImage';
import {
  Trophy,
  TrendingUp,
  Edit3,
  Save,
  X,
  CheckCircle2,
  Award,
  Phone,
  MapPin,
  Upload,
} from 'lucide-react';

type PreferredFormat = UserProfile['preferredFormat'];
type PreferredHand = UserProfile['preferredHand'];

interface ProfileForm {
  fullName: string;
  username: string;
  phoneNumber: string;
  gender: string;
  ageRange: string;
  locationBarangay: string;
  skillLevel: SkillLevel;
  preferredFormat: PreferredFormat;
  preferredHand: PreferredHand;
  bio: string;
  avatarUrl: string;
}

export const ProfileView: React.FC = () => {
  const { currentUser, updateUserProfile, matchResults, tournaments } = usePickle();
  const [editing, setEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State initialized from currentUser
  const [form, setForm] = useState<ProfileForm>({
    fullName: currentUser.fullName || '',
    username: currentUser.username || '',
    phoneNumber: currentUser.phoneNumber || '',
    gender: currentUser.gender || '',
    ageRange: currentUser.ageRange || '',
    locationBarangay: currentUser.locationBarangay || '',
    skillLevel: currentUser.skillLevel || 'Intermediate',
    preferredFormat: currentUser.preferredFormat || 'Doubles',
    preferredHand: currentUser.preferredHand || 'Right',
    bio: currentUser.bio || '',
    avatarUrl: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  });

  const myMatches = matchResults.filter((m) => [...m.team1.players, ...m.team2.players].includes(currentUser.fullName)).slice(0, 5);
  const myTournaments = tournaments.filter((t) => t.registeredTeams.some((team) => team.includes(currentUser.fullName.split(' ')[0])));
  const winRate = currentUser.matchesPlayed > 0 ? Math.round((currentUser.matchesWon / currentUser.matchesPlayed) * 100) : 0;

  const earnedAchievements = ALL_ACHIEVEMENTS.filter((a) => currentUser.achievements.includes(a.id));
  const unearnedAchievements = ALL_ACHIEVEMENTS.filter((a) => !currentUser.achievements.includes(a.id));

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setForm((prev) => ({ ...prev, avatarUrl: event.target!.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName: form.fullName,
      username: form.username,
      phoneNumber: form.phoneNumber,
      gender: form.gender,
      ageRange: form.ageRange,
      locationBarangay: form.locationBarangay,
      skillLevel: form.skillLevel as SkillLevel,
      preferredFormat: form.preferredFormat,
      preferredHand: form.preferredHand,
      bio: form.bio,
      avatarUrl: form.avatarUrl,
    });
    setEditing(false);
  };

  return (
    <div className="space-y-8">
      
      {/* Hidden Avatar File Input */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleAvatarFile}
        className="hidden"
      />

      {/* Profile Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111820] via-[#090e12] to-[#172330] border border-[#84d422]/30 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#84d422]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10">
          
          {/* Avatar Picture */}
          <div className="relative group shrink-0">
            <AppImage
              src={editing ? form.avatarUrl : currentUser.avatarUrl}
              alt={currentUser.fullName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-[#84d422]/40 shadow-2xl"
            />
            {editing && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-slate-950/70 rounded-3xl flex flex-col items-center justify-center gap-1 text-white text-[10px] font-bold opacity-90 hover:opacity-100 transition-opacity"
              >
                <Upload className="w-5 h-5 text-[#84d422]" />
                <span>Upload</span>
              </button>
            )}
            {!editing && currentUser.isVerifiedPlayer && (
              <div className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-[#84d422] shadow-lg">
                <CheckCircle2 className="w-4 h-4 text-[#080c0f]" />
              </div>
            )}
          </div>

          {/* User Basic Summary */}
          <div className="flex-1 space-y-2">
            <div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {currentUser.fullName}
              </h1>
              <p className="text-[#84d422] font-bold text-xs mt-0.5">@{currentUser.username}</p>
            </div>

            {currentUser.bio && (
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">{currentUser.bio}</p>
            )}

            <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
              <span className="px-3 py-1 rounded-full bg-[#84d422]/20 text-[#84d422] font-black border border-[#84d422]/40">
                {currentUser.skillLevel}
              </span>
              {currentUser.locationBarangay && (
                <span className="px-3 py-1 rounded-full bg-[#090e12] text-slate-300 font-bold border border-slate-800 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#84d422]" /> {currentUser.locationBarangay}
                </span>
              )}
              {currentUser.phoneNumber && (
                <span className="px-3 py-1 rounded-full bg-[#090e12] text-slate-400 font-medium border border-slate-800 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" /> {currentUser.phoneNumber}
                </span>
              )}
              {currentUser.isVerifiedPlayer && (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Verified Player
                </span>
              )}
            </div>
          </div>

          {/* Edit Toggle Button */}
          <div className="shrink-0 flex gap-2">
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="py-2.5 px-5 rounded-xl bg-[#090e12] hover:bg-slate-800 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700 transition-colors shadow-md"
              >
                <Edit3 className="w-4 h-4 text-[#84d422]" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={() => setEditing(false)}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-2 border border-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* EDIT PROFILE FORM MODAL SECTION */}
      {editing && (
        <form onSubmit={handleSave} className="bg-[#111820] rounded-3xl border border-[#84d422]/40 p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-[#84d422]" /> Edit Account & Player Information
            </h3>
            <span className="text-xs text-slate-400">All changes save to your active session & database profile</span>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            
            <div>
              <label className="block text-slate-300 font-bold mb-1.5">FULL NAME</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">USERNAME</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">CP NUMBER (CELLPHONE / MOBILE)</label>
              <input
                type="text"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="e.g. 09178887425"
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">LOCATION (BARANGAY / CITY)</label>
              <input
                type="text"
                value={form.locationBarangay}
                onChange={(e) => setForm({ ...form, locationBarangay: e.target.value })}
                placeholder="e.g. Brgy. Central, Quezon City"
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">GENDER</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer Not to Say">Prefer Not to Say</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">AGE RANGE</label>
              <select
                value={form.ageRange}
                onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              >
                <option value="">Select Age Range</option>
                <option value="18-24">18-24</option>
                <option value="25-34">25-34</option>
                <option value="35-44">35-44</option>
                <option value="45-54">45-54</option>
                <option value="55+">55+</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">SKILL LEVEL</label>
              <select
                value={form.skillLevel}
                onChange={(e) => setForm({ ...form, skillLevel: e.target.value as SkillLevel })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              >
                <option value="Beginner">Beginner</option>
                <option value="Novice">Novice</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">PREFERRED PLAY FORMAT</label>
              <select
                value={form.preferredFormat}
                onChange={(e) => setForm({ ...form, preferredFormat: e.target.value as PreferredFormat })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              >
                <option value="Doubles">Doubles</option>
                <option value="Singles">Singles</option>
                <option value="Both">Both (Singles & Doubles)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">DOMINANT HAND</label>
              <select
                value={form.preferredHand}
                onChange={(e) => setForm({ ...form, preferredHand: e.target.value as PreferredHand })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              >
                <option value="Right">Right-handed</option>
                <option value="Left">Left-handed</option>
                <option value="Ambidextrous">Ambidextrous</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1.5">AVATAR IMAGE URL</label>
              <input
                type="text"
                value={form.avatarUrl}
                onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-bold mb-1.5">PERSONAL BIO / PLAYER DESCRIPTION</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell other pickleball players about your playstyle, availability, or preferences..."
                className="w-full bg-[#090e12] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
              />
            </div>

          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="py-2.5 px-5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2.5 px-6 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(132,212,34,0.4)]"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Matches Played', value: currentUser.matchesPlayed, color: 'text-white' },
          { label: 'Wins', value: currentUser.matchesWon, color: 'text-emerald-400' },
          { label: 'Losses', value: currentUser.matchesPlayed - currentUser.matchesWon, color: 'text-rose-400' },
          { label: 'Win Rate', value: `${winRate}%`, color: 'text-[#84d422]' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#111820] rounded-2xl border border-slate-800 p-4 text-center shadow-lg">
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Achievements & Badges */}
      <div className="bg-[#111820] rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-[#facc15]" /> Achievements & Badges
        </h3>

        {earnedAchievements.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Earned ({earnedAchievements.length})</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {earnedAchievements.map((ach) => (
                <div key={ach.id} className="p-3 bg-[#84d422]/10 rounded-2xl border border-[#84d422]/30 text-center space-y-1 hover:border-[#84d422]/60 transition-colors">
                  <span className="text-3xl block">{ach.emoji}</span>
                  <p className="text-xs font-black text-white">{ach.label}</p>
                  <p className="text-[10px] text-slate-400 leading-tight">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {unearnedAchievements.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Locked ({unearnedAchievements.length})</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {unearnedAchievements.map((ach) => (
                <div key={ach.id} className="p-3 bg-[#090e12]/60 rounded-2xl border border-slate-800 text-center space-y-1 opacity-50">
                  <span className="text-3xl block grayscale">{ach.emoji}</span>
                  <p className="text-xs font-black text-slate-400">{ach.label}</p>
                  <p className="text-[10px] text-slate-500 leading-tight">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tournament History */}
      <div className="bg-[#111820] rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#facc15]" /> Tournament History
        </h3>
        {myTournaments.length === 0 ? (
          <p className="text-xs text-slate-400">No tournament registrations yet. Join a tournament!</p>
        ) : (
          <div className="space-y-2.5">
            {myTournaments.map((t) => (
              <div key={t.id} className="p-3.5 bg-[#090e12] rounded-2xl border border-slate-800 flex items-center justify-between text-xs flex-wrap gap-2">
                <div>
                  <p className="font-bold text-white">{t.name}</p>
                  <p className="text-slate-400 text-[10px]">{t.startDate} — {t.venue}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${t.status === 'ongoing' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                  {t.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Matches */}
      <div className="bg-[#111820] rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#84d422]" /> Recent Matches
        </h3>
        {myMatches.length === 0 ? (
          <p className="text-xs text-slate-400">No match results recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {myMatches.map((m) => {
              const isWinner = (m.winnerTeam === 1 && m.team1.players.includes(currentUser.fullName)) || (m.winnerTeam === 2 && m.team2.players.includes(currentUser.fullName));
              return (
                <div key={m.id} className="p-3.5 bg-[#090e12] rounded-2xl border border-slate-800 flex items-center justify-between text-xs flex-wrap gap-2">
                  <div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isWinner ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {isWinner ? '✓ WIN' : '✗ LOSS'}
                    </span>
                    <p className="font-bold text-white mt-1">{m.team1.players.join(' & ')} vs {m.team2.players.join(' & ')}</p>
                    <p className="text-slate-400 text-[10px]">{m.matchType} {m.format} · {m.date}</p>
                  </div>
                  <span className="font-mono font-black text-[#84d422]">{m.team1.scores.join('-')} / {m.team2.scores.join('-')}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
