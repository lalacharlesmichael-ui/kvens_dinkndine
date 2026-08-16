'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { Logo } from '../common/Logo';
import { AuthModal } from './AuthModal';
import {
  Calendar,
  Users,
  Trophy,
  Award,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
  Lock,
  UserCheck,
  Star,
  MapPin,
} from 'lucide-react';

export const AuthGatewayView: React.FC = () => {
  const { courts, tournaments, openPlaySessions, announcements } = usePickle();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-[#090e12] text-slate-100 font-sans flex flex-col relative overflow-hidden">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-[#84d422]/15 via-emerald-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#84d422]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Gateway Bar */}
      <header className="sticky top-0 z-40 bg-[#090e12]/90 backdrop-blur-xl border-b border-[#84d422]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Logo size="md" showSubtext={true} />
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => openAuth('login')}
              className="py-2.5 px-4 rounded-xl bg-[#111820] hover:bg-[#172330] text-white border border-slate-700 text-xs font-bold transition-all"
            >
              Sign In
            </button>
            <button
              onClick={() => openAuth('register')}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#84d422] to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-[#84d422]/20 hover:opacity-90 transition-all"
            >
              Create Account
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 relative z-10">
        
        {/* Gateway Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#84d422]/15 text-[#84d422] text-xs font-black border border-[#84d422]/30 animate-pulse">
            <Zap className="w-4 h-4 text-[#facc15]" />
            <span>KVENZ PLACE ARENA GATEWAY</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            Kvens Place <span className="text-[#84d422]"> Dink & Dine</span> Hub
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-medium">
            Book championship indoor & covered courts, and compete in live tournament brackets.
          </p>

          {/* Action CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => openAuth('login')}
              className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-gradient-to-r from-[#84d422] to-emerald-400 text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-[#84d422]/25 hover:scale-105 transition-all"
            >
              <span>Sign In to Access System</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => openAuth('register')}
              className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-[#111820] hover:bg-[#172330] text-white border border-slate-700 font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <UserCheck className="w-4 h-4 text-[#84d422]" />
              <span>Register New Player Account</span>
            </button>
          </div>
        </div>

        {/* Feature Cards Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Court Booking */}
          <div className="bg-[#111820] rounded-3xl p-6 border border-slate-800 space-y-4 hover:border-[#84d422]/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#84d422]/15 text-[#84d422] flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-white">Court Reservations</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Reserve indoor Cushion Acrylic & covered polymer courts with real-time lighting options and payment proof verification.
            </p>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-bold text-[#84d422]">
              <span>{courts.length} Active Courts Available</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          {/* Card 2: Open Play Rotations */}
          <div className="bg-[#111820] rounded-3xl p-6 border border-slate-800 space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-white">Open Play Rotations</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Join King of the Court drop-in rotation sessions targeted to your exact DUPR skill level and barangay.
            </p>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-bold text-cyan-400">
              <span>{openPlaySessions.length} Scheduled Sessions</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          {/* Card 3: Tournaments & Clubs */}
          <div className="bg-[#111820] rounded-3xl p-6 border border-slate-800 space-y-4 hover:border-amber-500/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-white">Tournaments & Clubs</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Register tournament doubles teams, track live bracket scores, or create your own club for players to join.
            </p>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>{tournaments.length} Active Tournaments</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

        </div>

        {/* Live System Preview Showcase Section */}
        <div className="bg-gradient-to-br from-[#111820] via-[#090e12] to-[#172330] rounded-3xl p-6 sm:p-8 border border-[#84d422]/30 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-black tracking-widest text-[#84d422]">Live System Preview</span>
              <h2 className="text-xl sm:text-2xl font-black text-white">Active KVENZ PLACE Facility Highlights</h2>
            </div>
            <button
              onClick={() => openAuth('login')}
              className="py-2 px-4 rounded-xl bg-[#84d422] text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md"
            >
              <span>Unlock Full System</span>
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {courts.map((court) => (
              <div key={court.id} className="bg-[#090e12] rounded-2xl p-4 border border-slate-800 space-y-3">
                <div className="h-32 rounded-xl overflow-hidden relative">
                  <img src={court.imageUrl} alt={court.name} className="w-full h-full object-cover" />
                  <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-black ${
                    court.status === 'active' ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                  }`}>
                    {court.status.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-white truncate">{court.name}</h4>
                  <p className="text-[10px] text-slate-400">{court.type} • {court.surfaceType}</p>
                </div>
                <div className="flex items-center justify-between text-xs font-black text-[#84d422] pt-2 border-t border-slate-800">
                  <span>₱{court.hourlyRate}/hr</span>
                  <span className="text-[10px] text-slate-400">Peak ₱{court.peakHourlyRate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 bg-[#090e12] text-center text-xs text-slate-500 space-y-2">
        <Logo size="sm" showSubtext={false} className="justify-center" />
        <p>© 2026 KVENZ PLACE Pickleball Court. All rights reserved.</p>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </div>
  );
};
