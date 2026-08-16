'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { ReservationPassModal } from './ReservationPassModal';
import { Reservation } from '../../lib/types';
import {
  Calendar,
  Clock,
  QrCode,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  PlusCircle,
  CreditCard,
} from 'lucide-react';

type BookingFilter = 'all' | 'confirmed' | 'pending' | 'cancelled';

export const MyBookingsView: React.FC = () => {
  const { currentUser, reservations, cancelReservation, setActiveTab } = usePickle();
  const [filter, setFilter] = useState<BookingFilter>('all');
  const [selectedPass, setSelectedPass] = useState<Reservation | null>(null);

  // Filter reservations for current user
  const userReservations = reservations.filter(
    (r) => r.userId === currentUser.id || r.userName.toLowerCase() === currentUser.fullName.toLowerCase() || r.userName.toLowerCase() === currentUser.username.toLowerCase()
  );

  const filtered = userReservations.filter((r) => {
    if (filter === 'confirmed') return r.bookingStatus === 'confirmed' || r.bookingStatus === 'checked_in';
    if (filter === 'pending') return r.bookingStatus === 'payment_verification' || r.bookingStatus === 'awaiting_payment';
    if (filter === 'cancelled') return r.bookingStatus === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-[#84d422]/30 p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#84d422]/10 text-[#84d422] text-xs font-extrabold border border-[#84d422]/30">
              <Calendar className="w-3.5 h-3.5" />
              <span>PLAYER RESERVATIONS & LOCK STATUS</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              My Court <span className="text-[#84d422]">Bookings & Pass Status</span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Track your reservation verification status. Once approved by facility admins, your booked time slot is locked and closed to all other players.
            </p>
          </div>

          <button
            onClick={() => setActiveTab('courts')}
            className="py-3 px-6 rounded-2xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs hover:bg-[#97ea28] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(132,212,34,0.35)] shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Book New Court</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-4 overflow-x-auto">
        {[
          { id: 'all', label: `All Bookings (${userReservations.length})` },
          { id: 'confirmed', label: 'Approved & Confirmed 🟢' },
          { id: 'pending', label: 'Pending Verification 🟡' },
          { id: 'cancelled', label: 'Cancelled 🔴' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as BookingFilter)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#84d422] text-[#080c0f] font-extrabold shadow-md'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div className="bg-slate-900/60 rounded-3xl border border-slate-800 p-12 text-center space-y-4">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">No Reservations Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You do not have any bookings matching this filter. Select a date and court to reserve your pickleball time slot.
          </p>
          <button
            onClick={() => setActiveTab('courts')}
            className="py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[#84d422] font-bold text-xs inline-flex items-center gap-2 border border-slate-700"
          >
            <span>Book a Court Now</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((res) => {
            const isConfirmed = res.bookingStatus === 'confirmed' || res.bookingStatus === 'checked_in';
            const isPending = res.bookingStatus === 'payment_verification' || res.bookingStatus === 'awaiting_payment';
            const isCancelled = res.bookingStatus === 'cancelled';

            return (
              <div
                key={res.id}
                className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-5 shadow-xl relative overflow-hidden flex flex-col justify-between"
              >
                <div className="space-y-4">
                  
                  {/* Status Banner Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <span className="font-mono text-xs font-extrabold text-[#84d422] bg-[#84d422]/10 px-2.5 py-1 rounded-lg border border-[#84d422]/20">
                      {res.bookingId}
                    </span>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border ${
                        isConfirmed
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : isPending
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {isConfirmed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {isPending && <Clock className="w-3.5 h-3.5" />}
                      {isCancelled && <XCircle className="w-3.5 h-3.5" />}
                      <span>
                        {isConfirmed
                          ? 'APPROVED & SLOT LOCKED 🔒'
                          : isPending
                          ? 'VERIFICATION PENDING 🟡'
                          : 'CANCELLED'}
                      </span>
                    </span>
                  </div>

                  {/* Court & Date Info */}
                  <div>
                    <h3 className="text-xl font-black text-white">{res.courtName}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2">
                      <span className="flex items-center gap-1 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-[#84d422]" />
                        {res.reservationDate}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-[#84d422]" />
                        {res.startTime} - {res.endTime} ({res.durationHours} hr{res.durationHours > 1 ? 's' : ''})
                      </span>
                    </div>
                  </div>

                  {/* Admin Lock Notice */}
                  {isConfirmed && (
                    <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl text-[11px] text-emerald-300 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-emerald-400">Approved by Admin</p>
                        <p className="text-slate-300">
                          This time slot ({res.startTime}–{res.endTime}) is closed and locked. Other players cannot reserve this court during your session.
                        </p>
                      </div>
                    </div>
                  )}

                  {isPending && (
                    <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-2xl text-[11px] text-amber-300 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-amber-400">Awaiting Admin Verification</p>
                        <p className="text-slate-300">
                          Your receipt proof is submitted. Facility admin will review and finalize your court lock shortly.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Payment Details */}
                  <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-850 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-bold">Payment Method</span>
                      <p className="font-bold text-white flex items-center gap-1.5 mt-0.5">
                        <CreditCard className="w-3.5 h-3.5 text-[#84d422]" />
                        {res.paymentMethod} {res.paymentRefNo ? `(Ref: ${res.paymentRefNo})` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 text-[10px] uppercase font-bold">Total Amount</span>
                      <p className="font-black text-[#84d422] text-sm">₱{res.totalAmount}</p>
                    </div>
                  </div>

                </div>

                {/* Actions Footer */}
                <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => setSelectedPass(res)}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs hover:bg-[#97ea28] transition-all flex items-center justify-center gap-2 shadow-md"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>View Digital Pass & QR</span>
                  </button>

                  {!isCancelled && res.bookingStatus !== 'checked_in' && (
                    <button
                      onClick={() => cancelReservation(res.id)}
                      className="py-3 px-3 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 text-xs font-bold transition-all"
                      title="Cancel Reservation"
                    >
                      Cancel
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Digital QR Entry Pass Modal */}
      {selectedPass && (
        <ReservationPassModal
          reservation={selectedPass}
          onClose={() => setSelectedPass(null)}
        />
      )}

    </div>
  );
};
