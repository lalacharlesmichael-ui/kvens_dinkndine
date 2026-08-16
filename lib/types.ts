export type UserRole = 'player' | 'facility_admin';

export type SkillLevel = 'Beginner' | 'Novice' | 'Intermediate' | 'Advanced' | 'All Levels';

export type StandardCategory =
  | "Men's Singles"
  | "Women's Singles"
  | "Men's Doubles"
  | "Women's Doubles"
  | 'Mixed Doubles';

export type BookingStatus =
  | 'pending'
  | 'awaiting_payment'
  | 'payment_verification'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'no_show';

export type PaymentStatus =
  | 'unpaid'
  | 'awaiting_payment'
  | 'pending_verification'
  | 'paid'
  | 'payment_rejected'
  | 'refunded'
  | 'failed';

export type PaymentMethod = 'GCash' | 'Maya' | 'Bank Transfer' | 'Cash';

export type MatchStatus = 'Open' | 'Full' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';

export type EventType =
  | 'Social Play'
  | 'Training'
  | 'Coaching'
  | 'Club Activity'
  | 'Community Event'
  | 'Exhibition Match'
  | 'Tournament';

export type TournamentRegistrationStatus = 'Pending' | 'Payment Required' | 'Verified' | 'Rejected' | 'Cancelled';

export type TournamentFormat = 'Single Elimination' | 'Round Robin' | 'Knockout' | 'Group Stage + Knockout';

export type ClubMemberRole = 'Owner' | 'Admin' | 'Organizer' | 'Member';

export type RankingCategory = 'Overall' | 'Singles' | 'Doubles' | 'Club' | 'Weekly' | 'Monthly' | 'Tournament';

export type AchievementId =
  | 'first_tournament'
  | 'win_streak_5'
  | 'matches_50'
  | 'player_of_week'
  | 'tournament_champion'
  | 'community_player'
  | 'first_booking'
  | 'club_founder'
  | 'open_play_10';

export interface Achievement {
  id: AchievementId;
  label: string;
  emoji: string;
  description: string;
  earnedAt?: string;
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_tournament', label: 'First Tournament', emoji: '🏆', description: 'Registered for your first tournament.' },
  { id: 'win_streak_5', label: '5-Win Streak', emoji: '🔥', description: 'Won 5 consecutive matches.' },
  { id: 'matches_50', label: '50 Matches', emoji: '🎾', description: 'Played 50 or more matches.' },
  { id: 'player_of_week', label: 'Player of the Week', emoji: '⭐', description: 'Recognized as the top player this week.' },
  { id: 'tournament_champion', label: 'Tournament Champion', emoji: '🥇', description: 'Won first place in a tournament.' },
  { id: 'community_player', label: 'Community Player', emoji: '🤝', description: 'Active member of 2+ clubs.' },
  { id: 'first_booking', label: 'First Booking', emoji: '📋', description: 'Made your first court reservation.' },
  { id: 'club_founder', label: 'Club Founder', emoji: '🏅', description: 'Created a pickleball club.' },
  { id: 'open_play_10', label: 'Open Play Regular', emoji: '🎯', description: 'Joined 10 open play sessions.' },
];

export interface UserProfile {
  id: string;
  fullName: string;
  username: string;
  avatarUrl: string;
  phoneNumber?: string;
  gender?: string;
  ageRange?: string;
  skillLevel: SkillLevel;
  playingLevel: number;
  preferredFormat: 'Singles' | 'Doubles' | 'Both';
  preferredHand: 'Right' | 'Left' | 'Ambidextrous';
  locationBarangay?: string;
  bio?: string;
  availability: {
    weekdays: string[];
    weekends: string[];
  };
  role: UserRole;
  clubName?: string;
  isVerifiedPlayer?: boolean;
  matchesPlayed: number;
  matchesWon: number;
  duprRating: number;
  achievements: AchievementId[];
  createdAt: string;
}

export interface Court {
  id: string;
  number: number;
  name: string;
  surfaceType: string;
  type: 'Indoor' | 'Outdoor' | 'Covered';
  hourlyRate: number;
  peakHourlyRate: number;
  lightingFee: number;
  imageUrl: string;
  status: 'active' | 'maintenance' | 'disabled';
  currentOccupancyStatus: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
  operatingSchedule: string;
  description: string;
  features: string[];
}

export interface TimeSlot {
  time: string;
  isAvailable: boolean;
  isPeak: boolean;
  requiresLighting: boolean;
  rate: number;
}

export interface Reservation {
  id: string;
  bookingId: string;
  courtId: string;
  courtName: string;
  userId: string;
  userName: string;
  userPhone: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  checkInCode: string;
  equipmentRental: {
    paddles: number;
    balls: number;
  };
  notes?: string;
  paymentProofUrl?: string;
  paymentRefNo?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface PaymentProof {
  id: string;
  reservationId: string;
  userId: string;
  userName: string;
  receiptUrl: string;
  referenceNumber: string;
  amountPaid: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  submittedAt: string;
}

export interface OpenPlaySession {
  id: string;
  courtId: string;
  courtName: string;
  title: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  skillLevel: SkillLevel;
  minLevel?: number;
  maxLevel?: number;
  maxPlayers: number;
  currentPlayers: number;
  participantIds: string[];
  participantAvatars: string[];
  participantCategories?: string[];
  waitlistIds: string[];
  waitlistAvatars: string[];
  entryFee: number;
  formatType: 'Open Rotation' | 'King of the Court' | 'Beginner Friendly Mixer' | 'Competitive Ladder';
  organizerName: string;
  hostName: string;
  description: string;
  rules: string[];
  clubId?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
}

export interface MatchmakingRequest {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  skillLevel: SkillLevel;
  creatorLevel: number;
  format: 'Singles' | 'Doubles';
  matchType: 'Competitive' | 'Casual';
  preferredDate: string;
  preferredTime: string;
  locationBarangay: string;
  clubName?: string;
  courtName?: string;
  notes: string;
  status: MatchStatus;
  applicants: { userId: string; name: string; avatar: string; status: 'pending' | 'accepted' | 'declined' }[];
}

export interface MatchResult {
  id: string;
  matchType: 'Casual' | 'Competitive' | 'Tournament';
  format: 'Singles' | 'Doubles';
  date: string;
  team1: {
    players: string[];
    playerIds: string[];
    scores: number[];
  };
  team2: {
    players: string[];
    playerIds: string[];
    scores: number[];
  };
  winnerTeam: 1 | 2;
  verified: boolean;
  submittedBy: string;
}

export interface FacilityEvent {
  id: string;
  title: string;
  type: EventType;
  coverImage: string;
  description: string;
  organizer: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  registeredCount: number;
  participants: { id: string; name: string; avatar: string }[];
  registrationFee: number;
  registrationStatus: 'Open' | 'Registered' | 'Full';
}

// Tournament Team Registration
export interface TournamentTeam {
  id: string;
  tournamentId: string;
  teamName: string;
  category: string;
  format: 'Singles' | 'Doubles';
  playerA: { id: string; name: string; avatar: string };
  playerB?: { id: string; name: string; avatar: string }; // only for doubles
  registrationStatus: TournamentRegistrationStatus;
  entryFee: number;
  paymentProofUrl?: string;
  registeredAt: string;
}

export interface TournamentMatch {
  id: string;
  round: number;
  matchNumber: number;
  player1: string;
  player2: string;
  score1: number;
  score2: number;
  winner?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'bye';
  scheduledTime: string;
  courtId?: string;
  courtName?: string;
}

export interface Tournament {
  id: string;
  name: string;
  description: string;
  coverImage: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  venue: string;
  categories: string[];
  format: TournamentFormat;
  maxTeams: number;
  registeredTeamsCount: number;
  registeredTeams: string[];
  teams: TournamentTeam[];
  entryFee: number;
  prizePool: number;
  prizeInfo: string;
  organizer: string;
  status: 'upcoming' | 'registration_open' | 'ongoing' | 'completed';
  matches: TournamentMatch[];
  rules: string[];
  playerOfWeekId?: string;
  clubId?: string;
}

export interface ClubMember {
  id: string;
  name: string;
  avatar: string;
  role: ClubMemberRole;
  skillLevel?: SkillLevel;
  status: 'active' | 'pending_approval';
  joinedAt?: string;
}

export interface Club {
  id: string;
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  ownerName: string;
  locationBarangay: string;
  foundedDate: string;
  skillFocus?: SkillLevel;
  memberCount: number;
  members: ClubMember[];
  pendingRequests: { userId: string; name: string; avatar: string; requestedAt: string }[];
  requiresApproval: boolean;
  isJoined?: boolean;
  events: string[];     // event ids
  tournaments: string[]; // tournament ids
}

export interface PlayerRanking {
  playerId: string;
  playerName: string;
  avatarUrl: string;
  skillLevel: SkillLevel;
  clubName?: string;
  locationBarangay?: string;
  rating: number;
  wins: number;
  losses: number;
  matchesPlayed: number;
  winRate: number;
  isPlayerOfWeek?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'alert' | 'event' | 'maintenance';
  date: string;
  isActive: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'booking' | 'match' | 'tournament' | 'payment' | 'system';
  timestamp: string;
  read: boolean;
}

export interface AuditLogEvent {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface FacilitySettings {
  facilityName: string;
  address: string;
  contactPhone: string;
  gcashNumber: string;
  gcashAccountName: string;
  mayaNumber: string;
  mayaAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  openingTime: string;
  closingTime: string;
  peakStartTime: string;
  peakEndTime: string;
  minBookingDurationHours: number;
  maxBookingDurationHours: number;
  advanceBookingDays: number;
  cancellationGraceHours: number;
  checkInGraceMinutes: number;
  baseHourlyRate: number;
  peakMultiplier: number;
  enabledPaymentMethods: PaymentMethod[];
  cancellationPolicy: string;
  tournamentCategories: string[];
  achievementsEnabled: boolean;
}
