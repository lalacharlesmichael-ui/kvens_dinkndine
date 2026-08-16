'use client';

import React, { useState } from 'react';
import { usePickle } from '../lib/store/pickleStore';
import { Home, Calendar, Users, Trophy, User, MoreHorizontal, SlidersHorizontal, Award, Sparkles, ShieldCheck, X, CalendarDays } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, currentUser } = usePickle();

  const [showMoreDrawer, setShowMoreDrawer] = useState<boolean>(false);

  const primaryTabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'courts', label: 'Book', icon: Calendar },
    { id: 'openplay', label: 'Play', icon: Users },
    { id: 'events', label: 'Events', icon: CalendarDays },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const secondaryTabs = [
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'clubs', label: 'Pickleball Clubs', icon: Sparkles },
    { id: 'leaderboard', label: 'Player Rankings', icon: Award },
    ...(currentUser.role === 'facility_admin'
      ? [{ id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck, isSpecial: true }]
      : []),
  ];

  return (
    <>
      {/* Mobile Fixed Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090e12]/95 backdrop-blur-xl border-t border-[#84d422]/20 px-2 py-2">
        <div className="grid grid-cols-6 gap-1 items-center max-w-md mx-auto">
          {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setShowMoreDrawer(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                  isActive ? 'text-[#84d422] font-black' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#84d422] stroke-[2.5]' : 'text-slate-400'}`} />
                <span className="text-[10px] tracking-tight">{tab.label}</span>
              </button>
            );
          })}

          {/* More Drawer Trigger */}
          <button
            onClick={() => setShowMoreDrawer(!showMoreDrawer)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
              showMoreDrawer ? 'text-[#84d422] font-black' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MoreHorizontal className="w-5 h-5 mb-0.5 text-slate-400" />
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </div>
      </div>

      {/* Secondary Features Slide-Up Drawer */}
      {showMoreDrawer && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#090e12]/90 backdrop-blur-md flex flex-col justify-end animate-in slide-in-from-bottom duration-200">
          <div className="bg-[#111820] border-t border-[#84d422]/30 rounded-t-3xl p-6 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="font-extrabold text-white text-base">More Features</h4>
              <button
                onClick={() => setShowMoreDrawer(false)}
                className="p-2 rounded-full bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              {secondaryTabs.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowMoreDrawer(false);
                    }}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl text-xs font-bold transition-all border ${
                      isActive
                        ? 'bg-[#84d422] text-[#080c0f] border-[#84d422]'
                        : item.isSpecial
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-[#090e12] text-slate-200 border-slate-800'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

