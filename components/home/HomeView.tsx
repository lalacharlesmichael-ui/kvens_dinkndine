'use client';

import React from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { Calendar, Users, Trophy, Award, ArrowRight, Clock, MapPin } from 'lucide-react';

export const HomeView: React.FC = () => {
  const { currentUser, setActiveTab, openPlaySessions } = usePickle();

  const activeSession = openPlaySessions[0] || null;

  // Dynamic greeting based on current local hour
  const currentHour = new Date().getHours();
  const greetingTime = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  const quickActions = [
    {
      id: 'courts',
      title: 'Book a Court',
      subtitle: 'Reserve 1-hour indoor slots',
      icon: Calendar,
      color: 'bg-[#84d422] text-[#080c0f]',
      badge: 'GCash / Maya QR',
    },
    {
      id: 'openplay',
      title: 'Join Open Play',
      subtitle: 'Drop-in rotation sessions',
      icon: Users,
      color: 'bg-cyan-400 text-[#080c0f]',
      badge: 'Rotation Active',
    },
    {
      id: 'leaderboard',
      title: 'Player Rankings',
      subtitle: 'Community DUPR leaderboards',
      icon: Award,
      color: 'bg-purple-500 text-white',
      badge: 'DUPR Rated',
    },
    {
      id: 'tournaments',
      title: 'Tournaments',
      subtitle: 'Brackets & cash purses',
      icon: Trophy,
      color: 'bg-amber-400 text-[#080c0f]',
      badge: 'Cash Prize',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111820] via-[#0b1016] to-[#080c0f] border border-slate-800 p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#84d422]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#84d422]/10 text-[#84d422] text-xs font-extrabold border border-[#84d422]/30">
              <span className="w-2 h-2 rounded-full bg-[#84d422] animate-pulse" />
              <span>DASHBOARD OVERVIEW</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {greetingTime},{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#84d422] to-cyan-400">
                {currentUser.fullName}
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Welcome back to KVENZ PLACE. Check open play rotation slots, reserve courts, or view tournament fixtures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('courts')}
              className="px-6 py-3 rounded-2xl bg-[#84d422] text-[#080c0f] font-black text-xs hover:bg-[#96e62e] transition-all shadow-lg hover:shadow-[0_0_20px_rgba(132,212,34,0.3)]"
            >
              Book Court Now
            </button>
            <button
              onClick={() => setActiveTab('openplay')}
              className="px-6 py-3 rounded-2xl bg-[#172330] text-white font-black text-xs hover:bg-slate-700 transition-all border border-slate-700"
            >
              Open Play Rotation
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Cards */}
      <div className="space-y-4">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Quick Navigation</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <div
                key={act.id}
                onClick={() => setActiveTab(act.id)}
                className="bg-[#111820] rounded-2xl border border-slate-800 p-5 hover:border-[#84d422]/60 transition-all cursor-pointer shadow-lg flex flex-col justify-between group space-y-3 hover:shadow-[0_0_18px_rgba(132,212,34,0.15)]"
              >
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl ${act.color} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-extrabold text-slate-300 bg-[#090e12] px-2.5 py-0.5 rounded-full border border-slate-800">
                    {act.badge}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-black text-white group-hover:text-[#84d422] transition-colors">{act.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{act.subtitle}</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-[#84d422] pt-1">
                  <span>Open Section</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Rotation Row */}
      {activeSession && (
        <div className="bg-[#111820] rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Upcoming Open Play
              </h3>
              <span className="text-[10px] font-extrabold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/30">
                {activeSession.skillLevel}
              </span>
            </div>
            <h4 className="font-extrabold text-white text-base">{activeSession.title}</h4>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <p className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#84d422]" />
                <span>{activeSession.sessionDate} ({activeSession.startTime} - {activeSession.endTime})</span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#84d422]" />
                <span>{activeSession.courtName}</span>
              </p>
              <p className="font-extrabold text-[#84d422]">
                Players: {activeSession.currentPlayers} / {activeSession.maxPlayers}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('openplay')}
            className="py-3 px-6 rounded-xl bg-cyan-400 text-[#080c0f] font-extrabold text-xs hover:bg-cyan-300 transition-colors shadow-md flex items-center justify-center gap-1.5 shrink-0"
          >
            <span>Join Open Play Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
};
