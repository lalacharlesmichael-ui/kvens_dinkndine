'use client';

import React from 'react';
import { usePickle } from '../lib/store/pickleStore';
import { Logo } from './common/Logo';
import {
  Home,
  Calendar,
  Users,
  SlidersHorizontal,
  Trophy,
  Award,
  Sparkles,
  User,
  ShieldCheck,
  CalendarDays,
  LogOut,
  Layers,
  FileText,
  Megaphone,
  Sliders,
  CheckCircle2,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { currentUser, logout, activeTab, setActiveTab } = usePickle();
  const isAdmin = currentUser.role === 'facility_admin';

  // Distinct Navigation Items for Player vs Administrator
  const playerNavItems = [
    { id: 'home', label: 'Home Dashboard', icon: Home },
    { id: 'courts', label: 'Court Booking', icon: Calendar },
    { id: 'my_bookings', label: 'My Bookings & Pass', icon: CalendarDays },
    { id: 'openplay', label: 'Open Play', icon: Users },
    { id: 'events', label: 'Events & Coaching', icon: CalendarDays },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'clubs', label: 'Clubs', icon: Sparkles },
    { id: 'leaderboard', label: 'Rankings', icon: Award },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const adminNavItems = [
    { id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck },
    { id: 'courts', label: 'Manage Courts & Rates', icon: Layers },
    { id: 'events', label: 'Manage Events', icon: CalendarDays },
    { id: 'tournaments', label: 'Manage Tournaments', icon: Trophy },
    { id: 'clubs', label: 'Manage Clubs', icon: Sparkles },
    { id: 'leaderboard', label: 'Player Rankings', icon: Award },
  ];

  const navItems = isAdmin ? adminNavItems : playerNavItems;

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-[#090e12] border-r border-[#84d422]/20 h-screen sticky top-0 shrink-0 p-4 justify-between">
      
      <div className="space-y-6">
        
        {/* Brand Logo */}
        <div className="px-2 py-2">
          <Logo size="md" onClick={() => setActiveTab(isAdmin ? 'admin' : 'home')} />
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1">
          <p className={`px-3 text-[10px] font-extrabold uppercase tracking-wider mb-2 ${
            isAdmin ? 'text-emerald-400' : 'text-[#94a3b8]'
          }`}>
            {isAdmin ? '👑 ADMIN WORKSPACE' : '🏓 PLAYER NAVIGATION'}
          </p>
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? isAdmin
                      ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
                      : 'bg-[#84d422] text-[#080c0f] font-extrabold shadow-[0_0_16px_rgba(132,212,34,0.35)]'
                    : 'text-slate-300 hover:text-white hover:bg-[#111820]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${
                    isActive
                      ? 'text-[#080c0f]'
                      : isAdmin
                      ? 'text-emerald-400'
                      : 'text-[#84d422]'
                  }`} />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </nav>

      </div>

      {/* User Profile & Logout Footer */}
      <div className="pt-4 border-t border-slate-800 space-y-2">
        <div className={`flex items-center gap-3 p-2 rounded-xl border ${
          isAdmin ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-[#111820] border-slate-800'
        }`}>
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.fullName}
            className={`w-9 h-9 rounded-lg object-cover ring-2 ${
              isAdmin ? 'ring-emerald-400' : 'ring-[#84d422]/40'
            }`}
          />
          <div className="overflow-hidden text-left flex-1">
            <p className="text-xs font-bold text-white truncate">{currentUser.fullName}</p>
            <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
              isAdmin ? 'text-emerald-400' : 'text-[#84d422]'
            }`}>
              {isAdmin ? (
                <>
                  <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>SYSTEM ADMIN</span>
                </>
              ) : (
                <span>PLAYER</span>
              )}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out / Logout</span>
        </button>
      </div>

    </aside>
  );
};
