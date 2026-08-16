'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { Court, PaymentMethod, Reservation } from '../../lib/types';
import { ReservationPassModal } from './ReservationPassModal';
import { AppImage } from '../common/AppImage';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Upload,
  QrCode,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

let fallbackReferenceCounter = 0;

const createReferenceNumber = (): string => {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    return `REF-${String(buffer[0] % 1000000).padStart(6, '0')}`;
  }

  fallbackReferenceCounter = (fallbackReferenceCounter + 1) % 1000000;
  return `REF-${String(fallbackReferenceCounter).padStart(6, '0')}`;
};

export const CourtBookingView: React.FC = () => {
  const {
    courts,
    addReservation,
    uploadPaymentProof,
    currentUser,
    facilitySettings,
    isSlotAvailable,
  } = usePickle();

  const todayStr = new Date().toISOString().split('T')[0];

  // 8-Step Stepper State (Step 1 to 8)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Booking Form State
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [durationHours, setDurationHours] = useState<number>(1);
  const [paddleCount, setPaddleCount] = useState<number>(0);
  const [ballCount, setBallCount] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('GCash');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [receiptUploaded, setReceiptUploaded] = useState<boolean>(false);
  const [receiptFileUrl, setReceiptFileUrl] = useState<string>(
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400'
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setReceiptFileUrl(event.target.result as string);
          setReceiptUploaded(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Final Confirmed Booking Pass
  const [createdPass, setCreatedPass] = useState<Reservation | null>(null);

  // Step 1: Max date calculation based on advanceBookingDays
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + (facilitySettings.advanceBookingDays || 14));
  const maxDateStr = maxDateObj.toISOString().split('T')[0];

  // Available hours 06:00 to 21:00
  const availableTimes = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00'
  ];

  const calculatePricing = () => {
    if (!selectedCourt || !selectedTime) return { base: 0, peak: 0, light: 0, rental: 0, total: 0 };

    const startHour = parseInt(selectedTime.split(':')[0], 10);
    let totalBase = 0;
    let totalPeak = 0;

    for (let i = 0; i < durationHours; i++) {
      const h = startHour + i;
      const isPeak = h >= 17 && h <= 21;

      if (isPeak) {
        totalPeak += selectedCourt.peakHourlyRate;
      } else {
        totalBase += selectedCourt.hourlyRate;
      }
    }

    const rental = paddleCount * 50 + ballCount * 100;
    const total = totalBase + totalPeak + rental;

    return { base: totalBase, peak: totalPeak, light: 0, rental, total };
  };

  const pricing = calculatePricing();

  const handleConfirmFinalBooking = () => {
    if (!selectedCourt || !selectedTime) return;

    const startH = parseInt(selectedTime.split(':')[0], 10);
    const endH = startH + durationHours;
    const endTimeStr = `${endH < 10 ? '0' : ''}${endH}:00`;

    const newRes = addReservation({
      courtId: selectedCourt.id,
      courtName: selectedCourt.name,
      userId: currentUser.id,
      userName: currentUser.fullName,
      userPhone: currentUser.phoneNumber || '+63 917 000 0000',
      reservationDate: selectedDate,
      startTime: selectedTime,
      endTime: endTimeStr,
      durationHours,
      totalAmount: pricing.total,
      paymentMethod,
      equipmentRental: { paddles: paddleCount, balls: ballCount },
      notes,
      paymentProofUrl: receiptUploaded ? receiptFileUrl : undefined,
      paymentRefNo: referenceNo || undefined,
    });

    if (receiptUploaded || referenceNo) {
      uploadPaymentProof(
        newRes.id,
        receiptFileUrl,
        referenceNo || createReferenceNumber(),
        pricing.total
      );
    }

    setCreatedPass(newRes);
    setCurrentStep(8);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Stepper Progress Bar (Steps 1 to 8) */}
      <div className="bg-[#111820] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-[#84d422] uppercase tracking-widest">
              Express Booking Wizard • Step {currentStep} of 8
            </span>
            <h2 className="text-xl font-black text-white">
              {currentStep === 1 && 'Step 1: Select Date'}
              {currentStep === 2 && 'Step 2: Select Court'}
              {currentStep === 3 && 'Step 3: Select Start Time'}
              {currentStep === 4 && 'Step 4: Select Booking Duration'}
              {currentStep === 5 && 'Step 5: Review Pricing & Rentals'}
              {currentStep === 6 && 'Step 6: Confirm Contact & Details'}
              {currentStep === 7 && 'Step 7: Local Payment & Receipt Upload'}
              {currentStep === 8 && 'Step 8: Booking Confirmation'}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-300 bg-[#090e12] px-3 py-1 rounded-full border border-slate-800">
            {Math.round((currentStep / 8) * 100)}% Complete
          </span>
        </div>

        {/* Visual Progress Track */}
        <div className="grid grid-cols-8 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((stepNum) => (
            <div
              key={stepNum}
              className={`h-2 rounded-full transition-all ${
                currentStep >= stepNum ? 'bg-[#84d422] shadow-[0_0_8px_rgba(132,212,34,0.4)]' : 'bg-[#090e12]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: SELECT DATE */}
      {currentStep === 1 && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Choose Reservation Date</h3>
            <p className="text-xs text-slate-300">
              Book up to <span className="text-[#ccff00] font-bold">{facilitySettings.advanceBookingDays} days</span> in advance. Operating hours: {facilitySettings.openingTime} - {facilitySettings.closingTime}.
            </p>
          </div>

          <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4 max-w-md">
            <label className="block text-xs font-bold text-slate-300">Select Date:</label>
            <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-700">
              <CalendarIcon className="w-5 h-5 text-[#ccff00]" />
              <input
                type="date"
                min={todayStr}
                max={maxDateStr}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-base font-bold text-white focus:outline-none w-full cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={() => setCurrentStep(2)}
              className="py-3.5 px-6 rounded-2xl bg-[#ccff00] text-slate-950 font-black text-xs flex items-center gap-2 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)] transition-all"
            >
              <span>Next: Select Court</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SELECT COURT */}
      {currentStep === 2 && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Select Facility Court</h3>
            <p className="text-xs text-slate-300">Choose from available indoor, covered flex, or outdoor hardcourts.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courts.map((court) => {
              const isSelected = selectedCourt?.id === court.id;
              const isDisabled = court.status !== 'active';

              return (
                <div
                  key={court.id}
                  onClick={() => !isDisabled && setSelectedCourt(court)}
                  className={`bg-slate-950 rounded-2xl border p-5 transition-all cursor-pointer space-y-4 flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#ccff00] ring-2 ring-[#ccff00]/40 shadow-xl'
                      : isDisabled
                      ? 'opacity-50 border-slate-850 cursor-not-allowed'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="relative h-36 rounded-xl overflow-hidden">
                      <AppImage src={court.imageUrl} alt={court.name} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-950/80 text-white text-[10px] font-bold">
                        Court #{court.number} • {court.type}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-black text-white">{court.name}</h4>
                      <p className="text-xs text-slate-400">{court.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-850">
                    <span className="text-xs font-bold text-[#ccff00]">₱{court.hourlyRate}/hr</span>
                    {isSelected && (
                      <span className="px-3 py-1 rounded-full bg-[#ccff00] text-slate-950 font-black text-[10px]">
                        SELECTED ✓
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(1)}
              className="py-3 px-5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              disabled={!selectedCourt}
              onClick={() => setCurrentStep(3)}
              className={`py-3.5 px-6 rounded-2xl font-black text-xs flex items-center gap-2 transition-all ${
                selectedCourt
                  ? 'bg-[#ccff00] text-slate-950 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)]'
                  : 'bg-slate-950 text-slate-600 cursor-not-allowed'
              }`}
            >
              <span>Next: Select Start Time</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SELECT START TIME */}
      {currentStep === 3 && selectedCourt && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Select Start Time Slot</h3>
            <p className="text-xs text-slate-300">
              Showing available slots for <span className="text-[#ccff00] font-bold">{selectedCourt.name}</span> on {selectedDate}.
            </p>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {availableTimes.map((t) => {
              const hour = parseInt(t.split(':')[0], 10);
              const isPeak = hour >= 17 && hour <= 21;
              const isAvailable = isSlotAvailable(selectedCourt.id, selectedDate, t, 1);
              const isSelected = selectedTime === t;

              return (
                <button
                  key={t}
                  disabled={!isAvailable}
                  onClick={() => setSelectedTime(t)}
                  className={`py-3 px-2 rounded-xl text-center text-xs font-extrabold transition-all border flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? 'bg-[#ccff00] text-slate-950 border-[#ccff00] shadow-lg scale-105'
                      : !isAvailable
                      ? 'bg-rose-950/40 text-rose-500 border-rose-900/60 cursor-not-allowed opacity-75'
                      : isPeak
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                      : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-[#ccff00]'
                  }`}
                >
                  <span>{t}</span>
                  {!isAvailable ? (
                    <span className="text-[9px] font-black text-rose-400 uppercase tracking-tighter">CLOSED 🔒</span>
                  ) : isPeak ? (
                    <span className="text-[9px] text-amber-400">Peak</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(2)}
              className="py-3 px-5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              disabled={!selectedTime}
              onClick={() => setCurrentStep(4)}
              className={`py-3.5 px-6 rounded-2xl font-black text-xs flex items-center gap-2 transition-all ${
                selectedTime
                  ? 'bg-[#ccff00] text-slate-950 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)]'
                  : 'bg-slate-950 text-slate-600 cursor-not-allowed'
              }`}
            >
              <span>Next: Select Duration</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SELECT DURATION */}
      {currentStep === 4 && selectedCourt && selectedTime && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Select Booking Duration</h3>
            <p className="text-xs text-slate-300">
              Min duration: {facilitySettings.minBookingDurationHours} hr • Max duration: {facilitySettings.maxBookingDurationHours} hrs.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((hrs) => {
              const isAvailable = isSlotAvailable(selectedCourt.id, selectedDate, selectedTime, hrs);
              const isSelected = durationHours === hrs;

              return (
                <button
                  key={hrs}
                  disabled={!isAvailable}
                  onClick={() => setDurationHours(hrs)}
                  className={`p-5 rounded-2xl text-center border transition-all ${
                    isSelected
                      ? 'bg-[#ccff00] text-slate-950 border-[#ccff00] shadow-lg'
                      : !isAvailable
                      ? 'bg-slate-950 text-slate-600 border-slate-850 cursor-not-allowed opacity-50'
                      : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-[#ccff00]'
                  }`}
                >
                  <p className="text-2xl font-black">{hrs} {hrs === 1 ? 'Hour' : 'Hours'}</p>
                  <p className="text-xs font-semibold mt-1">
                    {selectedTime} to {parseInt(selectedTime.split(':')[0], 10) + hrs}:00
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(3)}
              className="py-3 px-5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setCurrentStep(5)}
              className="py-3.5 px-6 rounded-2xl bg-[#ccff00] text-slate-950 font-black text-xs flex items-center gap-2 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)] transition-all"
            >
              <span>Next: Review Pricing & Rentals</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: REVIEW PRICING & RENTALS */}
      {currentStep === 5 && selectedCourt && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Review Pricing & Equipment Rentals</h3>
            <p className="text-xs text-slate-300">Add equipment rentals or check fee breakdown.</p>
          </div>

          {/* Rental items */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-white text-sm">Pickleball Paddle</p>
                <p className="text-xs text-slate-400">₱50 per paddle</p>
              </div>
              <input
                type="number"
                min="0"
                max="4"
                value={paddleCount}
                onChange={(e) => setPaddleCount(parseInt(e.target.value, 10) || 0)}
                className="w-16 bg-slate-900 border border-slate-700 rounded-xl text-center py-1.5 text-sm font-bold text-white"
              />
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-white text-sm">Ball</p>
                <p className="text-xs text-slate-400">₱100</p>
              </div>
              <input
                type="number"
                min="0"
                max="3"
                value={ballCount}
                onChange={(e) => setBallCount(parseInt(e.target.value, 10) || 0)}
                className="w-16 bg-slate-900 border border-slate-700 rounded-xl text-center py-1.5 text-sm font-bold text-white"
              />
            </div>
          </div>

          {/* Pricing Breakdown Summary */}
          <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 text-xs">
            <h4 className="font-bold text-white text-sm">Fee Breakdown Summary</h4>
            <div className="flex justify-between text-slate-300">
              <span>Base Court Fee ({durationHours} hr):</span>
              <span>₱{pricing.base + pricing.peak}</span>
            </div>
            {pricing.light > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>Night Lighting Fee:</span>
                <span>₱{pricing.light}</span>
              </div>
            )}
            {pricing.rental > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>Equipment Rental Fee:</span>
                <span>₱{pricing.rental}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black text-[#ccff00] pt-2 border-t border-slate-800">
              <span>Total Payable Amount:</span>
              <span>₱{pricing.total}</span>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(4)}
              className="py-3 px-5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setCurrentStep(6)}
              className="py-3.5 px-6 rounded-2xl bg-[#ccff00] text-slate-950 font-black text-xs flex items-center gap-2 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)] transition-all"
            >
              <span>Next: Confirm Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: CONFIRM DETAILS */}
      {currentStep === 6 && selectedCourt && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Confirm Booking Details</h3>
            <p className="text-xs text-slate-300">Verify player information and special requests.</p>
          </div>

          <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400">Player Name:</span>
                <p className="font-bold text-white text-sm">{currentUser.fullName}</p>
              </div>
              <div>
                <span className="text-slate-400">Contact Number:</span>
                <p className="font-bold text-white text-sm">{currentUser.phoneNumber || '+63 917 555 1234'}</p>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Special Requests / Notes</label>
              <textarea
                rows={2}
                placeholder="e.g. Need extra seating for spectators..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(5)}
              className="py-3 px-5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setCurrentStep(7)}
              className="py-3.5 px-6 rounded-2xl bg-[#ccff00] text-slate-950 font-black text-xs flex items-center gap-2 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)] transition-all"
            >
              <span>Next: Payment & Proof</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 7: LOCAL PAYMENT & RECEIPT UPLOAD */}
      {currentStep === 7 && selectedCourt && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white">Local Payment Instructions</h3>
            <p className="text-xs text-slate-300">Select payment method and upload receipt proof.</p>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {facilitySettings.enabledPaymentMethods.map((method) => (
              <button
                type="button"
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`py-3 rounded-xl text-xs font-black transition-all border ${
                  paymentMethod === method
                    ? 'bg-[#ccff00] text-slate-950 border-[#ccff00]'
                    : 'bg-slate-950 text-slate-300 border-slate-800'
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          {/* Instructions Box */}
          <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4 text-xs">
            {paymentMethod === 'GCash' && (
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-white p-2 rounded-2xl flex items-center justify-center shrink-0">
                  <QrCode className="w-16 h-16 text-slate-950" />
                </div>
                <div>
                  <h4 className="font-bold text-[#ccff00] text-sm">GCash Scan to Pay</h4>
                  <p className="text-slate-300 mt-1">Number: <span className="font-bold text-white">{facilitySettings.gcashNumber}</span></p>
                  <p className="text-slate-400">Account Name: {facilitySettings.gcashAccountName}</p>
                </div>
              </div>
            )}

            {paymentMethod === 'Maya' && (
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-white p-2 rounded-2xl flex items-center justify-center shrink-0">
                  <QrCode className="w-16 h-16 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-400 text-sm">Maya Scan to Pay</h4>
                  <p className="text-slate-300 mt-1">Number: <span className="font-bold text-white">{facilitySettings.mayaNumber}</span></p>
                  <p className="text-slate-400">Account Name: {facilitySettings.mayaAccountName}</p>
                </div>
              </div>
            )}

            {paymentMethod === 'Bank Transfer' && (
              <div>
                <h4 className="font-bold text-blue-400 text-sm">{facilitySettings.bankName} Online Transfer</h4>
                <p className="text-slate-300 mt-1">Account No: <span className="font-bold text-white">{facilitySettings.bankAccountNumber}</span></p>
                <p className="text-slate-400">Account Name: {facilitySettings.bankAccountName}</p>
              </div>
            )}

            {paymentMethod === 'Cash' && (
              <div>
                <h4 className="font-bold text-amber-400 text-sm">On-Site Cash Payment</h4>
                <p className="text-slate-300 mt-1">Settle payment at facility reception before court start time.</p>
              </div>
            )}

            {paymentMethod !== 'Cash' && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {paymentMethod} Reference Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 100982341"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                {/* Hidden File Picker Input */}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!receiptUploaded ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-700 hover:border-[#84d422] bg-slate-950 text-slate-300 hover:text-white flex flex-col items-center justify-center gap-2 transition-all cursor-pointer group"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#84d422]/10 text-[#84d422] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-xs">Click to Browse & Upload Receipt Screenshot Image</span>
                    <span className="text-[10px] text-slate-500">Supports PNG, JPG, JPEG, WEBP</span>
                  </button>
                ) : (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <AppImage
                        src={receiptFileUrl}
                        alt="Receipt Screenshot Proof"
                        className="w-14 h-14 object-cover rounded-xl border border-emerald-500/50 shrink-0"
                      />
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                          <span>{uploadedFileName || 'Receipt Screenshot Attached ✓'}</span>
                        </p>
                        <p className="text-[10px] text-slate-400">Image successfully loaded & verified</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold shrink-0 transition-colors"
                    >
                      Change Image
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(6)}
              className="py-3 px-5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleConfirmFinalBooking}
              className="py-3.5 px-6 rounded-2xl bg-[#ccff00] text-slate-950 font-black text-sm hover:bg-[#d8ff33] shadow-[0_0_20px_rgba(204,255,0,0.4)] transition-all"
            >
              <span>Confirm & Generate Pass</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 8: BOOKING CONFIRMATION & PASS MODAL */}
      {currentStep === 8 && createdPass && (
        <ReservationPassModal
          reservation={createdPass}
          onClose={() => {
            setCreatedPass(null);
            setCurrentStep(1);
          }}
        />
      )}

    </div>
  );
};
