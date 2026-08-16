'use client';

import React from 'react';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart } from 'lucide-react';
import { usePickle } from '../lib/store/pickleStore';
import { Logo } from './common/Logo';

export const Footer: React.FC = () => {
  const { facilitySettings, setActiveTab } = usePickle();

  return (
    <footer className="bg-[#090e12] border-t border-[#84d422]/20 text-slate-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Logo size="md" onClick={() => setActiveTab('home')} />
            <p className="text-xs leading-relaxed text-slate-400">
              The premier pickleball court reservation, open play rotation, and tournament management platform designed for players of all skill levels.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#84d422] font-bold">
              <ShieldCheck className="w-4 h-4 text-[#facc15]" />
              <span>Official DUPR Rating Partner Facility</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">Quick Access</h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => setActiveTab('courts')} className="hover:text-[#84d422] transition-colors">
                  Reserve a Court
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('openplay')} className="hover:text-[#84d422] transition-colors">
                  Join Open Play Sessions
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('tournaments')} className="hover:text-[#84d422] transition-colors">
                  Tournaments & Brackets
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('leaderboard')} className="hover:text-[#84d422] transition-colors">
                  Player Leaderboards
                </button>
              </li>
            </ul>
          </div>

          {/* Facility Location & Contact */}
          <div>
            <h4 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">Facility & Hours</h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#84d422] shrink-0 mt-0.5" />
                <span>{facilitySettings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#84d422] shrink-0" />
                <span>Daily: {facilitySettings.openingTime} - {facilitySettings.closingTime}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#84d422] shrink-0" />
                <span>{facilitySettings.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#84d422] shrink-0" />
                <span>support@kvenzplace.ph</span>
              </li>
            </ul>
          </div>

          {/* Payment Methods Info */}
          <div>
            <h4 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">Accepted Payments</h4>
            <p className="text-xs leading-relaxed text-slate-400 mb-3">
              Fast instant reservations with direct QR code upload proof:
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-200">
              <span className="px-3 py-1.5 rounded-lg bg-blue-600/30 text-blue-400 border border-blue-500/30">
                GCash ({facilitySettings.gcashNumber})
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-emerald-600/30 text-emerald-400 border border-emerald-500/30">
                Maya
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-amber-600/30 text-amber-400 border border-amber-500/30">
                On-Site Cash
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 KVENZ PLACE PICKLEBALL COURT. All rights reserved.</p>
          <div className="flex items-center gap-1.5">
            <span>Built with passion for the Pickleball Community</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </div>
    </footer>
  );
};

