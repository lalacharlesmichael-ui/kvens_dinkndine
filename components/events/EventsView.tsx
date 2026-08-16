'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { EventType, FacilityEvent } from '../../lib/types';
import { Calendar, Clock, MapPin, Users, Plus, CheckCircle2, Trophy, Sparkles, Tag, UserPlus } from 'lucide-react';

export const EventsView: React.FC = () => {
  const { events, registerForEvent, createEvent, currentUser } = usePickle();

  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  // Form State
  const [title, setTitle] = useState<string>('');
  const [type, setType] = useState<EventType>('Social Play');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState<string>('09:00 AM - 11:00 AM');
  const [location, setLocation] = useState<string>('Court 1 - Championship Indoor');
  const [capacity, setCapacity] = useState<number>(20);
  const [registrationFee, setRegistrationFee] = useState<number>(200);
  const [coverImage, setCoverImage] = useState<string>(
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800'
  );

  const filteredEvents = events.filter((ev) => {
    if (typeFilter === 'All') return true;
    return ev.type.toLowerCase() === typeFilter.toLowerCase();
  });

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    createEvent({
      title,
      type,
      coverImage,
      description,
      organizer: currentUser.fullName,
      date,
      time,
      location,
      capacity,
      registrationFee,
    });
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-8">
      
      {/* Compact Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#111820] via-[#090e12] to-[#172330] border border-[#84d422]/30 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-400 text-xs font-bold border border-cyan-500/30">
              <Calendar className="w-3.5 h-3.5" />
              <span>FACILITY & COMMUNITY EVENTS HUB</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Pickleball <span className="text-[#84d422]">Events</span>
            </h1>
            <p className="text-xs text-slate-300">
              Register for coaching clinics, training sessions, social mixers, and exhibition matches.
            </p>
          </div>

          {currentUser.role === 'facility_admin' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="py-3 px-5 rounded-2xl bg-[#84d422] text-[#080c0f] font-extrabold text-xs flex items-center gap-2 hover:bg-[#96e62e] transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </button>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-400 mr-2">Filter Type:</span>
          {['All', 'Clinic', 'Coaching', 'Social Play', 'Club Event', 'Exhibition', 'Tournament'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter.toLowerCase() === t.toLowerCase()
                  ? 'bg-[#84d422] text-[#080c0f] font-extrabold shadow-md'
                  : 'bg-[#090e12] text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Events Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredEvents.map((ev) => {
          const isRegistered = ev.participants.some((p) => p.id === currentUser.id);
          const isFull = ev.registeredCount >= ev.capacity;

          return (
            <div
              key={ev.id}
              className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-xl hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              {/* Cover Image & Category Badge */}
              <div className="relative h-48 overflow-hidden group">
                <img
                  src={ev.coverImage}
                  alt={ev.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full bg-slate-950/80 text-[#ccff00] text-xs font-black border border-slate-700">
                    {ev.type}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <h3 className="text-xl font-black text-white">{ev.title}</h3>
                    <p className="text-xs text-slate-300 font-medium">Organizer: {ev.organizer}</p>
                  </div>
                  <span className="text-lg font-black text-[#ccff00] bg-slate-950/90 px-3 py-1 rounded-xl border border-slate-800">
                    ₱{ev.registrationFee}
                  </span>
                </div>
              </div>

              {/* Event Content Details */}
              <div className="p-6 space-y-4">
                
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                  {ev.description}
                </p>

                <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-850 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Calendar className="w-4 h-4 text-[#ccff00]" />
                    <span>{ev.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{ev.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <MapPin className="w-4 h-4 text-[#ccff00]" />
                    <span>{ev.location}</span>
                  </div>
                </div>

                {/* Capacity Counter */}
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">Capacity & Spots:</span>
                  <span className="text-slate-200">{ev.registeredCount} / {ev.capacity} Registered</span>
                </div>

                {/* Action Button */}
                <div>
                  {isRegistered ? (
                    <div className="py-3 px-4 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 border border-emerald-500/30">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Registered for Event ✓</span>
                    </div>
                  ) : (
                    <button
                      disabled={isFull}
                      onClick={() => registerForEvent(ev.id)}
                      className={`w-full py-3.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all ${
                        isFull
                          ? 'bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed'
                          : 'bg-[#ccff00] text-slate-950 hover:bg-[#d8ff33] shadow-[0_0_15px_rgba(204,255,0,0.3)]'
                      }`}
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{isFull ? 'Event Fully Booked' : 'Register for Event'}</span>
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* Host New Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-white space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Host New Event</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Masterclass Dinking Clinic"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as EventType)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="Social Play">Social Play</option>
                    <option value="Training">Training</option>
                    <option value="Coaching">Coaching</option>
                    <option value="Club Activity">Club Activity</option>
                    <option value="Community Event">Community Event</option>
                    <option value="Exhibition Match">Exhibition Match</option>
                    <option value="Tournament">Tournament</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Fee (₱)</label>
                  <input
                    type="number"
                    value={registrationFee}
                    onChange={(e) => setRegistrationFee(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Capacity</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
