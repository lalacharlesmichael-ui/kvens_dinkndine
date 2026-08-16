'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  Court,
  Reservation,
  PaymentProof,
  OpenPlaySession,
  MatchmakingRequest,
  MatchResult,
  Tournament,
  TournamentMatch,
  TournamentTeam,
  Club,
  ClubMember,
  Announcement,
  AppNotification,
  FacilitySettings,
  UserRole,
  AuditLogEvent,
  BookingStatus,
  PaymentStatus,
  FacilityEvent,
  PlayerRanking,
  AchievementId,
} from '../types';

import { supabase, isSupabaseConfigured } from '../supabase/client';
import {
  DEFAULT_AVATAR,
  DEFAULT_COURT_IMAGE,
  DbPayload,
  DbRow,
  createClientId,
  getNumber,
  getString,
  getStringArray,
  isUuid,
  mapAnnouncement,
  mapAuditLog,
  mapClub,
  mapCourt,
  mapFacilityEvent,
  mapFacilitySettings,
  mapMatchResult,
  mapMatchmakingRequest,
  mapOpenPlaySession,
  mapPaymentProof,
  mapProfile,
  mapReservation,
  mapTournament,
  slugify,
} from '../supabase/records';

interface PickleContextType {
  currentUser: UserProfile;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  loadingAuth: boolean;
  switchRole: (role: UserRole) => void;
  logout: () => void;

  courts: Court[];
  reservations: Reservation[];
  paymentProofs: PaymentProof[];
  openPlaySessions: OpenPlaySession[];
  matchmakingRequests: MatchmakingRequest[];
  matchResults: MatchResult[];
  tournaments: Tournament[];
  clubs: Club[];
  events: FacilityEvent[];
  announcements: Announcement[];
  notifications: AppNotification[];
  auditLogs: AuditLogEvent[];
  facilitySettings: FacilitySettings;
  playerRankings: PlayerRanking[];
  activeTab: string;
  setActiveTab: (tab: string) => void;

  calculateCompatibility: (candidate: UserProfile) => number;
  isSlotAvailable: (courtId: string, date: string, startTime: string, durationHours: number) => boolean;

  addReservation: (res: Omit<Reservation, 'id' | 'bookingId' | 'createdAt' | 'checkInCode' | 'bookingStatus' | 'paymentStatus'>) => Reservation;
  uploadPaymentProof: (reservationId: string, receiptUrl: string, refNo: string, amount: number) => void;
  verifyPaymentProof: (proofId: string, approved: boolean, reason?: string) => void;
  checkInReservation: (codeOrId: string) => boolean;
  cancelReservation: (id: string) => void;

  joinOpenPlay: (sessionId: string, category?: string) => boolean;
  leaveOpenPlay: (sessionId: string) => void;
  joinOpenPlayWaitlist: (sessionId: string) => boolean;
  invitePlayerToOpenPlay: (sessionId: string, playerName: string) => void;
  createOpenPlaySession: (session: Omit<OpenPlaySession, 'id' | 'currentPlayers' | 'participantIds' | 'participantAvatars' | 'waitlistIds' | 'waitlistAvatars' | 'status'>) => void;
  cancelOpenPlaySession: (sessionId: string) => void;
  adminRemovePlayerFromOpenPlay: (sessionId: string, userId: string) => void;
  adminAddPlayerToOpenPlay: (sessionId: string, user: { id: string; name: string; avatar: string }) => void;

  createMatchmakingRequest: (req: Omit<MatchmakingRequest, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'skillLevel' | 'creatorLevel' | 'status' | 'applicants'>) => void;
  applyToMatchmaking: (requestId: string) => void;
  cancelMatchRequest: (requestId: string) => void;

  registerForEvent: (eventId: string) => void;
  createEvent: (event: Omit<FacilityEvent, 'id' | 'registeredCount' | 'participants' | 'registrationStatus'>) => void;

  submitMatchResult: (result: Omit<MatchResult, 'id' | 'verified' | 'submittedBy'>) => void;

  // Tournament
  updateTournamentMatchScore: (tournamentId: string, matchId: string, score1: number, score2: number) => void;
  assignMatchToCourt: (tournamentId: string, matchId: string, courtId: string, courtName: string, scheduledTime: string) => boolean;
  registerTeamForTournament: (tournamentId: string, team: Omit<TournamentTeam, 'id' | 'registeredAt'>) => void;
  updateTeamRegistrationStatus: (tournamentId: string, teamId: string, status: TournamentTeam['registrationStatus']) => void;
  createTournament: (tournament: Omit<Tournament, 'id' | 'registeredTeamsCount' | 'registeredTeams' | 'teams' | 'matches' | 'status'>) => void;
  addCustomCategory: (categoryName: string) => void;
  generateBrackets: (tournamentId: string) => void;

  // Clubs
  toggleJoinClub: (clubId: string) => void;
  approveClubMember: (clubId: string, userId: string) => void;
  createClub: (club: Omit<Club, 'id' | 'memberCount' | 'members' | 'slug' | 'pendingRequests' | 'events' | 'tournaments'>) => void;

  // Profile & Achievements
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  awardAchievement: (userId: string, achievementId: AchievementId) => void;

  updateCourtStatus: (courtId: string, statusOrData: Court['status'] | Partial<Omit<Court, 'id'>>, hourlyRate?: number, peakHourlyRate?: number, imageUrl?: string) => void;
  updateFacilitySettings: (settings: Partial<FacilitySettings>) => void;
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'date'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  addNotification: (title: string, message: string, type?: AppNotification['type']) => void;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const INITIAL_USER: UserProfile = {
  id: 'user-player-1',
  fullName: 'Coach Marco Santos',
  username: 'marco_dinkmaster',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  phoneNumber: '+63 917 555 1234',
  gender: 'Male',
  ageRange: '30-39',
  skillLevel: 'Intermediate',
  playingLevel: 4.2,
  preferredFormat: 'Doubles',
  preferredHand: 'Right',
  locationBarangay: 'Barangay San Antonio',
  bio: 'Pickleball enthusiast & certified Intermediate player. Love fast kitchen battles and unforced error-free games!',
  availability: { weekdays: ['Evening (5 PM - 9 PM)'], weekends: ['Morning (7 AM - 11 AM)', 'Afternoon (2 PM - 6 PM)'] },
  role: 'player',
  clubName: 'Metro Manila Picklers',
  isVerifiedPlayer: true,
  matchesPlayed: 48,
  matchesWon: 34,
  duprRating: 4.2,
  achievements: ['first_booking', 'matches_50', 'community_player'],
  createdAt: '2025-01-15',
};

const INITIAL_COURTS: Court[] = [
  { id: 'court-1', number: 1, name: 'Court 1 ', surfaceType: 'Pro Cushion Acrylic', type: 'Indoor', hourlyRate: 400, peakHourlyRate: 550, lightingFee: 50, imageUrl: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=800', status: 'active', currentOccupancyStatus: 'AVAILABLE', operatingSchedule: '06:00 - 22:00', description: 'Air-conditioned premium indoor court.', features: ['Air Conditioned', 'Tournament Net', 'Spectator Seating'] },
  { id: 'court-2', number: 2, name: 'Court 2 ', surfaceType: 'Flex-Grid Polymer', type: 'Covered', hourlyRate: 350, peakHourlyRate: 480, lightingFee: 40, imageUrl: 'https://images.unsplash.com/photo-1626248801379-51a0748a5f96?auto=format&fit=crop&q=80&w=800', status: 'active', currentOccupancyStatus: 'OCCUPIED', operatingSchedule: '06:00 - 22:00', description: 'Covered court with rain roof.', features: ['Rain Roof', 'High Power Lights', 'Sound System'] },
  { id: 'court-3', number: 3, name: 'Court 3 ', surfaceType: 'Outdoor Hardcourt', type: 'Outdoor', hourlyRate: 300, peakHourlyRate: 420, lightingFee: 50, imageUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&q=80&w=800', status: 'active', currentOccupancyStatus: 'AVAILABLE', operatingSchedule: '06:00 - 22:00', description: 'Open air court.', features: ['Night Floodlights', 'Bench Seating', 'Hydration Station'] },
  { id: 'court-4', number: 4, name: 'Court 4 ', surfaceType: 'Outdoor Hardcourt', type: 'Outdoor', hourlyRate: 300, peakHourlyRate: 420, lightingFee: 50, imageUrl: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&q=80&w=800', status: 'maintenance', currentOccupancyStatus: 'MAINTENANCE', operatingSchedule: '06:00 - 22:00', description: 'Outdoor practice court.', features: ['Drill Markings', 'Shade Canopy'] },
];

const INITIAL_CLUBS: Club[] = [
  {
    id: 'club-1',
    name: 'Metro Manila Picklers',
    slug: 'metro-manila-picklers',
    description: 'The largest and most competitive pickleball club in Metro Manila. Open to all skill levels!',
    logoUrl: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?auto=format&fit=crop&q=80&w=200',
    bannerUrl: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=800',
    ownerName: 'Coach Marco Santos',
    locationBarangay: 'Barangay San Antonio',
    foundedDate: '2024-03-15',
    skillFocus: 'Intermediate',
    memberCount: 48,
    members: [
      { id: 'user-player-1', name: 'Coach Marco Santos', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150', role: 'Owner', skillLevel: 'Intermediate', status: 'active', joinedAt: '2024-03-15' },
      { id: 'u-2', name: 'David Tan', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', role: 'Admin', skillLevel: 'Intermediate', status: 'active', joinedAt: '2024-04-01' },
      { id: 'u-3', name: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150', role: 'Member', skillLevel: 'Intermediate', status: 'active', joinedAt: '2024-05-10' },
    ],
    pendingRequests: [
      { userId: 'u-req-1', name: 'Jonathan Cruz', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150', requestedAt: '2026-08-13' },
    ],
    requiresApproval: true,
    isJoined: true,
    events: [],
    tournaments: [],
  },
  {
    id: 'club-2',
    name: 'Quezon City Dink Kings',
    slug: 'qc-dink-kings',
    description: 'QC-based casual community club. Beginner-friendly weekly open play every Sunday morning!',
    logoUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=200',
    bannerUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800',
    ownerName: 'Coach Liza Reyes',
    locationBarangay: 'Barangay Batasan Hills',
    foundedDate: '2025-01-10',
    skillFocus: 'Beginner',
    memberCount: 22,
    members: [
      { id: 'u-liza', name: 'Coach Liza Reyes', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150', role: 'Owner', skillLevel: 'Intermediate', status: 'active', joinedAt: '2025-01-10' },
    ],
    pendingRequests: [],
    requiresApproval: false,
    isJoined: false,
    events: [],
    tournaments: [],
  },
  {
    id: 'club-3',
    name: 'BGC Elite Picklers',
    slug: 'bgc-elite-picklers',
    description: 'Competitive advanced-level pickleball club based in BGC. Invitation-based membership for serious competitors.',
    logoUrl: 'https://images.unsplash.com/photo-1569546954675-e3a62edf6780?auto=format&fit=crop&q=80&w=200',
    bannerUrl: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&q=80&w=800',
    ownerName: 'Gabriel Lim',
    locationBarangay: 'BGC Taguig',
    foundedDate: '2023-11-01',
    skillFocus: 'Advanced',
    memberCount: 15,
    members: [
      { id: 'u-gab', name: 'Gabriel Lim', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150', role: 'Owner', skillLevel: 'Advanced', status: 'active', joinedAt: '2023-11-01' },
    ],
    pendingRequests: [],
    requiresApproval: true,
    isJoined: false,
    events: [],
    tournaments: [],
  },
];

const INITIAL_RANKINGS: PlayerRanking[] = [
  { playerId: 'u-gab', playerName: 'Gabriel "Viper" Lim', avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150', skillLevel: 'Advanced', clubName: 'BGC Elite Picklers', locationBarangay: 'BGC Taguig', rating: 4.8, wins: 52, losses: 12, matchesPlayed: 64, winRate: 81, isPlayerOfWeek: true },
  { playerId: 'user-player-1', playerName: 'Coach Marco Santos', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150', skillLevel: 'Intermediate', clubName: 'Metro Manila Picklers', locationBarangay: 'Barangay San Antonio', rating: 4.2, wins: 34, losses: 14, matchesPlayed: 48, winRate: 71 },
  { playerId: 'u-liza', playerName: 'Coach Liza Reyes', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150', skillLevel: 'Intermediate', clubName: 'QC Dink Kings', locationBarangay: 'Batasan Hills', rating: 4.1, wins: 38, losses: 12, matchesPlayed: 50, winRate: 76 },
  { playerId: 'u-2', playerName: 'David Tan', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', skillLevel: 'Intermediate', clubName: 'Metro Manila Picklers', locationBarangay: 'Barangay San Antonio', rating: 3.9, wins: 28, losses: 14, matchesPlayed: 42, winRate: 67 },
  { playerId: 'u-3', playerName: 'Elena Rostova', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150', skillLevel: 'Novice', clubName: 'Metro Manila Picklers', locationBarangay: 'Kapitolyo', rating: 3.7, wins: 22, losses: 16, matchesPlayed: 38, winRate: 58 },
];

const INITIAL_TOURNAMENT: Tournament = {
  id: 'tour-1',
  name: 'KVENZ PLACE Metro Open 2026',
  description: 'The premier open pickleball tournament! 5 categories, single elimination bracket, ₱25K cash prize.',
  coverImage: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=1200',
  startDate: '2026-09-05',
  endDate: '2026-09-07',
  registrationDeadline: '2026-08-31',
  venue: 'KVENZ PLACE Pickleball Court',
  categories: ["Men's Doubles", "Women's Doubles", 'Mixed Doubles', "Men's Singles", "Women's Singles"],
  format: 'Single Elimination',
  maxTeams: 8,
  registeredTeamsCount: 8,
  registeredTeams: ['Dink Kings', 'Viper Volleys', 'Kitchen Masters', 'Smash Sisters', 'Spin Doctors', 'Net Ninjas', 'Power Picklers', 'Court Commandos'],
  teams: [
    { id: 'team-1', tournamentId: 'tour-1', teamName: 'Dink Kings', category: "Men's Doubles", format: 'Doubles', playerA: { id: 'user-player-1', name: 'Marco Santos', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150' }, playerB: { id: 'u-2', name: 'David Tan', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150' }, registrationStatus: 'Verified', entryFee: 600, registeredAt: '2026-08-10' },
    { id: 'team-2', tournamentId: 'tour-1', teamName: 'Viper Volleys', category: "Men's Doubles", format: 'Doubles', playerA: { id: 'u-gab', name: 'Gabriel Lim', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150' }, playerB: { id: 'u-5', name: 'Rene Ramos', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150' }, registrationStatus: 'Verified', entryFee: 600, registeredAt: '2026-08-11' },
    { id: 'team-3', tournamentId: 'tour-1', teamName: 'Kitchen Masters', category: "Women's Doubles", format: 'Doubles', playerA: { id: 'u-liza', name: 'Coach Liza Reyes', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150' }, playerB: { id: 'u-3', name: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150' }, registrationStatus: 'Verified', entryFee: 600, registeredAt: '2026-08-12' },
    { id: 'team-4', tournamentId: 'tour-1', teamName: 'Smash Sisters', category: "Women's Doubles", format: 'Doubles', playerA: { id: 'u-pat', name: 'Patricia Cruz', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150' }, playerB: { id: 'u-jen', name: 'Jenny Dela Rosa', avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&q=80&w=150' }, registrationStatus: 'Payment Required', entryFee: 600, registeredAt: '2026-08-13' },
  ],
  entryFee: 600,
  prizePool: 25000,
  prizeInfo: '₱25,000 Total Purse — 1st: ₱15,000 · 2nd: ₱7,000 · 3rd: ₱3,000 + Trophies',
  organizer: 'KVENZ PLACE & Metro Manila Picklers',
  status: 'ongoing',
  matches: [
    { id: 'm1', round: 1, matchNumber: 1, player1: 'Dink Kings', player2: 'Court Commandos', score1: 11, score2: 6, winner: 'Dink Kings', status: 'completed', scheduledTime: '2026-09-05 09:00 AM', courtId: 'court-1', courtName: 'Court 1' },
    { id: 'm2', round: 1, matchNumber: 2, player1: 'Viper Volleys', player2: 'Power Picklers', score1: 11, score2: 9, winner: 'Viper Volleys', status: 'completed', scheduledTime: '2026-09-05 09:00 AM', courtId: 'court-2', courtName: 'Court 2' },
    { id: 'm3', round: 1, matchNumber: 3, player1: 'Kitchen Masters', player2: 'Net Ninjas', score1: 11, score2: 7, winner: 'Kitchen Masters', status: 'completed', scheduledTime: '2026-09-05 10:00 AM', courtId: 'court-1', courtName: 'Court 1' },
    { id: 'm4', round: 1, matchNumber: 4, player1: 'Smash Sisters', player2: 'Spin Doctors', score1: 8, score2: 11, winner: 'Spin Doctors', status: 'completed', scheduledTime: '2026-09-05 10:00 AM', courtId: 'court-2', courtName: 'Court 2' },
    { id: 'm5', round: 2, matchNumber: 1, player1: 'Dink Kings', player2: 'Viper Volleys', score1: 11, score2: 8, winner: 'Dink Kings', status: 'completed', scheduledTime: '2026-09-06 02:00 PM', courtId: 'court-1', courtName: 'Court 1' },
    { id: 'm6', round: 2, matchNumber: 2, player1: 'Kitchen Masters', player2: 'Spin Doctors', score1: 11, score2: 9, winner: 'Kitchen Masters', status: 'completed', scheduledTime: '2026-09-06 03:30 PM', courtId: 'court-2', courtName: 'Court 2' },
    { id: 'm7', round: 3, matchNumber: 1, player1: 'Dink Kings', player2: 'Kitchen Masters', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' },
  ],
  rules: ['Standard USAPA rules apply', 'Best of 3 sets to 11 points (win by 2)', 'Official Franklin X-40 ball used'],
};

const INITIAL_SETTINGS: FacilitySettings = {
  facilityName: 'KVENZ PLACE Pickleball Court',
  address: '123 Sports Complex Way, Barangay San Antonio, Metro City',
  contactPhone: '+63 917 888 7425',
  gcashNumber: '0917-888-7425',
  gcashAccountName: 'KVENZ PLACE PICKLEBALL COURT INC',
  mayaNumber: '0917-888-7425',
  mayaAccountName: 'KVENZ PLACE PICKLEBALL COURT INC',
  bankName: 'BDO Unibank',
  bankAccountNumber: '0012-3456-7890',
  bankAccountName: 'KVENZ PLACE PICKLEBALL COURT CORP',
  openingTime: '06:00',
  closingTime: '22:00',
  peakStartTime: '17:00',
  peakEndTime: '21:00',
  minBookingDurationHours: 1,
  maxBookingDurationHours: 4,
  advanceBookingDays: 14,
  cancellationGraceHours: 24,
  checkInGraceMinutes: 15,
  baseHourlyRate: 350,
  peakMultiplier: 1.3,
  enabledPaymentMethods: ['GCash', 'Maya', 'Bank Transfer', 'Cash'],
  cancellationPolicy: 'Full refund if cancelled 24+ hours prior.',
  tournamentCategories: ["Men's Singles", "Women's Singles", "Men's Doubles", "Women's Doubles", 'Mixed Doubles', 'Juniors U18', 'Seniors 50+'],
  achievementsEnabled: true,
};

// ─── Context ──────────────────────────────────────────────────────────────────

const PickleContext = createContext<PickleContextType | undefined>(undefined);

const reportSupabaseError = (label: string, error: unknown) => {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = String((error as { message: unknown }).message);
    const details = 'details' in error ? String((error as { details?: unknown }).details ?? '') : '';
    console.error(`${label}: ${message}${details ? ` (${details})` : ''}`);
    return;
  }

  console.error(label, error);
};

const selectRows = async (table: string, orderColumn?: string, ascending = true): Promise<DbRow[]> => {
  if (!isSupabaseConfigured || !supabase) return [];

  const query = supabase.from(table).select('*');
  const { data, error } = orderColumn
    ? await query.order(orderColumn, { ascending })
    : await query;

  if (error) {
    reportSupabaseError(`Unable to load ${table}`, error);
    return [];
  }

  return Array.isArray(data) ? (data as DbRow[]) : [];
};

const insertRow = async (table: string, payload: DbPayload): Promise<DbRow | null> => {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from(table)
    .insert(payload)
    .select()
    .maybeSingle();

  if (error) {
    reportSupabaseError(`Unable to insert ${table}`, error);
    return null;
  }

  return data ? (data as DbRow) : null;
};

const upsertRow = async (
  table: string,
  payload: DbPayload,
  onConflict?: string
): Promise<DbRow | null> => {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from(table)
    .upsert(payload, onConflict ? { onConflict } : undefined)
    .select()
    .maybeSingle();

  if (error) {
    reportSupabaseError(`Unable to upsert ${table}`, error);
    return null;
  }

  return data ? (data as DbRow) : null;
};

const courtToPayload = (court: Court): DbPayload => ({
  number: court.number,
  name: court.name,
  surface_type: court.surfaceType,
  type: court.type,
  hourly_rate: court.hourlyRate,
  peak_hourly_rate: court.peakHourlyRate,
  lighting_fee: court.lightingFee,
  image_url: court.imageUrl || null,
  status: court.status,
  current_occupancy_status: court.currentOccupancyStatus,
  operating_schedule: court.operatingSchedule,
  description: court.description,
  features: court.features,
});

const reservationToPayload = (reservation: Reservation): DbPayload => ({
  booking_id: reservation.bookingId,
  court_id: reservation.courtId,
  court_name: reservation.courtName,
  user_id: reservation.userId,
  user_name: reservation.userName,
  user_phone: reservation.userPhone,
  reservation_date: reservation.reservationDate,
  start_time: reservation.startTime,
  end_time: reservation.endTime,
  duration_hours: reservation.durationHours,
  total_amount: reservation.totalAmount,
  payment_method: reservation.paymentMethod,
  payment_status: reservation.paymentStatus,
  booking_status: reservation.bookingStatus,
  check_in_code: reservation.checkInCode,
  equipment_rental: reservation.equipmentRental,
  notes: reservation.notes || null,
  payment_proof_url: reservation.paymentProofUrl || null,
  payment_ref_no: reservation.paymentRefNo || null,
  rejection_reason: reservation.rejectionReason || null,
});

const openPlayToPayload = (session: OpenPlaySession): DbPayload => {
  const payload: DbPayload = {
    court_id: isUuid(session.courtId) ? session.courtId : null,
    court_name: session.courtName || 'Court 1',
    title: session.title || 'Open Play Session',
    session_date: session.sessionDate,
    start_time: session.startTime,
    end_time: session.endTime,
    skill_level: session.skillLevel || 'Intermediate',
    max_players: Number(session.maxPlayers) || 16,
    current_players: Number(session.currentPlayers) || 0,
    participant_ids: session.participantIds || [],
    participant_avatars: session.participantAvatars || [],
    participant_categories: session.participantCategories || [],
    entry_fee: Number(session.entryFee) || 200,
    format_type: session.formatType || 'Open Rotation',
    organizer_name: session.organizerName || 'KVENZ PLACE',
    description: session.description || '',
    status: session.status || 'scheduled',
  };

  if (isUuid(session.id)) {
    payload.id = session.id;
  }

  return payload;
};

const matchmakingToPayload = (request: MatchmakingRequest): DbPayload => ({
  creator_id: request.creatorId,
  creator_name: request.creatorName,
  creator_avatar: request.creatorAvatar,
  skill_level: request.skillLevel,
  creator_level: request.creatorLevel,
  format: request.format,
  match_type: request.matchType,
  preferred_date: request.preferredDate,
  preferred_time: request.preferredTime,
  location_barangay: request.locationBarangay,
  club_name: request.clubName || null,
  court_name: request.courtName || null,
  notes: request.notes,
  status: request.status,
  applicants: request.applicants,
});

const eventToPayload = (event: FacilityEvent): DbPayload => ({
  title: event.title,
  type: event.type,
  cover_image: event.coverImage,
  description: event.description,
  organizer: event.organizer,
  event_date: event.date,
  time: event.time,
  location: event.location,
  capacity: event.capacity,
  registered_count: event.registeredCount,
  participants: event.participants,
  registration_fee: event.registrationFee,
  registration_status: event.registrationStatus,
});

const clubToPayload = (club: Club): DbPayload => ({
  name: club.name,
  slug: club.slug,
  description: club.description,
  logo_url: club.logoUrl,
  banner_url: club.bannerUrl,
  owner_name: club.ownerName,
  location_barangay: club.locationBarangay,
  founded_date: club.foundedDate,
  skill_focus: club.skillFocus || null,
  member_count: club.memberCount,
  members: club.members,
  pending_requests: club.pendingRequests,
  requires_approval: club.requiresApproval,
  is_joined: club.isJoined || false,
  events: club.events,
  tournaments: club.tournaments,
});

const tournamentToPayload = (tournament: Tournament): DbPayload => ({
  name: tournament.name,
  description: tournament.description,
  cover_image: tournament.coverImage,
  start_date: tournament.startDate,
  end_date: tournament.endDate,
  registration_deadline: tournament.registrationDeadline,
  venue: tournament.venue,
  categories: tournament.categories,
  format: tournament.format,
  max_teams: tournament.maxTeams,
  registered_teams_count: tournament.registeredTeamsCount,
  registered_teams: tournament.registeredTeams,
  teams: tournament.teams,
  entry_fee: tournament.entryFee,
  prize_pool: tournament.prizePool,
  prize_info: tournament.prizeInfo,
  organizer: tournament.organizer,
  status: tournament.status,
  matches: tournament.matches,
  rules: tournament.rules,
  player_of_week_id: tournament.playerOfWeekId || null,
  club_id: tournament.clubId || null,
});

const matchResultToPayload = (result: MatchResult): DbPayload => ({
  match_type: result.matchType,
  format: result.format,
  match_date: result.date,
  team1: result.team1,
  team2: result.team2,
  winner_team: result.winnerTeam,
  verified: result.verified,
  submitted_by: result.submittedBy,
});

const facilitySettingsToPayload = (settings: FacilitySettings): DbPayload => ({
  id: 1,
  facility_name: settings.facilityName,
  address: settings.address,
  contact_phone: settings.contactPhone,
  gcash_number: settings.gcashNumber,
  gcash_account_name: settings.gcashAccountName,
  maya_number: settings.mayaNumber,
  maya_account_name: settings.mayaAccountName,
  bank_name: settings.bankName,
  bank_account_number: settings.bankAccountNumber,
  bank_account_name: settings.bankAccountName,
  opening_time: settings.openingTime,
  closing_time: settings.closingTime,
  peak_start_time: settings.peakStartTime,
  peak_end_time: settings.peakEndTime,
  min_booking_duration_hours: settings.minBookingDurationHours,
  max_booking_duration_hours: settings.maxBookingDurationHours,
  advance_booking_days: settings.advanceBookingDays,
  cancellation_grace_hours: settings.cancellationGraceHours,
  check_in_grace_minutes: settings.checkInGraceMinutes,
  base_hourly_rate: settings.baseHourlyRate,
  peak_multiplier: settings.peakMultiplier,
  enabled_payment_methods: settings.enabledPaymentMethods,
  cancellation_policy: settings.cancellationPolicy,
  tournament_categories: settings.tournamentCategories,
  achievements_enabled: settings.achievementsEnabled,
});

const announcementToPayload = (announcement: Announcement): DbPayload => ({
  title: announcement.title,
  content: announcement.content,
  type: announcement.type,
  date: announcement.date,
  is_active: announcement.isActive,
});

const auditLogToPayload = (log: AuditLogEvent, actorId: string): DbPayload => ({
  actor_id: actorId,
  actor_name: log.actorName,
  actor_role: log.actorRole,
  action: log.action,
  details: log.details,
  timestamp: log.timestamp,
});

const mergeSettings = (
  current: FacilitySettings,
  incoming: Partial<FacilitySettings>
): FacilitySettings => {
  const next: FacilitySettings = { ...current };

  (Object.entries(incoming) as [keyof FacilitySettings, FacilitySettings[keyof FacilitySettings]][]).forEach(
    ([key, value]) => {
      if (value === undefined) return;
      if (typeof value === 'string' && value.length === 0) return;
      if (Array.isArray(value) && value.length === 0) return;
      Object.assign(next, { [key]: value });
    }
  );

  return next;
};

export const PickleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [courts, setCourts] = useState<Court[]>(INITIAL_COURTS);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [paymentProofs, setPaymentProofs] = useState<PaymentProof[]>([]);
  const [openPlaySessions, setOpenPlaySessions] = useState<OpenPlaySession[]>([]);
  const [matchmakingRequests, setMatchmakingRequests] = useState<MatchmakingRequest[]>([]);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([INITIAL_TOURNAMENT]);
  const [clubs, setClubs] = useState<Club[]>(INITIAL_CLUBS);
  const [events, setEvents] = useState<FacilityEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEvent[]>([]);
  const [facilitySettings, setFacilitySettings] = useState<FacilitySettings>(INITIAL_SETTINGS);
  const [playerRankings, setPlayerRankings] = useState<PlayerRanking[]>(INITIAL_RANKINGS);
  const [activeTab, setActiveTab] = useState<string>('home');

  // Restore authentication session and persisted app data on page reload / refresh
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedAuth = localStorage.getItem('pickle_is_auth');
        const savedProfileStr = localStorage.getItem('pickle_user_profile');
        const savedCourtsStr = localStorage.getItem('pickle_courts');

        if (savedCourtsStr) {
          try {
            const parsedCourts = JSON.parse(savedCourtsStr);
            if (Array.isArray(parsedCourts) && parsedCourts.length > 0) {
              setCourts(parsedCourts);
            }
          } catch (e) {
            console.error('Error parsing stored courts:', e);
          }
        }

        if (savedAuth === 'true' && savedProfileStr) {
          try {
            const parsedProfile = JSON.parse(savedProfileStr);
            if (parsedProfile && parsedProfile.username) {
              setCurrentUser(parsedProfile);
              setIsAuthenticated(true);
            }
          } catch (e) {
            console.error('Error parsing stored user profile:', e);
          }
        }

        if (isSupabaseConfigured && supabase) {
          const [
            dbCourts,
            dbReservations,
            dbPaymentProofs,
            dbOpenPlay,
            dbMatchmaking,
            dbMatchResults,
            dbTournaments,
            dbClubs,
            dbEvents,
            dbAnnouncements,
            dbAuditLogs,
            dbSettings,
          ] = await Promise.all([
            selectRows('courts', 'number'),
            selectRows('reservations', 'created_at', false),
            selectRows('payment_proofs', 'submitted_at', false),
            selectRows('open_play_sessions', 'session_date'),
            selectRows('matchmaking_requests', 'created_at', false),
            selectRows('match_results', 'match_date', false),
            selectRows('tournaments', 'start_date', false),
            selectRows('clubs', 'created_at', false),
            selectRows('facility_events', 'event_date'),
            selectRows('announcements', 'created_at', false),
            selectRows('audit_logs', 'timestamp', false),
            selectRows('facility_settings'),
          ]);

          if (dbCourts.length > 0) {
            const mappedCourts = dbCourts.map(mapCourt);
            setCourts(mappedCourts);
            localStorage.setItem('pickle_courts', JSON.stringify(mappedCourts));
          }

          if (dbReservations.length > 0) {
            setReservations(dbReservations.map(mapReservation));
          }

          if (dbPaymentProofs.length > 0) {
            setPaymentProofs(dbPaymentProofs.map(mapPaymentProof));
          }

          if (dbOpenPlay.length > 0) {
            setOpenPlaySessions(dbOpenPlay.map(mapOpenPlaySession));
          }

          if (dbMatchmaking.length > 0) {
            setMatchmakingRequests(dbMatchmaking.map(mapMatchmakingRequest));
          }

          if (dbMatchResults.length > 0) {
            setMatchResults(dbMatchResults.map(mapMatchResult));
          }

          if (dbTournaments.length > 0) {
            setTournaments(dbTournaments.map(mapTournament));
          }

          if (dbClubs.length > 0) {
            setClubs(dbClubs.map(mapClub));
          }

          if (dbEvents.length > 0) {
            setEvents(dbEvents.map(mapFacilityEvent));
          }

          if (dbAnnouncements.length > 0) {
            setAnnouncements(dbAnnouncements.map(mapAnnouncement));
          }

          if (dbAuditLogs.length > 0) {
            setAuditLogs(dbAuditLogs.map(mapAuditLog));
          }

          if (dbSettings.length > 0) {
            setFacilitySettings((prev) => mergeSettings(prev, mapFacilitySettings(dbSettings[0])));
          }

          const { data } = await supabase.auth.getSession();
          if (data?.session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.session.user.id)
              .maybeSingle();

            if (profile) {
              const activeUserObj = mapProfile(profile as DbRow);
              setCurrentUser(activeUserObj);
              setIsAuthenticated(true);
              localStorage.setItem('pickle_user_profile', JSON.stringify(activeUserObj));
              localStorage.setItem('pickle_is_auth', 'true');
            }
          }
        }
      } catch (err) {
        console.error('Session restoration error:', err);
      } finally {
        setLoadingAuth(false);
      }
    };

    restoreSession();
  }, []);

  const addAuditLog = (action: string, details: string) => {
    const log: AuditLogEvent = {
      id: createClientId('log'),
      actorName: currentUser.fullName,
      actorRole: currentUser.role,
      action,
      details,
      timestamp: new Date().toLocaleTimeString(),
    };

    setAuditLogs((prev) => [log, ...prev]);
    void insertRow('audit_logs', auditLogToPayload(log, currentUser.id));
  };

  const calculateCompatibility = (candidate: UserProfile): number => {
    let score = 50;
    if (candidate.skillLevel === currentUser.skillLevel) score += 35;
    else score += 15;
    if (candidate.preferredFormat === currentUser.preferredFormat || candidate.preferredFormat === 'Both') score += 10;
    if (candidate.locationBarangay === currentUser.locationBarangay) score += 5;
    return Math.min(98, score);
  };

  const isSlotAvailable = (courtId: string, date: string, startTime: string, durationHours: number): boolean => {
    const reqStart = parseInt(startTime.split(':')[0], 10);
    const reqEnd = reqStart + durationHours;
    return !reservations.some((res) => {
      if (res.courtId !== courtId || res.reservationDate !== date || res.bookingStatus === 'cancelled') return false;
      const exS = parseInt(res.startTime.split(':')[0], 10);
      const exE = parseInt(res.endTime.split(':')[0], 10);
      return reqStart < exE && reqEnd > exS;
    });
  };

  const switchRole = (role: UserRole) => {
    setCurrentUser((prev) => {
      const updated = { ...prev, role };
      localStorage.setItem('pickle_user_profile', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase && isUuid(currentUser.id)) {
      void supabase.from('profiles').update({ role }).eq('id', currentUser.id);
    }
  };

  const addReservation = (resData: Omit<Reservation, 'id' | 'bookingId' | 'createdAt' | 'checkInCode' | 'bookingStatus' | 'paymentStatus'>): Reservation => {
    const checkInCode = `PZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const bookingId = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
    const bookingStatus: BookingStatus = resData.paymentMethod === 'Cash' ? 'confirmed' : resData.paymentProofUrl ? 'payment_verification' : 'awaiting_payment';
    const paymentStatus: PaymentStatus = resData.paymentMethod === 'Cash' ? 'unpaid' : resData.paymentProofUrl ? 'pending_verification' : 'awaiting_payment';
    const newRes: Reservation = { ...resData, id: createClientId('res'), bookingId, checkInCode, bookingStatus, paymentStatus, createdAt: new Date().toISOString() };
    setReservations((prev) => [newRes, ...prev]);

    addNotification('Booking Created', `Reservation ${bookingId} was saved and sent for admin review.`, 'booking');
    addAuditLog('Reservation Created', `${newRes.userName} booked ${newRes.courtName} on ${newRes.reservationDate}.`);

    void insertRow('reservations', reservationToPayload(newRes)).then((stored) => {
      const persistedId = stored ? getString(stored, 'id') : '';
      if (persistedId) {
        setReservations((prev) => prev.map((res) => res.bookingId === newRes.bookingId ? { ...res, id: persistedId } : res));
      }
    });

    return newRes;
  };

  const uploadPaymentProof = (reservationId: string, receiptUrl: string, refNo: string, amount: number) => {
    const proof: PaymentProof = { id: `proof-${Date.now()}`, reservationId, userId: currentUser.id, userName: currentUser.fullName, receiptUrl, referenceNumber: refNo, amountPaid: amount, status: 'pending', submittedAt: new Date().toISOString() };
    setPaymentProofs((prev) => [proof, ...prev]);
    setReservations((prev) => prev.map((r) => r.id === reservationId || r.bookingId === reservationId ? { ...r, paymentStatus: 'pending_verification', bookingStatus: 'payment_verification', paymentProofUrl: receiptUrl, paymentRefNo: refNo } : r));

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('reservations')
        .update({
          payment_proof_url: receiptUrl,
          payment_ref_no: refNo,
          payment_status: 'pending_verification',
          booking_status: 'payment_verification',
        })
        .or(`id.eq.${reservationId},booking_id.eq.${reservationId}`)
        .then(() => {});

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(currentUser.id);
      const isResUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reservationId);
      
      supabase
        .from('payment_proofs')
        .insert({
          reservation_id: isResUuid ? reservationId : null,
          user_id: isUuid ? currentUser.id : null,
          user_name: currentUser.fullName,
          receipt_url: receiptUrl,
          reference_number: refNo,
          amount_paid: amount,
          status: 'pending',
        })
        .then(() => {});
    }
  };

  const verifyPaymentProof = (targetId: string, approved: boolean, reason?: string) => {
    // Support matching by reservationId, bookingId, or proofId
    setPaymentProofs((prev) =>
      prev.map((p) =>
        p.id === targetId || p.reservationId === targetId
          ? { ...p, status: approved ? 'approved' : 'rejected', rejectionReason: reason }
          : p
      )
    );

    setReservations((prev) =>
      prev.map((r) => {
        if (r.id === targetId || r.bookingId === targetId) {
          return {
            ...r,
            paymentStatus: approved ? 'paid' : 'payment_rejected',
            bookingStatus: approved ? 'confirmed' : 'cancelled',
            rejectionReason: reason,
          };
        }
        return r;
      })
    );

    addNotification(
      approved ? 'Booking Approved' : 'Booking Rejected',
      approved
        ? `Reservation ${targetId} approved & time slot locked.`
        : `Reservation ${targetId} rejected: ${reason || 'Invalid payment'}`,
      'system'
    );

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('reservations')
        .update({
          booking_status: approved ? 'confirmed' : 'cancelled',
          payment_status: approved ? 'paid' : 'payment_rejected',
          rejection_reason: reason || null,
        })
        .or(`id.eq.${targetId},booking_id.eq.${targetId}`)
        .then(() => {});
    }
  };

  const checkInReservation = (codeOrId: string): boolean => {
    let found = false;
    setReservations((prev) => prev.map((r) => {
      if (r.checkInCode.toLowerCase() === codeOrId.toLowerCase() || r.bookingId.toLowerCase() === codeOrId.toLowerCase()) { found = true; return { ...r, bookingStatus: 'checked_in' }; }
      return r;
    }));
    return found;
  };

  const cancelReservation = (id: string) => {
    setReservations((prev) => prev.map((r) => r.id === id ? { ...r, bookingStatus: 'cancelled', paymentStatus: 'refunded' } : r));
  };

  const joinOpenPlay = (sessionId: string, category: string = 'Open Rotation'): boolean => {
    let success = false;
    let updatedSession: OpenPlaySession | null = null;
    setOpenPlaySessions((prev) => {
      const next = prev.map((s) => {
        if (s.id === sessionId && s.currentPlayers < s.maxPlayers && !s.participantIds.includes(currentUser.id)) {
          success = true;
          const nextCats = [...(s.participantCategories || []), category];
          const nextIds = [...s.participantIds, currentUser.id];
          const nextAv = [...s.participantAvatars, currentUser.avatarUrl];
          updatedSession = {
            ...s,
            currentPlayers: nextIds.length,
            participantIds: nextIds,
            participantAvatars: nextAv,
            participantCategories: nextCats,
          };
          return updatedSession;
        }
        return s;
      });
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(next));
      return next;
    });

    if (success && updatedSession && isSupabaseConfigured && supabase) {
      void supabase
        .from('open_play_sessions')
        .update({
          current_players: (updatedSession as OpenPlaySession).currentPlayers,
          participant_ids: (updatedSession as OpenPlaySession).participantIds,
          participant_avatars: (updatedSession as OpenPlaySession).participantAvatars,
          participant_categories: (updatedSession as OpenPlaySession).participantCategories,
        })
        .eq('id', sessionId);
    }

    return success;
  };

  const leaveOpenPlay = (sessionId: string) => {
    let updatedSession: OpenPlaySession | null = null;
    setOpenPlaySessions((prev) => {
      const next = prev.map((s) => {
        if (s.id === sessionId && s.participantIds.includes(currentUser.id)) {
          const updatedIds = s.participantIds.filter((id) => id !== currentUser.id);
          const updatedAv = s.participantAvatars.filter((av) => av !== currentUser.avatarUrl);
          if (s.waitlistIds.length > 0) {
            updatedSession = {
              ...s,
              participantIds: [...updatedIds, s.waitlistIds[0]],
              participantAvatars: [...updatedAv, s.waitlistAvatars[0]],
              waitlistIds: s.waitlistIds.slice(1),
              waitlistAvatars: s.waitlistAvatars.slice(1),
            };
            return updatedSession;
          }
          updatedSession = {
            ...s,
            currentPlayers: Math.max(0, s.currentPlayers - 1),
            participantIds: updatedIds,
            participantAvatars: updatedAv,
          };
          return updatedSession;
        }
        return s;
      });
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(next));
      return next;
    });

    if (updatedSession && isSupabaseConfigured && supabase) {
      void supabase
        .from('open_play_sessions')
        .update({
          current_players: (updatedSession as OpenPlaySession).currentPlayers,
          participant_ids: (updatedSession as OpenPlaySession).participantIds,
          participant_avatars: (updatedSession as OpenPlaySession).participantAvatars,
          waitlist_ids: (updatedSession as OpenPlaySession).waitlistIds,
          waitlist_avatars: (updatedSession as OpenPlaySession).waitlistAvatars,
        })
        .eq('id', sessionId);
    }
  };

  const joinOpenPlayWaitlist = (sessionId: string): boolean => {
    let success = false;
    setOpenPlaySessions((prev) => {
      const next = prev.map((s) => {
        if (s.id === sessionId && !s.waitlistIds.includes(currentUser.id)) {
          success = true;
          return { ...s, waitlistIds: [...s.waitlistIds, currentUser.id], waitlistAvatars: [...s.waitlistAvatars, currentUser.avatarUrl] };
        }
        return s;
      });
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(next));
      return next;
    });
    return success;
  };

  const invitePlayerToOpenPlay = (sessionId: string, playerName: string) => {};

  const createOpenPlaySession = (sessionData: Omit<OpenPlaySession, 'id' | 'currentPlayers' | 'participantIds' | 'participantAvatars' | 'waitlistIds' | 'waitlistAvatars' | 'status'>) => {
    const tempId = `op-${Date.now()}`;
    const newSession: OpenPlaySession = {
      ...sessionData,
      id: tempId,
      currentPlayers: 0,
      participantIds: [],
      participantAvatars: [],
      waitlistIds: [],
      waitlistAvatars: [],
      status: 'scheduled',
    };

    setOpenPlaySessions((prev) => {
      const updated = [newSession, ...prev];
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(updated));
      return updated;
    });

    addNotification('Open Play Created', `Session "${newSession.title}" has been scheduled for ${newSession.sessionDate}.`, 'system');
    addAuditLog('Open Play Created', `${newSession.title} on ${newSession.sessionDate} by ${currentUser.fullName}`);

    const payload = openPlayToPayload(newSession);

    void insertRow('open_play_sessions', payload).then((stored) => {
      if (stored) {
        const persistedId = getString(stored, 'id');
        if (persistedId) {
          setOpenPlaySessions((prev) => {
            const updated = prev.map((s) => (s.id === tempId ? { ...s, id: persistedId } : s));
            localStorage.setItem('pickle_openplay_sessions', JSON.stringify(updated));
            return updated;
          });
        }
      }
    });
  };

  const cancelOpenPlaySession = (sessionId: string) => {
    setOpenPlaySessions((prev) => {
      const updated = prev.map((s) => (s.id === sessionId ? { ...s, status: 'cancelled' as const } : s));
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(updated));
      return updated;
    });

    addAuditLog('Open Play Cancelled', `Session ID ${sessionId} cancelled by ${currentUser.fullName}`);

    if (isSupabaseConfigured && supabase) {
      void supabase
        .from('open_play_sessions')
        .update({ status: 'cancelled' })
        .eq('id', sessionId);
    }
  };

  const adminRemovePlayerFromOpenPlay = (sessionId: string, targetUserId: string) => {
    let updatedSession: OpenPlaySession | null = null;
    setOpenPlaySessions((prev) => {
      const next = prev.map((s) => {
        if (s.id === sessionId && s.participantIds.includes(targetUserId)) {
          const idx = s.participantIds.indexOf(targetUserId);
          const updatedIds = s.participantIds.filter((id) => id !== targetUserId);
          const updatedAv = s.participantAvatars.filter((_, i) => i !== idx);

          if (s.waitlistIds.length > 0) {
            updatedSession = {
              ...s,
              participantIds: [...updatedIds, s.waitlistIds[0]],
              participantAvatars: [...updatedAv, s.waitlistAvatars[0]],
              waitlistIds: s.waitlistIds.slice(1),
              waitlistAvatars: s.waitlistAvatars.slice(1),
            };
            return updatedSession;
          }

          updatedSession = {
            ...s,
            currentPlayers: Math.max(0, s.currentPlayers - 1),
            participantIds: updatedIds,
            participantAvatars: updatedAv,
          };
          return updatedSession;
        }
        return s;
      });
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(next));
      return next;
    });

    addAuditLog('Admin Removed Player from Open Play', `User ${targetUserId} removed from session ${sessionId}`);

    if (updatedSession && isSupabaseConfigured && supabase) {
      void supabase
        .from('open_play_sessions')
        .update({
          current_players: (updatedSession as OpenPlaySession).currentPlayers,
          participant_ids: (updatedSession as OpenPlaySession).participantIds,
          participant_avatars: (updatedSession as OpenPlaySession).participantAvatars,
          waitlist_ids: (updatedSession as OpenPlaySession).waitlistIds,
          waitlist_avatars: (updatedSession as OpenPlaySession).waitlistAvatars,
        })
        .eq('id', sessionId);
    }
  };

  const adminAddPlayerToOpenPlay = (sessionId: string, user: { id: string; name: string; avatar: string }) => {
    let updatedSession: OpenPlaySession | null = null;
    setOpenPlaySessions((prev) => {
      const next = prev.map((s) => {
        if (s.id === sessionId && !s.participantIds.includes(user.id)) {
          updatedSession = {
            ...s,
            currentPlayers: s.currentPlayers + 1,
            participantIds: [...s.participantIds, user.id],
            participantAvatars: [...s.participantAvatars, user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'],
          };
          return updatedSession;
        }
        return s;
      });
      localStorage.setItem('pickle_openplay_sessions', JSON.stringify(next));
      return next;
    });

    addAuditLog('Admin Added Player to Open Play', `User ${user.name} added to session ${sessionId}`);

    if (updatedSession && isSupabaseConfigured && supabase) {
      void supabase
        .from('open_play_sessions')
        .update({
          current_players: (updatedSession as OpenPlaySession).currentPlayers,
          participant_ids: (updatedSession as OpenPlaySession).participantIds,
          participant_avatars: (updatedSession as OpenPlaySession).participantAvatars,
        })
        .eq('id', sessionId);
    }
  };

  const createMatchmakingRequest = (req: Omit<MatchmakingRequest, 'id' | 'creatorId' | 'creatorName' | 'creatorAvatar' | 'skillLevel' | 'creatorLevel' | 'status' | 'applicants'>) => {
    const newReq: MatchmakingRequest = { ...req, id: `mm-${Date.now()}`, creatorId: currentUser.id, creatorName: currentUser.fullName, creatorAvatar: currentUser.avatarUrl, skillLevel: currentUser.skillLevel, creatorLevel: currentUser.playingLevel, status: 'Open', applicants: [] };
    setMatchmakingRequests((prev) => [newReq, ...prev]);
  };

  const applyToMatchmaking = (requestId: string) => {
    setMatchmakingRequests((prev) => prev.map((r) => {
      if (r.id === requestId && !r.applicants.some((a) => a.userId === currentUser.id)) {
        return { ...r, applicants: [...r.applicants, { userId: currentUser.id, name: currentUser.fullName, avatar: currentUser.avatarUrl, status: 'pending' }] };
      }
      return r;
    }));
  };

  const cancelMatchRequest = (requestId: string) => {
    setMatchmakingRequests((prev) => prev.map((r) => r.id === requestId ? { ...r, status: 'Cancelled' } : r));
  };

  const registerForEvent = (eventId: string) => {
    setEvents((prev) => prev.map((ev) => {
      if (ev.id === eventId && !ev.participants.some((p) => p.id === currentUser.id)) {
        return { ...ev, registeredCount: ev.registeredCount + 1, participants: [...ev.participants, { id: currentUser.id, name: currentUser.fullName, avatar: currentUser.avatarUrl }], registrationStatus: ev.registeredCount + 1 >= ev.capacity ? 'Full' : 'Registered' };
      }
      return ev;
    }));
  };

  const createEvent = (event: Omit<FacilityEvent, 'id' | 'registeredCount' | 'participants' | 'registrationStatus'>) => {
    const newEv: FacilityEvent = { ...event, id: `ev-${Date.now()}`, registeredCount: 0, participants: [], registrationStatus: 'Open' };
    setEvents((prev) => [newEv, ...prev]);
  };

  const submitMatchResult = (result: Omit<MatchResult, 'id' | 'verified' | 'submittedBy'>) => {
    const newResult: MatchResult = { ...result, id: `mr-${Date.now()}`, verified: true, submittedBy: currentUser.fullName };
    setMatchResults((prev) => [newResult, ...prev]);
  };

  const updateTournamentMatchScore = (tournamentId: string, matchId: string, score1: number, score2: number) => {
    setTournaments((prev) => prev.map((t) => {
      if (t.id !== tournamentId) return t;
      const updatedMatches = t.matches.map((m) => {
        if (m.id !== matchId) return m;
        const winner = score1 > score2 ? m.player1 : score2 > score1 ? m.player2 : undefined;
        const updated = { ...m, score1, score2, winner, status: 'completed' as const };
        // Auto-advance winner to next round
        if (winner) {
          const nextRound = m.round + 1;
          const nextMatchNum = Math.ceil(m.matchNumber / 2);
          const isFirstSlot = m.matchNumber % 2 === 1;
          const nextM = t.matches.find((nm) => nm.round === nextRound && nm.matchNumber === nextMatchNum);
          if (nextM) {
            if (isFirstSlot) nextM.player1 = winner;
            else nextM.player2 = winner;
          }
        }
        return updated;
      });
      return { ...t, matches: updatedMatches };
    }));
    addAuditLog('Score Updated', `Match ${matchId} scored ${score1}-${score2}`);
  };

  const assignMatchToCourt = (tournamentId: string, matchId: string, courtId: string, courtName: string, scheduledTime: string): boolean => {
    // Check for court conflicts
    let conflict = false;
    tournaments.forEach((t) => {
      t.matches.forEach((m) => {
        if (m.id !== matchId && m.courtId === courtId && m.scheduledTime === scheduledTime && m.status !== 'completed') {
          conflict = true;
        }
      });
    });
    if (conflict) return false;

    setTournaments((prev) => prev.map((t) => {
      if (t.id !== tournamentId) return t;
      return { ...t, matches: t.matches.map((m) => m.id === matchId ? { ...m, courtId, courtName, scheduledTime } : m) };
    }));
    addAuditLog('Court Assigned', `Match ${matchId} assigned to ${courtName} at ${scheduledTime}`);
    return true;
  };

  const registerTeamForTournament = (tournamentId: string, team: Omit<TournamentTeam, 'id' | 'registeredAt'>) => {
    const newTeam: TournamentTeam = { ...team, id: `team-${Date.now()}`, registeredAt: new Date().toISOString() };
    setTournaments((prev) => prev.map((t) => {
      if (t.id !== tournamentId) return t;
      return { ...t, teams: [...t.teams, newTeam], registeredTeamsCount: t.registeredTeamsCount + 1, registeredTeams: [...t.registeredTeams, team.teamName] };
    }));
  };

  const updateTeamRegistrationStatus = (tournamentId: string, teamId: string, status: TournamentTeam['registrationStatus']) => {
    setTournaments((prev) => prev.map((t) => {
      if (t.id !== tournamentId) return t;
      return { ...t, teams: t.teams.map((tm) => tm.id === teamId ? { ...tm, registrationStatus: status } : tm) };
    }));
    addAuditLog('Registration Updated', `Team ${teamId} status changed to ${status}`);
  };

  const createTournament = (tournament: Omit<Tournament, 'id' | 'registeredTeamsCount' | 'registeredTeams' | 'teams' | 'matches' | 'status'>) => {
    const newTour: Tournament = {
      ...tournament,
      id: `tour-${Date.now()}`,
      registeredTeamsCount: 0,
      registeredTeams: [],
      teams: [],
      status: 'registration_open',
      matches: [
        { id: 'nm1', round: 1, matchNumber: 1, player1: 'TBD', player2: 'TBD', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' },
        { id: 'nm2', round: 1, matchNumber: 2, player1: 'TBD', player2: 'TBD', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' },
        { id: 'nm3', round: 2, matchNumber: 1, player1: 'Winner M1', player2: 'Winner M2', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' },
      ],
    };
    setTournaments((prev) => [newTour, ...prev]);
    addAuditLog('Tournament Created', `"${tournament.name}" published`);
  };

  const addCustomCategory = (categoryName: string) => {
    setFacilitySettings((prev) => ({ ...prev, tournamentCategories: prev.tournamentCategories.includes(categoryName) ? prev.tournamentCategories : [...prev.tournamentCategories, categoryName] }));
  };

  const generateBrackets = (tournamentId: string) => {
    setTournaments((prev) => prev.map((t) => {
      if (t.id !== tournamentId) return t;
      const teams = [...t.registeredTeams];
      const newMatches: TournamentMatch[] = [];
      let matchId = 1;
      for (let i = 0; i < Math.floor(teams.length / 2); i++) {
        newMatches.push({ id: `gen-m${matchId++}`, round: 1, matchNumber: i + 1, player1: teams[i * 2] || 'TBD', player2: teams[i * 2 + 1] || 'BYE', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' });
      }
      // semifinals
      newMatches.push({ id: `gen-m${matchId++}`, round: 2, matchNumber: 1, player1: 'Winner QF1', player2: 'Winner QF2', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' });
      // finals
      newMatches.push({ id: `gen-m${matchId++}`, round: 3, matchNumber: 1, player1: 'Winner SF1', player2: 'Winner SF2', score1: 0, score2: 0, status: 'scheduled', scheduledTime: 'TBD' });
      return { ...t, matches: newMatches };
    }));
  };

  const toggleJoinClub = (clubId: string) => {
    setClubs((prev) => prev.map((c) => {
      if (c.id !== clubId) return c;
      const joined = !c.isJoined;
      if (joined && c.requiresApproval) {
        return { ...c, pendingRequests: [...c.pendingRequests, { userId: currentUser.id, name: currentUser.fullName, avatar: currentUser.avatarUrl, requestedAt: new Date().toISOString().split('T')[0] }] };
      }
      const members: ClubMember[] = joined
        ? [...c.members, { id: currentUser.id, name: currentUser.fullName, avatar: currentUser.avatarUrl, role: 'Member', skillLevel: currentUser.skillLevel, status: 'active', joinedAt: new Date().toISOString().split('T')[0] }]
        : c.members.filter((m) => m.id !== currentUser.id);
      return { ...c, isJoined: joined, memberCount: joined ? c.memberCount + 1 : Math.max(0, c.memberCount - 1), members };
    }));
  };

  const approveClubMember = (clubId: string, userId: string) => {
    setClubs((prev) => prev.map((c) => {
      if (c.id !== clubId) return c;
      const req = c.pendingRequests.find((r) => r.userId === userId);
      if (!req) return c;
      return {
        ...c,
        memberCount: c.memberCount + 1,
        pendingRequests: c.pendingRequests.filter((r) => r.userId !== userId),
        members: [...c.members, { id: req.userId, name: req.name, avatar: req.avatar, role: 'Member', status: 'active', joinedAt: new Date().toISOString().split('T')[0] }],
      };
    }));
  };

  const createClub = (club: Omit<Club, 'id' | 'memberCount' | 'members' | 'slug' | 'pendingRequests' | 'events' | 'tournaments'>) => {
    const newClub: Club = { ...club, id: `club-${Date.now()}`, slug: club.name.toLowerCase().replace(/\s+/g, '-'), memberCount: 1, isJoined: true, pendingRequests: [], events: [], tournaments: [], members: [{ id: currentUser.id, name: currentUser.fullName, avatar: currentUser.avatarUrl, role: 'Owner', skillLevel: currentUser.skillLevel, status: 'active', joinedAt: new Date().toISOString().split('T')[0] }] };
    setClubs((prev) => [newClub, ...prev]);
    awardAchievement(currentUser.id, 'club_founder');
  };

  const updateUserProfile = (profile: Partial<UserProfile>) => {
    setCurrentUser((prev) => {
      const updated = { ...prev, ...profile };
      localStorage.setItem('pickle_user_profile', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase && currentUser.id) {
      supabase
        .from('profiles')
        .update({
          full_name: profile.fullName,
          username: profile.username,
          phone_number: profile.phoneNumber,
          gender: profile.gender,
          age_range: profile.ageRange,
          skill_level: profile.skillLevel,
          preferred_format: profile.preferredFormat,
          preferred_hand: profile.preferredHand,
          location_barangay: profile.locationBarangay,
          bio: profile.bio,
          avatar_url: profile.avatarUrl,
        })
        .eq('id', currentUser.id)
        .then(() => {});
    }

    addNotification('Profile Updated', 'Your profile information has been saved successfully.', 'system');
  };

  const awardAchievement = (userId: string, achievementId: AchievementId) => {
    if (userId === currentUser.id) {
      setCurrentUser((prev) => {
        if (prev.achievements.includes(achievementId)) return prev;
        return { ...prev, achievements: [...prev.achievements, achievementId] };
      });
    }
  };

  const updateCourtStatus = async (
    courtId: string,
    statusOrData: Court['status'] | Partial<Omit<Court, 'id'>>,
    hourlyRate?: number,
    peakHourlyRate?: number,
    imageUrl?: string
  ) => {
    const targetCourt = courts.find((c) => c.id === courtId || c.number === parseInt(courtId.replace(/\D/g, ''), 10));
    
    let updates: Partial<Omit<Court, 'id'>> = {};
    if (typeof statusOrData === 'object' && statusOrData !== null) {
      updates = statusOrData;
    } else {
      updates = {
        status: statusOrData,
        hourlyRate,
        peakHourlyRate,
        imageUrl,
      };
    }

    const validNumber = updates.number !== undefined && !Number.isNaN(Number(updates.number)) ? Number(updates.number) : (targetCourt?.number ?? 1);
    const validName = updates.name !== undefined && updates.name.trim() ? updates.name : (targetCourt?.name ?? `Court ${validNumber}`);
    const validSurfaceType = updates.surfaceType !== undefined ? updates.surfaceType : (targetCourt?.surfaceType ?? 'Outdoor Acrylic');
    const validType = updates.type !== undefined ? updates.type : (targetCourt?.type ?? 'Covered');
    const validHourlyRate = updates.hourlyRate !== undefined && !Number.isNaN(Number(updates.hourlyRate)) && Number(updates.hourlyRate) > 0 ? Number(updates.hourlyRate) : (targetCourt?.hourlyRate ?? 350);
    const validPeakRate = updates.peakHourlyRate !== undefined && !Number.isNaN(Number(updates.peakHourlyRate)) && Number(updates.peakHourlyRate) > 0 ? Number(updates.peakHourlyRate) : (targetCourt?.peakHourlyRate ?? 500);
    const validLightingFee = updates.lightingFee !== undefined && !Number.isNaN(Number(updates.lightingFee)) ? Number(updates.lightingFee) : (targetCourt?.lightingFee ?? 50);
    const validImageUrl = updates.imageUrl !== undefined ? updates.imageUrl : (targetCourt?.imageUrl ?? '');
    const validStatus = updates.status !== undefined ? updates.status : (targetCourt?.status ?? 'active');
    const validOccupancyStatus = updates.currentOccupancyStatus !== undefined ? updates.currentOccupancyStatus : (targetCourt?.currentOccupancyStatus ?? 'AVAILABLE');
    const validOperatingSchedule = updates.operatingSchedule !== undefined ? updates.operatingSchedule : (targetCourt?.operatingSchedule ?? '06:00 - 22:00');
    const validDescription = updates.description !== undefined ? updates.description : (targetCourt?.description ?? '');
    const validFeatures = updates.features !== undefined ? updates.features : (targetCourt?.features ?? []);

    setCourts((prev) => {
      const updatedCourts = prev.map((c) => {
        if (c.id === courtId || (targetCourt && c.number === targetCourt.number)) {
          return {
            ...c,
            number: validNumber,
            name: validName,
            surfaceType: validSurfaceType,
            type: validType,
            hourlyRate: validHourlyRate,
            peakHourlyRate: validPeakRate,
            lightingFee: validLightingFee,
            imageUrl: validImageUrl || c.imageUrl,
            status: validStatus,
            currentOccupancyStatus: validOccupancyStatus,
            operatingSchedule: validOperatingSchedule,
            description: validDescription,
            features: validFeatures,
          };
        }
        return c;
      });
      try {
        localStorage.setItem('pickle_courts', JSON.stringify(updatedCourts));
      } catch (e) {
        console.error('Error saving courts to localStorage:', e);
      }
      return updatedCourts;
    });

    if (isSupabaseConfigured && supabase) {
      const payload = {
        number: validNumber,
        name: validName,
        surface_type: validSurfaceType,
        type: validType,
        hourly_rate: validHourlyRate,
        peak_hourly_rate: validPeakRate,
        image_url: validImageUrl || null,
        status: validStatus,
        current_occupancy_status: validOccupancyStatus,
        operating_schedule: validOperatingSchedule,
        description: validDescription,
        features: validFeatures,
      };

      try {
        const { data, error } = await supabase
          .from('courts')
          .upsert(payload, { onConflict: 'number' })
          .select();

        if (error) {
          console.error('❌ Supabase Courts Upsert Error:', error.message, error.details || error);
        } else {
          console.log('✅ Supabase Courts Upsert Success:', data);
        }
      } catch (err) {
        console.error('❌ Supabase Courts Error:', err);
      }
    }

    addNotification('Court Updated', `Court ${validName} (#${validNumber}) details updated successfully.`, 'system');
  };

  const updateFacilitySettings = (settings: Partial<FacilitySettings>) => {
    setFacilitySettings((prev) => ({ ...prev, ...settings }));
  };

  const addAnnouncement = (announcement: Omit<Announcement, 'id' | 'date'>) => {
    const newAnn: Announcement = { ...announcement, id: `ann-${Date.now()}`, date: new Date().toISOString().split('T')[0] };
    setAnnouncements((prev) => [newAnn, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addNotification = (title: string, message: string, type: AppNotification['type'] = 'system') => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      type,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('pickle_is_auth');
    localStorage.removeItem('pickle_user_profile');
    setIsAuthenticated(false);
    addNotification('Logged Out', 'You have been signed out. Redirected to Auth Gateway.', 'system');
  };

  return (
    <PickleContext.Provider value={{
      currentUser, setCurrentUser, isAuthenticated, setIsAuthenticated, loadingAuth, switchRole, logout,
      courts, reservations, paymentProofs, openPlaySessions, matchmakingRequests, matchResults,
      tournaments, clubs, events, announcements, notifications, auditLogs, facilitySettings, playerRankings,
      activeTab, setActiveTab,
      calculateCompatibility, isSlotAvailable,
      addReservation, uploadPaymentProof, verifyPaymentProof, checkInReservation, cancelReservation,
      joinOpenPlay, leaveOpenPlay, joinOpenPlayWaitlist, invitePlayerToOpenPlay, createOpenPlaySession, cancelOpenPlaySession, adminRemovePlayerFromOpenPlay, adminAddPlayerToOpenPlay,
      createMatchmakingRequest, applyToMatchmaking, cancelMatchRequest,
      registerForEvent, createEvent, submitMatchResult,
      updateTournamentMatchScore, assignMatchToCourt, registerTeamForTournament, updateTeamRegistrationStatus,
      createTournament, addCustomCategory, generateBrackets,
      toggleJoinClub, approveClubMember, createClub,
      updateUserProfile, awardAchievement,
      updateCourtStatus, updateFacilitySettings, addAnnouncement, markNotificationRead, clearNotifications, addNotification,
    }}>
      {children}
    </PickleContext.Provider>
  );
};

export const usePickle = () => {
  const ctx = useContext(PickleContext);
  if (!ctx) throw new Error('usePickle must be used within a PickleProvider');
  return ctx;
};
