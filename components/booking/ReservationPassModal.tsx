'use client';

import React, { useState } from 'react';
import { Reservation } from '../../lib/types';
import { X, CheckCircle2, Printer, Copy, Check, Ticket } from 'lucide-react';
import { usePickle } from '../../lib/store/pickleStore';
import { Logo } from '../common/Logo';
import { AppImage } from '../common/AppImage';

interface Props {
  reservation: Reservation;
  onClose: () => void;
}

export const ReservationPassModal: React.FC<Props> = ({ reservation, onClose }) => {
  const { checkInReservation } = usePickle();
  const [copied, setCopied] = useState<boolean>(false);
  const [checkedIn, setCheckedIn] = useState<boolean>(reservation.bookingStatus === 'checked_in');

  const handleCopyCode = () => {
    navigator.clipboard.writeText(reservation.checkInCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckInSelf = () => {
    const ok = checkInReservation(reservation.checkInCode);
    if (ok) {
      setCheckedIn(true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090e12]/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#111820] border border-[#84d422]/40 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-white space-y-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header with Official Logo */}
        <div className="text-center space-y-2 pt-2">
          <div className="flex justify-center">
            <Logo size="md" showSubtext={true} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#84d422]/15 text-[#84d422] text-xs font-black border border-[#84d422]/40">
            <Ticket className="w-3.5 h-3.5" />
            <span>OFFICIAL CHECK-IN PASS</span>
          </div>
        </div>

        {/* Pass Code Display Card */}
        <div className="bg-[#090e12] rounded-2xl p-6 border-2 border-[#84d422]/40 relative overflow-hidden shadow-inner text-center space-y-4">
          
          {/* Subtle Logo Watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
            <AppImage src="/dinkndine.jpg" alt="" className="w-48 h-48 rounded-full object-cover" />
          </div>

          <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest block relative z-10">
            FACILITY CHECK-IN PASS CODE
          </span>

          <div className="bg-[#172330] py-4 px-6 rounded-2xl border border-slate-700 flex items-center justify-center gap-3 relative z-10">
            <span className="font-mono font-black text-4xl text-[#84d422] tracking-wider">
              {reservation.checkInCode}
            </span>
            <button
              onClick={handleCopyCode}
              aria-label="Copy pass code"
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors shrink-0"
            >
              {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5 text-[#84d422]" />}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-300 relative z-10">
            <span className="text-slate-400">Booking Reference:</span>
            <span className="font-mono font-bold text-white">{reservation.bookingId}</span>
          </div>

          <div className="pt-3 border-t border-slate-800 relative z-10">
            {checkedIn ? (
              <div className="py-2.5 px-4 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4" />
                <span>Checked In at Counter ✓</span>
              </div>
            ) : (
              <button
                onClick={handleCheckInSelf}
                className="w-full py-2.5 px-4 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-[#96e62e] transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Self Check-In at Counter</span>
              </button>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="bg-[#090e12] p-4 rounded-2xl border border-slate-800 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Court:</span>
            <span className="font-bold text-white">{reservation.courtName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Date & Slot:</span>
            <span className="font-bold text-[#84d422]">
              {reservation.reservationDate} ({reservation.startTime} - {reservation.endTime})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Player Name:</span>
            <span className="font-bold text-slate-200">{reservation.userName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Payment Status:</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                reservation.paymentStatus === 'paid'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}
            >
              {reservation.paymentStatus.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-700"
          >
            <Printer className="w-4 h-4" />
            <span>Print Pass</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-[#96e62e] transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Done</span>
          </button>
        </div>

      </div>
    </div>
  );
};
