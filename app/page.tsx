'use client';

import React from 'react';
import { usePickle } from '../lib/store/pickleStore';
import { Sidebar } from '../components/Sidebar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ToastContainer } from '../components/common/ToastContainer';
import { HomeView } from '../components/home/HomeView';
import { CourtBookingView } from '../components/booking/CourtBookingView';
import { OpenPlayView } from '../components/openplay/OpenPlayView';
import { EventsView } from '../components/events/EventsView';
import { TournamentBracketView } from '../components/tournaments/TournamentBracketView';
import { LeaderboardView } from '../components/leaderboard/LeaderboardView';
import { ClubView } from '../components/clubs/ClubView';
import { ProfileView } from '../components/profile/ProfileView';
import { MyBookingsView } from '../components/booking/MyBookingsView';
import { AdminDashboardView } from '../components/admin/AdminDashboardView';
import { AuthGatewayView } from '../components/auth/AuthGatewayView';
import { Megaphone, ChevronRight } from 'lucide-react';

export default function Home() {
  const { currentUser, activeTab, announcements, setActiveTab, isAuthenticated, loadingAuth } = usePickle();

  const activeAnnouncement = announcements.find((a) => a.isActive);

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#090e12] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-10 h-10 border-4 border-[#84d422] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-300 font-extrabold tracking-wider uppercase">Verifying KVENZ PLACE Session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthGatewayView />;
  }

  const isAdmin = currentUser?.role === 'facility_admin';

  return (
    <div className="min-h-screen flex bg-[#090e12] text-slate-100 font-sans">
      
      {/* Toast Feedback Banner */}
      <ToastContainer />

      {/* Desktop Left Sidebar */}
      <Sidebar />

      {/* Main Content Area Container */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        
        {/* Top Navbar Header */}
        <Navbar />

        {/* Broadcast Announcement Bar */}
        {activeAnnouncement && (
          <div className="bg-gradient-to-r from-[#84d422]/20 via-[#84d422]/10 to-transparent border-b border-[#84d422]/20 py-2.5 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-between text-xs gap-4">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className="p-1 rounded bg-[#84d422] text-[#080c0f] font-black shrink-0">
                  <Megaphone className="w-3.5 h-3.5" />
                </span>
                <p className="font-semibold text-slate-100 truncate">
                  <span className="text-[#84d422] font-bold mr-1">{activeAnnouncement.title}:</span>
                  {activeAnnouncement.content}
                </p>
              </div>
              <button
                onClick={() => setActiveTab('events')}
                className="hidden sm:flex items-center gap-1 font-bold text-[#84d422] hover:underline shrink-0 text-xs"
              >
                <span>View Details</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Section View */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {(activeTab === 'home' || activeTab === 'dashboard' || activeTab === 'admin') && (
            isAdmin ? <AdminDashboardView initialTab="reservations" /> : <HomeView />
          )}
          {activeTab === 'courts' && (
            isAdmin ? <AdminDashboardView initialTab="courts" /> : <CourtBookingView />
          )}
          {activeTab === 'my_bookings' && <MyBookingsView />}
          {activeTab === 'openplay' && <OpenPlayView />}
          {activeTab === 'events' && <EventsView />}
          {activeTab === 'tournaments' && <TournamentBracketView />}
          {activeTab === 'leaderboard' && <LeaderboardView />}
          {activeTab === 'clubs' && <ClubView />}
          {activeTab === 'profile' && <ProfileView />}
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav />

    </div>
  );
}

