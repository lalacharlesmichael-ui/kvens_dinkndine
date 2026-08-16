'use client';

import React, { useState, useEffect } from 'react';
import { usePickle } from '../lib/store/pickleStore';
import { UserRole } from '../lib/types';
import { Logo } from './common/Logo';
import {
  Calendar,
  Users,
  Trophy,
  Award,
  ShieldCheck,
  User,
  Bell,
  Menu,
  X,
  Sparkles,
  Search,
  SlidersHorizontal,
  CalendarDays,
  Zap,
} from 'lucide-react';

import { AuthModal } from './auth/AuthModal';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    logout,
    isAuthenticated,
    activeTab,
    setActiveTab,
    notifications,
    markNotificationRead,
    clearNotifications,
    courts,
    tournaments,
    openPlaySessions,
    clubs,
    events,
    playerRankings,
    reservations,
  } = usePickle();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Listen for Cmd+K or Ctrl+K shortcut to open quick search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { id: 'courts', label: 'Court Booking', icon: Calendar },
    { id: 'openplay', label: 'Open Play', icon: Users },
    { id: 'events', label: 'Events & Coaching', icon: CalendarDays },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'leaderboard', label: 'Rankings', icon: Award },
    { id: 'clubs', label: 'Clubs', icon: Sparkles },
    { id: 'profile', label: 'My Profile', icon: User },
    ...(currentUser.role === 'facility_admin'
      ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldCheck, isSpecial: true }]
      : []),
  ];

  // Comprehensive Search Filters across all facility data
  const query = searchQuery.trim().toLowerCase();

  const filteredCourts = query
    ? courts.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.surfaceType.toLowerCase().includes(query) ||
          c.type.toLowerCase().includes(query) ||
          c.status.toLowerCase().includes(query)
      )
    : [];

  const filteredTourneys = query
    ? tournaments.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.venue.toLowerCase().includes(query) ||
          t.format.toLowerCase().includes(query) ||
          t.categories.some((cat) => cat.toLowerCase().includes(query))
      )
    : [];

  const filteredSessions = query
    ? openPlaySessions.filter(
        (s) =>
          s.title.toLowerCase().includes(query) ||
          s.courtName.toLowerCase().includes(query) ||
          s.skillLevel.toLowerCase().includes(query)
      )
    : [];

  const filteredEvents = query
    ? events.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.location.toLowerCase().includes(query) ||
          e.type.toLowerCase().includes(query)
      )
    : [];

  const filteredClubs = query
    ? clubs.filter(
        (cl) =>
          cl.name.toLowerCase().includes(query) ||
          cl.locationBarangay.toLowerCase().includes(query) ||
          cl.description.toLowerCase().includes(query)
      )
    : [];

  const filteredPlayers = query
    ? playerRankings.filter(
        (p) =>
          p.playerName.toLowerCase().includes(query) ||
          p.skillLevel.toLowerCase().includes(query) ||
          (p.clubName && p.clubName.toLowerCase().includes(query))
      )
    : [];

  const filteredBookings = query
    ? reservations.filter(
        (r) =>
          r.bookingId.toLowerCase().includes(query) ||
          r.checkInCode.toLowerCase().includes(query) ||
          r.courtName.toLowerCase().includes(query) ||
          r.userName.toLowerCase().includes(query)
      )
    : [];

  const totalResultsCount =
    filteredCourts.length +
    filteredTourneys.length +
    filteredSessions.length +
    filteredEvents.length +
    filteredClubs.length +
    filteredPlayers.length +
    filteredBookings.length;

  return (
    <header className="sticky top-0 z-50 bg-[#090e12]/90 backdrop-blur-xl border-b border-[#84d422]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Official Brand Logo (Visible on Mobile/Tablet when Sidebar is hidden) */}
          <div className="lg:hidden">
            <Logo size="md" onClick={() => setActiveTab('home')} />
          </div>

          {/* Desktop Active Section Title Breadcrumb */}
          <div className="hidden lg:flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#84d422] shadow-[0_0_10px_rgba(132,212,34,0.8)] animate-pulse" />
            <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
              {activeTab === 'home' && 'Dashboard Overview'}
              {activeTab === 'courts' && 'Court Booking'}
              {activeTab === 'openplay' && 'Open Play Rotations'}
              {activeTab === 'events' && 'Events & Coaching'}
              {activeTab === 'tournaments' && 'Tournaments & Brackets'}
              {activeTab === 'clubs' && 'Pickleball Clubs'}
              {activeTab === 'leaderboard' && 'Community Rankings'}
              {activeTab === 'profile' && 'My Profile'}
              {activeTab === 'admin' && 'Facility Admin Panel'}
            </h2>
          </div>

          {/* Right Action Bar (Search + Notif + Avatar) */}
          <div className="flex items-center gap-3 ml-auto">
            
            {/* Quick Search Button */}
            <button
              onClick={() => setShowSearchModal(true)}
              className="p-2.5 rounded-xl bg-[#111820] text-slate-300 hover:text-white hover:border-[#84d422]/40 transition-colors border border-slate-800 flex items-center gap-2 text-xs font-medium"
              title="Quick Search (Courts, Tournaments, Open Play, Players)"
            >
              <Search className="w-4 h-4 text-[#84d422]" />
              <span className="hidden sm:inline text-slate-400">Search...</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-slate-900 text-slate-400 rounded border border-slate-800">
                ⌘K
              </kbd>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifModal(!showNotifModal)}
                aria-label="View notifications"
                className="p-2.5 rounded-xl bg-[#111820] text-slate-300 hover:text-white hover:bg-[#172330] transition-colors relative border border-slate-800"
              >
                <Bell className="w-5 h-5 text-slate-300" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#facc15] text-slate-950 text-[10px] font-extrabold flex items-center justify-center shadow-lg animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popup Dropdown */}
              {showNotifModal && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#111820] rounded-2xl border border-[#84d422]/30 shadow-2xl z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#84d422]" />
                      <h4 className="font-bold text-slate-100 text-sm">Activity & Notifications</h4>
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearNotifications}
                        className="text-xs text-slate-400 hover:text-rose-400 transition-colors font-medium"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto mt-3 space-y-2.5">
                    {notifications.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 py-6">
                        No new notifications right now.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                            n.read
                              ? 'bg-slate-950/40 border-slate-800 text-slate-400'
                              : 'bg-[#172330] border-[#84d422]/40 text-slate-100 font-medium'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-[#84d422] text-xs">{n.title}</span>
                            <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                          </div>
                          <p className="leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sign In / Register Modal Trigger Button */}
            {!isAuthenticated && (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
                className="py-2 px-3.5 rounded-xl bg-[#84d422]/15 text-[#84d422] hover:bg-[#84d422] hover:text-slate-950 transition-all border border-[#84d422]/30 text-xs font-black flex items-center gap-1.5 shrink-0"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </button>
            )}

            {/* User Profile / Admin Badge Button */}
            <button
              onClick={() => setActiveTab(currentUser.role === 'facility_admin' ? 'admin' : 'profile')}
              aria-label="Open profile or admin dashboard"
              className={`flex items-center gap-2.5 p-1.5 pl-2 rounded-xl border transition-colors ${
                currentUser.role === 'facility_admin'
                  ? 'bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/60'
                  : 'bg-[#111820] border-slate-800 hover:border-[#84d422]/50'
              }`}
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className={`w-8 h-8 rounded-lg object-cover ring-2 ${
                  currentUser.role === 'facility_admin' ? 'ring-emerald-400' : 'ring-[#84d422]/40'
                }`}
              />
              <div className="hidden md:block text-left pr-1">
                <p className="text-xs font-bold text-white line-clamp-1">{currentUser.fullName}</p>
                <p className={`text-[10px] font-black uppercase flex items-center gap-1 ${
                  currentUser.role === 'facility_admin' ? 'text-emerald-400' : 'text-[#facc15]'
                }`}>
                  {currentUser.role === 'facility_admin' ? (
                    <span>SYSTEM ADMIN</span>
                  ) : (
                    <span>Skill: {currentUser.skillLevel}</span>
                  )}
                </p>
              </div>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2.5 rounded-xl bg-[#111820] text-slate-300 hover:text-white border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#090e12] border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          
          {/* Mobile Profile & Logout */}
          <div className="p-3 bg-[#111820] rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className="w-8 h-8 rounded-lg object-cover ring-2 ring-[#84d422]/40"
              />
              <div>
                <p className="text-xs font-bold text-white line-clamp-1">{currentUser.fullName}</p>
                <p className="text-[10px] text-[#84d422] font-extrabold uppercase">{currentUser.role.replace('_', ' ')}</p>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              className="py-1.5 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all"
            >
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#84d422] text-[#080c0f] font-extrabold'
                      : item.isSpecial
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-[#111820] text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Search Modal Popover */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-16 px-4">
          <div className="bg-[#111820] border border-[#84d422]/40 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#84d422]" />
                <h3 className="font-extrabold text-white text-base">Quick Search KVENZ PLACE</h3>
              </div>
              <button
                onClick={() => setShowSearchModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-[#84d422]" />
              <input
                type="text"
                autoFocus
                placeholder="Search courts, tournaments, open play, events, clubs, players, bookings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#090e12] border border-slate-700 rounded-2xl pl-11 pr-10 py-3 text-sm text-white focus:outline-none focus:border-[#84d422]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-white p-0.5 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto space-y-4 pt-1 pr-1">
              {query === '' ? (
                <div className="text-center py-8 text-xs text-slate-400 space-y-3">
                  <p>Search facility courts, tournaments, open play rotations, events, clubs, or players.</p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <button
                      onClick={() => {
                        setActiveTab('courts');
                        setShowSearchModal(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[#84d422] font-semibold text-xs hover:border-[#84d422]/50"
                    >
                      Courts
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('openplay');
                        setShowSearchModal(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 font-semibold text-xs hover:border-cyan-400/50"
                    >
                      Open Play
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('tournaments');
                        setShowSearchModal(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[#facc15] font-semibold text-xs hover:border-[#facc15]/50"
                    >
                      Tournaments
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('clubs');
                        setShowSearchModal(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-purple-400 font-semibold text-xs hover:border-purple-400/50"
                    >
                      Clubs
                    </button>
                  </div>
                </div>
              ) : totalResultsCount === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 space-y-3">
                  <p className="text-slate-300 font-bold">No items found matching "{searchQuery}"</p>
                  <p className="text-[11px] text-slate-500">Try searching for court names, skill levels, tournament categories, or player names.</p>
                  <div className="flex justify-center gap-2 pt-2">
                    <button
                      onClick={() => setSearchQuery('')}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs"
                    >
                      Clear Search Query
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Courts */}
                  {filteredCourts.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-[#84d422] uppercase tracking-wider mb-2">
                        Courts ({filteredCourts.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredCourts.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => {
                              setActiveTab('courts');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div>
                              <p className="font-bold text-white">{c.name}</p>
                              <p className="text-[10px] text-slate-400">{c.surfaceType} • {c.type}</p>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-[#84d422] block">₱{c.hourlyRate}/hr</span>
                              <span className="text-[10px] uppercase font-bold text-slate-400">{c.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Open Play Sessions */}
                  {filteredSessions.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider mb-2">
                        Open Play Rotations ({filteredSessions.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredSessions.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => {
                              setActiveTab('openplay');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div>
                              <p className="font-bold text-white">{s.title}</p>
                              <p className="text-[10px] text-slate-400">{s.courtName} • {s.sessionDate}</p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">
                              {s.skillLevel}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tournaments */}
                  {filteredTourneys.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-[#facc15] uppercase tracking-wider mb-2">
                        Tournaments ({filteredTourneys.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredTourneys.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => {
                              setActiveTab('tournaments');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div>
                              <p className="font-bold text-white">{t.name}</p>
                              <p className="text-[10px] text-slate-400">{t.venue} • {t.format}</p>
                            </div>
                            <span className="text-[#facc15] font-bold text-xs">{t.startDate}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Events & Coaching */}
                  {filteredEvents.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-purple-400 uppercase tracking-wider mb-2">
                        Events & Coaching ({filteredEvents.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredEvents.map((ev) => (
                          <div
                            key={ev.id}
                            onClick={() => {
                              setActiveTab('events');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div>
                              <p className="font-bold text-white">{ev.title}</p>
                              <p className="text-[10px] text-slate-400">{ev.type} • {ev.date}</p>
                            </div>
                            <span className="text-slate-300 font-bold text-xs">{ev.location}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Clubs */}
                  {filteredClubs.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider mb-2">
                        Pickleball Clubs ({filteredClubs.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredClubs.map((cl) => (
                          <div
                            key={cl.id}
                            onClick={() => {
                              setActiveTab('clubs');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <img src={cl.logoUrl} alt={cl.name} className="w-7 h-7 rounded-lg object-cover" />
                              <div>
                                <p className="font-bold text-white">{cl.name}</p>
                                <p className="text-[10px] text-slate-400">{cl.locationBarangay}</p>
                              </div>
                            </div>
                            <span className="text-slate-400 text-[10px] font-semibold">{cl.memberCount} Members</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Players & Rankings */}
                  {filteredPlayers.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider mb-2">
                        Players & Rankings ({filteredPlayers.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredPlayers.map((p) => (
                          <div
                            key={p.playerId}
                            onClick={() => {
                              setActiveTab('leaderboard');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <img src={p.avatarUrl} alt={p.playerName} className="w-7 h-7 rounded-lg object-cover" />
                              <div>
                                <p className="font-bold text-white">{p.playerName}</p>
                                <p className="text-[10px] text-slate-400">{p.skillLevel} • {p.clubName}</p>
                              </div>
                            </div>
                            <span className="text-[#facc15] font-black text-xs">Rating: {p.rating}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Bookings / Reservations */}
                  {filteredBookings.length > 0 && (
                    <div>
                      <p className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider mb-2">
                        Bookings & Reservations ({filteredBookings.length})
                      </p>
                      <div className="space-y-1.5">
                        {filteredBookings.map((r) => (
                          <div
                            key={r.id}
                            onClick={() => {
                              setActiveTab(currentUser.role === 'facility_admin' ? 'admin' : 'my_bookings');
                              setShowSearchModal(false);
                            }}
                            className="p-3 rounded-xl bg-[#090e12] hover:bg-[#172330] cursor-pointer flex items-center justify-between text-xs text-white border border-slate-800 transition-colors"
                          >
                            <div>
                              <p className="font-mono font-bold text-[#84d422]">{r.bookingId} ({r.checkInCode})</p>
                              <p className="text-[10px] text-slate-400">{r.courtName} • {r.reservationDate} ({r.startTime})</p>
                            </div>
                            <span className="font-bold text-white">₱{r.totalAmount}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal (Login / Register) */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </header>
  );
};

