import {
  AchievementId,
  Announcement,
  AppNotification,
  AuditLogEvent,
  BookingStatus,
  Club,
  Court,
  FacilityEvent,
  FacilitySettings,
  MatchResult,
  MatchStatus,
  MatchmakingRequest,
  OpenPlaySession,
  PaymentProof,
  PaymentStatus,
  PlayerRanking,
  SkillLevel,
  Tournament,
  TournamentFormat,
  TournamentMatch,
  TournamentTeam,
  UserProfile,
  UserRole,
} from '../types';

export type DbRow = Record<string, unknown>;
export type DbPayload = Record<string, unknown>;

export const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

export const DEFAULT_COURT_IMAGE =
  'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=800';

export const isRecord = (value: unknown): value is DbRow =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

let fallbackIdCounter = 0;

export const createClientId = (prefix: string): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  fallbackIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${fallbackIdCounter.toString(36)}`;
};

export const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export const slugify = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const toDateOnly = (value: string): string => value.split('T')[0] || value;

export const getString = (row: DbRow, key: string, fallback = ''): string => {
  const value = row[key];
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
};

export const getNumber = (row: DbRow, key: string, fallback = 0): number => {
  const value = row[key];
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
};

export const getBoolean = (row: DbRow, key: string, fallback = false): boolean => {
  const value = row[key];
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return fallback;
};

export const getStringArray = (row: DbRow, key: string, fallback: string[] = []): string[] => {
  const value = row[key];
  if (!Array.isArray(value)) return fallback;
  return value.filter((item): item is string => typeof item === 'string');
};

export const getTypedArray = <T,>(row: DbRow, key: string, fallback: T[] = []): T[] => {
  const value = row[key];
  return Array.isArray(value) ? (value as T[]) : fallback;
};

export const getJsonObject = <T extends DbRow>(row: DbRow, key: string, fallback: T): T => {
  const value = row[key];
  return isRecord(value) ? (value as T) : fallback;
};

const asSkillLevel = (value: string): SkillLevel =>
  value === 'Beginner' || value === 'Novice' || value === 'Intermediate' || value === 'Advanced' || value === 'All Levels'
    ? value
    : 'Intermediate';

const asUserRole = (value: string): UserRole => (value === 'facility_admin' ? 'facility_admin' : 'player');

const asBookingStatus = (value: string): BookingStatus =>
  [
    'pending',
    'awaiting_payment',
    'payment_verification',
    'confirmed',
    'checked_in',
    'completed',
    'cancelled',
    'expired',
    'no_show',
  ].includes(value)
    ? (value as BookingStatus)
    : 'awaiting_payment';

const asPaymentStatus = (value: string): PaymentStatus =>
  [
    'unpaid',
    'awaiting_payment',
    'pending_verification',
    'paid',
    'payment_rejected',
    'refunded',
    'failed',
  ].includes(value)
    ? (value as PaymentStatus)
    : 'awaiting_payment';

const asMatchStatus = (value: string): MatchStatus =>
  ['Open', 'Full', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].includes(value)
    ? (value as MatchStatus)
    : 'Open';

const asTournamentFormat = (value: string): TournamentFormat =>
  ['Single Elimination', 'Round Robin', 'Knockout', 'Group Stage + Knockout'].includes(value)
    ? (value as TournamentFormat)
    : 'Single Elimination';

export const mapProfile = (row: DbRow): UserProfile => {
  const availability = getJsonObject(row, 'availability', {
    weekdays: ['Evening'],
    weekends: ['Morning'],
  });

  return {
    id: getString(row, 'id', createClientId('user')),
    fullName: getString(row, 'full_name', 'Player'),
    username: getString(row, 'username', 'player'),
    avatarUrl: getString(row, 'avatar_url', DEFAULT_AVATAR),
    phoneNumber: getString(row, 'phone_number'),
    gender: getString(row, 'gender'),
    ageRange: getString(row, 'age_range'),
    skillLevel: asSkillLevel(getString(row, 'skill_level', 'Intermediate')),
    playingLevel: getNumber(row, 'playing_level', 3.5),
    preferredFormat:
      getString(row, 'preferred_format', 'Doubles') === 'Singles'
        ? 'Singles'
        : getString(row, 'preferred_format', 'Doubles') === 'Both'
          ? 'Both'
          : 'Doubles',
    preferredHand:
      getString(row, 'preferred_hand', 'Right') === 'Left'
        ? 'Left'
        : getString(row, 'preferred_hand', 'Right') === 'Ambidextrous'
          ? 'Ambidextrous'
          : 'Right',
    locationBarangay: getString(row, 'location_barangay'),
    bio: getString(row, 'bio'),
    availability: {
      weekdays: Array.isArray(availability.weekdays) ? (availability.weekdays as string[]) : ['Evening'],
      weekends: Array.isArray(availability.weekends) ? (availability.weekends as string[]) : ['Morning'],
    },
    role: asUserRole(getString(row, 'role', 'player')),
    clubName: getString(row, 'club_name'),
    isVerifiedPlayer: getBoolean(row, 'is_verified_player', true),
    matchesPlayed: getNumber(row, 'matches_played', 0),
    matchesWon: getNumber(row, 'matches_won', 0),
    duprRating: getNumber(row, 'dupr_rating', getNumber(row, 'playing_level', 3.5)),
    achievements: getStringArray(row, 'achievements') as AchievementId[],
    createdAt: getString(row, 'created_at', new Date().toISOString()),
  };
};

export const mapCourt = (row: DbRow): Court => ({
  id: getString(row, 'id', `court-${getString(row, 'number', '1')}`),
  number: getNumber(row, 'number', 1),
  name: getString(row, 'name', `Court ${getString(row, 'number', '1')}`),
  surfaceType: getString(row, 'surface_type', 'Outdoor Acrylic'),
  type: getString(row, 'type', 'Covered') === 'Indoor'
    ? 'Indoor'
    : getString(row, 'type', 'Covered') === 'Outdoor'
      ? 'Outdoor'
      : 'Covered',
  hourlyRate: getNumber(row, 'hourly_rate', 350),
  peakHourlyRate: getNumber(row, 'peak_hourly_rate', 500),
  lightingFee: getNumber(row, 'lighting_fee', 50),
  imageUrl: getString(row, 'image_url', DEFAULT_COURT_IMAGE),
  status: getString(row, 'status', 'active') === 'maintenance'
    ? 'maintenance'
    : getString(row, 'status', 'active') === 'disabled'
      ? 'disabled'
      : 'active',
  currentOccupancyStatus: getString(row, 'current_occupancy_status', 'AVAILABLE') === 'OCCUPIED'
    ? 'OCCUPIED'
    : getString(row, 'current_occupancy_status', 'AVAILABLE') === 'MAINTENANCE'
      ? 'MAINTENANCE'
      : 'AVAILABLE',
  operatingSchedule: getString(row, 'operating_schedule', '06:00 - 22:00'),
  description: getString(row, 'description', 'Pickleball Court'),
  features: getStringArray(row, 'features', ['Night Floodlights', 'Bench Seating']),
});

export const mapReservation = (row: DbRow) => {
  const equipmentRental = getJsonObject(row, 'equipment_rental', { paddles: 0, balls: 0 });

  return {
    id: getString(row, 'id', getString(row, 'booking_id', createClientId('res'))),
    bookingId: getString(row, 'booking_id', createClientId('BK')),
    courtId: getString(row, 'court_id'),
    courtName: getString(row, 'court_name', 'Court'),
    userId: getString(row, 'user_id', 'guest'),
    userName: getString(row, 'user_name', 'Player'),
    userPhone: getString(row, 'user_phone'),
    reservationDate: toDateOnly(getString(row, 'reservation_date')),
    startTime: getString(row, 'start_time'),
    endTime: getString(row, 'end_time'),
    durationHours: getNumber(row, 'duration_hours', 1),
    totalAmount: getNumber(row, 'total_amount', 0),
    paymentMethod: getString(row, 'payment_method', 'GCash') as 'GCash' | 'Maya' | 'Bank Transfer' | 'Cash',
    paymentStatus: asPaymentStatus(getString(row, 'payment_status', 'awaiting_payment')),
    bookingStatus: asBookingStatus(getString(row, 'booking_status', 'awaiting_payment')),
    checkInCode: getString(row, 'check_in_code', createClientId('PZ')),
    equipmentRental: {
      paddles: getNumber(equipmentRental, 'paddles', 0),
      balls: getNumber(equipmentRental, 'balls', 0),
    },
    notes: getString(row, 'notes') || undefined,
    paymentProofUrl: getString(row, 'payment_proof_url') || undefined,
    paymentRefNo: getString(row, 'payment_ref_no') || undefined,
    rejectionReason: getString(row, 'rejection_reason') || undefined,
    createdAt: getString(row, 'created_at', new Date().toISOString()),
  };
};

export const mapPaymentProof = (row: DbRow): PaymentProof => ({
  id: getString(row, 'id', createClientId('proof')),
  reservationId: getString(row, 'reservation_id'),
  userId: getString(row, 'user_id'),
  userName: getString(row, 'user_name', 'Player'),
  receiptUrl: getString(row, 'receipt_url'),
  referenceNumber: getString(row, 'reference_number'),
  amountPaid: getNumber(row, 'amount_paid', 0),
  status: getString(row, 'status', 'pending') === 'approved'
    ? 'approved'
    : getString(row, 'status', 'pending') === 'rejected'
      ? 'rejected'
      : 'pending',
  rejectionReason: getString(row, 'rejection_reason') || undefined,
  submittedAt: getString(row, 'submitted_at', new Date().toISOString()),
});

export const mapOpenPlaySession = (row: DbRow): OpenPlaySession => ({
  id: getString(row, 'id', createClientId('op')),
  courtId: getString(row, 'court_id'),
  courtName: getString(row, 'court_name', 'Court'),
  title: getString(row, 'title', 'Open Play Session'),
  sessionDate: toDateOnly(getString(row, 'session_date')),
  startTime: getString(row, 'start_time'),
  endTime: getString(row, 'end_time'),
  skillLevel: asSkillLevel(getString(row, 'skill_level', 'Intermediate')),
  minLevel: getNumber(row, 'min_level', 0) || undefined,
  maxLevel: getNumber(row, 'max_level', 0) || undefined,
  maxPlayers: getNumber(row, 'max_players', 12),
  currentPlayers: getNumber(row, 'current_players', 0),
  participantIds: getStringArray(row, 'participant_ids'),
  participantAvatars: getStringArray(row, 'participant_avatars'),
  participantCategories: getStringArray(row, 'participant_categories'),
  waitlistIds: getStringArray(row, 'waitlist_ids'),
  waitlistAvatars: getStringArray(row, 'waitlist_avatars'),
  entryFee: getNumber(row, 'entry_fee', 0),
  formatType: getString(row, 'format_type', 'Open Rotation') as OpenPlaySession['formatType'],
  organizerName: getString(row, 'organizer_name', 'KVENZ PLACE'),
  hostName: getString(row, 'host_name', getString(row, 'organizer_name', 'KVENZ PLACE')),
  description: getString(row, 'description'),
  rules: getStringArray(row, 'rules'),
  clubId: getString(row, 'club_id') || undefined,
  status: getString(row, 'status', 'scheduled') as OpenPlaySession['status'],
});

export const mapMatchmakingRequest = (row: DbRow): MatchmakingRequest => ({
  id: getString(row, 'id', createClientId('mm')),
  creatorId: getString(row, 'creator_id'),
  creatorName: getString(row, 'creator_name', 'Player'),
  creatorAvatar: getString(row, 'creator_avatar', DEFAULT_AVATAR),
  skillLevel: asSkillLevel(getString(row, 'skill_level', 'Intermediate')),
  creatorLevel: getNumber(row, 'creator_level', 3.5),
  format: getString(row, 'format', 'Doubles') === 'Singles' ? 'Singles' : 'Doubles',
  matchType: getString(row, 'match_type', 'Competitive') === 'Casual' ? 'Casual' : 'Competitive',
  preferredDate: toDateOnly(getString(row, 'preferred_date')),
  preferredTime: getString(row, 'preferred_time'),
  locationBarangay: getString(row, 'location_barangay'),
  clubName: getString(row, 'club_name') || undefined,
  courtName: getString(row, 'court_name') || undefined,
  notes: getString(row, 'notes'),
  status: asMatchStatus(getString(row, 'status', 'Open')),
  applicants: getTypedArray(row, 'applicants'),
});

export const mapMatchResult = (row: DbRow): MatchResult => ({
  id: getString(row, 'id', createClientId('mr')),
  matchType: getString(row, 'match_type', 'Casual') as MatchResult['matchType'],
  format: getString(row, 'format', 'Doubles') === 'Singles' ? 'Singles' : 'Doubles',
  date: toDateOnly(getString(row, 'match_date')),
  team1: getJsonObject(row, 'team1', { players: [], playerIds: [], scores: [] }) as MatchResult['team1'],
  team2: getJsonObject(row, 'team2', { players: [], playerIds: [], scores: [] }) as MatchResult['team2'],
  winnerTeam: getNumber(row, 'winner_team', 1) === 2 ? 2 : 1,
  verified: getBoolean(row, 'verified', true),
  submittedBy: getString(row, 'submitted_by', 'Player'),
});

export const mapTournament = (row: DbRow): Tournament => ({
  id: getString(row, 'id', createClientId('tour')),
  name: getString(row, 'name', 'Tournament'),
  description: getString(row, 'description'),
  coverImage: getString(row, 'cover_image', DEFAULT_COURT_IMAGE),
  startDate: toDateOnly(getString(row, 'start_date')),
  endDate: toDateOnly(getString(row, 'end_date')),
  registrationDeadline: toDateOnly(getString(row, 'registration_deadline')),
  venue: getString(row, 'venue', 'KVENZ PLACE Pickleball Court'),
  categories: getStringArray(row, 'categories'),
  format: asTournamentFormat(getString(row, 'format', 'Single Elimination')),
  maxTeams: getNumber(row, 'max_teams', 8),
  registeredTeamsCount: getNumber(row, 'registered_teams_count', 0),
  registeredTeams: getStringArray(row, 'registered_teams'),
  teams: getTypedArray<TournamentTeam>(row, 'teams'),
  entryFee: getNumber(row, 'entry_fee', 0),
  prizePool: getNumber(row, 'prize_pool', 0),
  prizeInfo: getString(row, 'prize_info'),
  organizer: getString(row, 'organizer'),
  status: getString(row, 'status', 'upcoming') as Tournament['status'],
  matches: getTypedArray<TournamentMatch>(row, 'matches'),
  rules: getStringArray(row, 'rules'),
  playerOfWeekId: getString(row, 'player_of_week_id') || undefined,
  clubId: getString(row, 'club_id') || undefined,
});

export const mapClub = (row: DbRow): Club => ({
  id: getString(row, 'id', createClientId('club')),
  name: getString(row, 'name', 'Pickleball Club'),
  slug: getString(row, 'slug', slugify(getString(row, 'name', 'club'))),
  description: getString(row, 'description'),
  logoUrl: getString(row, 'logo_url', DEFAULT_AVATAR),
  bannerUrl: getString(row, 'banner_url', DEFAULT_COURT_IMAGE),
  ownerName: getString(row, 'owner_name', 'Club Owner'),
  locationBarangay: getString(row, 'location_barangay'),
  foundedDate: toDateOnly(getString(row, 'founded_date')),
  skillFocus: asSkillLevel(getString(row, 'skill_focus', 'Intermediate')),
  memberCount: getNumber(row, 'member_count', 0),
  members: getTypedArray(row, 'members'),
  pendingRequests: getTypedArray(row, 'pending_requests'),
  requiresApproval: getBoolean(row, 'requires_approval', true),
  isJoined: getBoolean(row, 'is_joined', false),
  events: getStringArray(row, 'events'),
  tournaments: getStringArray(row, 'tournaments'),
});

export const mapFacilityEvent = (row: DbRow): FacilityEvent => ({
  id: getString(row, 'id', createClientId('ev')),
  title: getString(row, 'title', 'Event'),
  type: getString(row, 'type', 'Social Play') as FacilityEvent['type'],
  coverImage: getString(row, 'cover_image', DEFAULT_COURT_IMAGE),
  description: getString(row, 'description'),
  organizer: getString(row, 'organizer', 'KVENZ PLACE'),
  date: toDateOnly(getString(row, 'event_date')),
  time: getString(row, 'time'),
  location: getString(row, 'location'),
  capacity: getNumber(row, 'capacity', 20),
  registeredCount: getNumber(row, 'registered_count', 0),
  participants: getTypedArray(row, 'participants'),
  registrationFee: getNumber(row, 'registration_fee', 0),
  registrationStatus: getString(row, 'registration_status', 'Open') as FacilityEvent['registrationStatus'],
});

export const mapFacilitySettings = (row: DbRow): Partial<FacilitySettings> => ({
  facilityName: getString(row, 'facility_name'),
  address: getString(row, 'address', getString(row, 'location')),
  contactPhone: getString(row, 'contact_phone'),
  gcashNumber: getString(row, 'gcash_number'),
  gcashAccountName: getString(row, 'gcash_account_name'),
  mayaNumber: getString(row, 'maya_number'),
  mayaAccountName: getString(row, 'maya_account_name'),
  bankName: getString(row, 'bank_name'),
  bankAccountNumber: getString(row, 'bank_account_number'),
  bankAccountName: getString(row, 'bank_account_name'),
  openingTime: getString(row, 'opening_time'),
  closingTime: getString(row, 'closing_time'),
  peakStartTime: getString(row, 'peak_start_time'),
  peakEndTime: getString(row, 'peak_end_time'),
  minBookingDurationHours: getNumber(row, 'min_booking_duration_hours', 1),
  maxBookingDurationHours: getNumber(row, 'max_booking_duration_hours', 4),
  advanceBookingDays: getNumber(row, 'advance_booking_days', 14),
  cancellationGraceHours: getNumber(row, 'cancellation_grace_hours', 24),
  checkInGraceMinutes: getNumber(row, 'check_in_grace_minutes', 15),
  baseHourlyRate: getNumber(row, 'base_hourly_rate', 350),
  peakMultiplier: getNumber(row, 'peak_multiplier', 1.3),
  enabledPaymentMethods: getStringArray(row, 'enabled_payment_methods') as FacilitySettings['enabledPaymentMethods'],
  cancellationPolicy: getString(row, 'cancellation_policy'),
  tournamentCategories: getStringArray(row, 'tournament_categories'),
  achievementsEnabled: getBoolean(row, 'achievements_enabled', true),
});

export const mapAnnouncement = (row: DbRow): Announcement => ({
  id: getString(row, 'id', createClientId('ann')),
  title: getString(row, 'title', 'Announcement'),
  content: getString(row, 'content'),
  type: getString(row, 'type', 'info') as Announcement['type'],
  date: toDateOnly(getString(row, 'date', getString(row, 'created_at', new Date().toISOString()))),
  isActive: getBoolean(row, 'is_active', true),
});

export const mapAuditLog = (row: DbRow): AuditLogEvent => ({
  id: getString(row, 'id', createClientId('log')),
  actorName: getString(row, 'actor_name', 'System'),
  actorRole: getString(row, 'actor_role', 'system'),
  action: getString(row, 'action'),
  details: getString(row, 'details'),
  timestamp: getString(row, 'timestamp', new Date().toISOString()),
});

export const mapPlayerRanking = (row: DbRow): PlayerRanking => ({
  playerId: getString(row, 'player_id', getString(row, 'id', createClientId('rank'))),
  playerName: getString(row, 'player_name', 'Player'),
  avatarUrl: getString(row, 'avatar_url', DEFAULT_AVATAR),
  skillLevel: asSkillLevel(getString(row, 'skill_level', 'Intermediate')),
  clubName: getString(row, 'club_name') || undefined,
  locationBarangay: getString(row, 'location_barangay') || undefined,
  rating: getNumber(row, 'rating', 3.5),
  wins: getNumber(row, 'wins', 0),
  losses: getNumber(row, 'losses', 0),
  matchesPlayed: getNumber(row, 'matches_played', 0),
  winRate: getNumber(row, 'win_rate', 0),
  isPlayerOfWeek: getBoolean(row, 'is_player_of_week', false),
});

export const notificationToPayload = (notification: AppNotification): DbPayload => ({
  title: notification.title,
  message: notification.message,
  type: notification.type,
  read: notification.read,
});
