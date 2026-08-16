'use client';

import React, { useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import {
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Layers,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Sliders,
  DollarSign,
} from 'lucide-react';
import { BookingStatus, Court } from '../../lib/types';

interface AdminDashboardViewProps {
  initialTab?: 'reservations' | 'courts' | 'openplay' | 'users' | 'rules' | 'announcements' | 'logs';
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ initialTab = 'reservations' }) => {
  const {
    reservations,
    paymentProofs,
    verifyPaymentProof,
    checkInReservation,
    cancelReservation,
    courts,
    updateCourtStatus,
    facilitySettings,
    updateFacilitySettings,
    announcements,
    addAnnouncement,
    auditLogs,
    playerRankings,
    addNotification,
    openPlaySessions,
    createOpenPlaySession,
    cancelOpenPlaySession,
    adminRemovePlayerFromOpenPlay,
    adminAddPlayerToOpenPlay,
    currentUser,
  } = usePickle();

  const [activeAdminTab, setActiveAdminTab] = useState(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveAdminTab(initialTab);
    }
  }, [initialTab]);

  // Status Filter for Reservations
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modal for payment receipt preview
  const [previewProof, setPreviewProof] = useState<{ id: string; refNo: string; url: string; amount: number; userName: string } | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState<string>('');

  // Rules Form State
  const [minDuration, setMinDuration] = useState(facilitySettings.minBookingDurationHours);
  const [maxDuration, setMaxDuration] = useState(facilitySettings.maxBookingDurationHours);
  const [advanceDays, setAdvanceDays] = useState(facilitySettings.advanceBookingDays);
  const [cancelHours, setCancelHours] = useState(facilitySettings.cancellationGraceHours);

  // Edit Court State
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [courtNumber, setCourtNumber] = useState<number>(1);
  const [courtName, setCourtName] = useState<string>('');
  const [courtSurfaceType, setCourtSurfaceType] = useState<string>('');
  const [courtType, setCourtType] = useState<Court['type']>('Indoor');
  const [courtStatus, setCourtStatus] = useState<Court['status']>('active');
  const [courtOccupancyStatus, setCourtOccupancyStatus] = useState<Court['currentOccupancyStatus']>('AVAILABLE');
  const [courtRate, setCourtRate] = useState<number>(350);
  const [courtPeakRate, setCourtPeakRate] = useState<number>(500);
  const [courtLightingFee, setCourtLightingFee] = useState<number>(50);
  const [courtOperatingSchedule, setCourtOperatingSchedule] = useState<string>('06:00 - 22:00');
  const [courtDescription, setCourtDescription] = useState<string>('');
  const [courtFeatures, setCourtFeatures] = useState<string>('');
  const [courtImageUrl, setCourtImageUrl] = useState<string>('');
  const courtFileInputRef = React.useRef<HTMLInputElement>(null);

  const handleCourtImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCourtImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Announcement Form State
  const [annTitle, setAnnTitle] = useState<string>('');
  const [annContent, setAnnContent] = useState<string>('');

  // Open Play Modal & Roster State
  const [showAdminOpenPlayModal, setShowAdminOpenPlayModal] = useState<boolean>(false);
  const [managingRosterSessionId, setManagingRosterSessionId] = useState<string | null>(null);
  const [selectedPlayerToAdd, setSelectedPlayerToAdd] = useState<string>('');
  const [opTitle, setOpTitle] = useState<string>('');
  const [opCourtId, setOpCourtId] = useState<string>(courts[0]?.id || 'court-1');
  const [opDate, setOpDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [opStartTime, setOpStartTime] = useState<string>('17:00');
  const [opEndTime, setOpEndTime] = useState<string>('20:00');
  const [opSkillLevel, setOpSkillLevel] = useState<any>('Intermediate');
  const [opMaxPlayers, setOpMaxPlayers] = useState<number>(16);
  const [opEntryFee, setOpEntryFee] = useState<number>(200);
  const [opFormatType, setOpFormatType] = useState<any>('Open Rotation');
  const [opDescription, setOpDescription] = useState<string>('');

  const activeRosterSession = openPlaySessions.find((s) => s.id === managingRosterSessionId) || null;

  const handleAdminCreateOpenPlay = (e: React.FormEvent) => {
    e.preventDefault();
    const courtObj = courts.find((c) => c.id === opCourtId);
    createOpenPlaySession({
      courtId: opCourtId,
      courtName: courtObj?.name || 'Court 1',
      title: opTitle || `${opSkillLevel} Open Rotation`,
      sessionDate: opDate,
      startTime: opStartTime,
      endTime: opEndTime,
      skillLevel: opSkillLevel,
      maxPlayers: opMaxPlayers,
      entryFee: opEntryFee,
      formatType: opFormatType,
      organizerName: currentUser.fullName,
      hostName: currentUser.fullName,
      description: opDescription || `Open play rotation session for ${opSkillLevel} players.`,
      rules: ['Paddle rack rotation', 'Games to 11 points (win by 2)', 'Sudden death at 13-13'],
    });
    setShowAdminOpenPlayModal(false);
  };

  const totalRevenue = reservations
    .filter((r) => r.paymentStatus === 'paid')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  const pendingProofs = reservations.filter((r) => r.paymentStatus === 'pending_verification');

  const filteredReservations = reservations.filter((r) => {
    if (statusFilter === 'All') return true;
    return r.bookingStatus.toLowerCase() === statusFilter.toLowerCase();
  });

  const handleApproveProof = (proofId: string) => {
    verifyPaymentProof(proofId, true);
    setPreviewProof(null);
  };

  const handleRejectProof = (proofId: string) => {
    verifyPaymentProof(proofId, false, rejectionReasonInput || 'Invalid reference number or incorrect receipt amount.');
    setPreviewProof(null);
    setRejectionReasonInput('');
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    updateFacilitySettings({
      minBookingDurationHours: minDuration,
      maxBookingDurationHours: maxDuration,
      advanceBookingDays: advanceDays,
      cancellationGraceHours: cancelHours,
    });
  };

  const handleSaveCourtStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourt) return;
    const featuresList = courtFeatures
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const updatedData: Partial<Omit<Court, 'id'>> = {
      number: Number.isNaN(courtNumber) ? editingCourt.number : courtNumber,
      name: courtName.trim() || editingCourt.name,
      surfaceType: courtSurfaceType || editingCourt.surfaceType,
      type: courtType,
      status: courtStatus,
      currentOccupancyStatus: courtOccupancyStatus,
      hourlyRate: Number.isNaN(courtRate) || courtRate <= 0 ? editingCourt.hourlyRate : courtRate,
      peakHourlyRate: Number.isNaN(courtPeakRate) || courtPeakRate <= 0 ? editingCourt.peakHourlyRate : courtPeakRate,
      lightingFee: Number.isNaN(courtLightingFee) ? 50 : courtLightingFee,
      operatingSchedule: courtOperatingSchedule || '06:00 - 22:00',
      description: courtDescription,
      features: featuresList,
      imageUrl: courtImageUrl,
    };

    await updateCourtStatus(editingCourt.id, updatedData);
    setEditingCourt(null);
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim()) return;
    addAnnouncement({
      title: annTitle,
      content: annContent,
      type: 'info',
      isActive: true,
    });
    setAnnTitle('');
    setAnnContent('');
  };

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-emerald-500/40 p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>FACILITY ADMINISTRATOR CONTROL CENTER</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              System & <span className="text-[#ccff00]">Facility Management</span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Verify local payment receipts, configure booking rules, toggle court maintenance, and view system audit logs.
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ccff00]/10 text-[#ccff00] flex items-center justify-center font-black">
            ₱
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-bold uppercase">Total Revenue</span>
            <p className="text-xl font-black text-[#ccff00]">₱{totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-black">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-bold uppercase">Reservations</span>
            <p className="text-xl font-black text-white">{reservations.length}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-black">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-bold uppercase">Pending Verification</span>
            <p className="text-xl font-black text-amber-400">{pendingProofs.length}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-black">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-bold uppercase">Active Courts</span>
            <p className="text-xl font-black text-emerald-400">{courts.filter((c) => c.status === 'active').length} / {courts.length}</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'reservations', label: 'Reservations & Payments' },
          { id: 'courts', label: 'Courts Manager' },
          { id: 'openplay', label: 'Open Play Sessions' },
          { id: 'users', label: 'Players & User Roles' },
          { id: 'rules', label: 'Booking Rules Config' },
          { id: 'announcements', label: 'Announcements' },
          { id: 'logs', label: 'System Audit Logs' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveAdminTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeAdminTab === tab.id
                ? 'bg-[#ccff00] text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Reservations & Payments */}
      {activeAdminTab === 'reservations' && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 space-y-6 shadow-xl">
          
          {/* Status Filter */}
          <div className="flex items-center gap-2 flex-wrap pb-3 border-b border-slate-800">
            <span className="text-xs font-bold text-slate-400 mr-2">Filter Booking Status:</span>
            {['All', 'payment_verification', 'confirmed', 'checked_in', 'cancelled'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold ${
                  statusFilter === st
                    ? 'bg-[#ccff00] text-slate-950'
                    : 'bg-slate-950 text-slate-400 border border-slate-800'
                }`}
              >
                {st.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase">
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">Court</th>
                  <th className="py-3 px-4">Slot Details</th>
                  <th className="py-3 px-4 text-center">Amount</th>
                  <th className="py-3 px-4 text-center">Booking Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredReservations.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-850/50">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#ccff00]">{res.bookingId}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white">{res.userName}</p>
                      <p className="text-[10px] text-slate-400">{res.userPhone}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-300">{res.courtName}</td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {res.reservationDate} ({res.startTime} - {res.endTime})
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-200">₱{res.totalAmount}</td>
                    
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          res.bookingStatus === 'confirmed'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : res.bookingStatus === 'payment_verification'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : res.bookingStatus === 'checked_in'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {res.bookingStatus.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      {res.bookingStatus !== 'confirmed' && res.bookingStatus !== 'checked_in' && res.bookingStatus !== 'cancelled' && (
                        <button
                          onClick={() => {
                            verifyPaymentProof(res.id, true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black hover:bg-emerald-400 shadow-sm"
                        >
                          Accept Booking ✓
                        </button>
                      )}

                      {res.paymentProofUrl && (
                        <button
                          onClick={() =>
                            setPreviewProof({
                              id: res.id,
                              refNo: res.paymentRefNo || 'REF-10092',
                              url: res.paymentProofUrl!,
                              amount: res.totalAmount,
                              userName: res.userName,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-400 text-[10px] font-bold border border-cyan-500/30 hover:bg-cyan-500/30"
                        >
                          Review Receipt
                        </button>
                      )}

                      {res.bookingStatus !== 'checked_in' && res.bookingStatus === 'confirmed' && (
                        <button
                          onClick={() => checkInReservation(res.checkInCode)}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-[10px] font-bold border border-blue-500/30 hover:bg-blue-500/30"
                        >
                          Check In
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Courts Manager */}
      {activeAdminTab === 'courts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courts.map((court) => (
            <div key={court.id} className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="relative h-44 rounded-2xl overflow-hidden group">
                  <img src={court.imageUrl} alt={court.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex items-end justify-between p-4">
                    <div>
                      <h4 className="text-lg font-black text-white">{court.name}</h4>
                      <p className="text-xs text-slate-300">Court #{court.number} • {court.surfaceType} ({court.type})</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                          court.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {court.status}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-950/80 text-[9px] font-bold text-cyan-400 border border-cyan-500/30">
                        {court.currentOccupancyStatus || 'AVAILABLE'}
                      </span>
                    </div>
                  </div>
                </div>

                {court.description && (
                  <p className="text-xs text-slate-300 line-clamp-2 italic">"{court.description}"</p>
                )}

                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950 rounded-2xl border border-slate-850 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">Regular Rate</span>
                    <p className="font-black text-white">₱{court.hourlyRate}/hr</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">Peak Rate</span>
                    <p className="font-black text-amber-400">₱{court.peakHourlyRate}/hr</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">Lighting Fee</span>
                    <p className="font-black text-cyan-400">₱{court.lightingFee ?? 50}</p>
                  </div>
                </div>

                {court.features && court.features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {court.features.map((ft, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-lg bg-slate-800 text-[10px] font-semibold text-slate-300 border border-slate-750">
                        ✓ {ft}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setEditingCourt(court);
                  setCourtNumber(court.number);
                  setCourtName(court.name);
                  setCourtSurfaceType(court.surfaceType);
                  setCourtType(court.type);
                  setCourtStatus(court.status);
                  setCourtOccupancyStatus(court.currentOccupancyStatus || 'AVAILABLE');
                  setCourtRate(court.hourlyRate);
                  setCourtPeakRate(court.peakHourlyRate);
                  setCourtLightingFee(court.lightingFee ?? 50);
                  setCourtOperatingSchedule(court.operatingSchedule || '06:00 - 22:00');
                  setCourtDescription(court.description || '');
                  setCourtFeatures(court.features ? court.features.join(', ') : '');
                  setCourtImageUrl(court.imageUrl);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700 transition-colors border border-slate-700 flex items-center justify-center gap-2 mt-2"
              >
                <span>Edit All Court Details & Database Records</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Players & User Roles */}
      {activeAdminTab === 'users' && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-xl font-black text-white">Player & User Management</h3>
              <p className="text-xs text-slate-400">View registered players, manage active status, and assign admin roles.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#ccff00]/15 text-[#ccff00] text-xs font-bold border border-[#ccff00]/30">
              {playerRankings.length} Registered Accounts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase">
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4 text-center">Player Score</th>
                  <th className="py-3 px-4 text-center">Skill Level</th>
                  <th className="py-3 px-4 text-center">Role</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {playerRankings.map((player) => (
                  <tr key={player.playerId} className="hover:bg-slate-850/50">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <img
                        src={player.avatarUrl}
                        alt={player.playerName}
                        className="w-8 h-8 rounded-lg object-cover ring-2 ring-[#ccff00]/30 shrink-0"
                      />
                      <div>
                        <p className="font-bold text-white">{player.playerName}</p>
                        <p className="text-[10px] text-slate-400">ID: {player.playerId}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-300">@{player.playerName.toLowerCase().replace(/\s+/g, '_')}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-[#facc15]">{player.rating}</td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-300">{player.skillLevel}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        player.playerName.toLowerCase().includes('admin')
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {player.playerName.toLowerCase().includes('admin') ? 'FACILITY ADMIN' : 'PLAYER'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          addNotification('Role Updated', `Assigned Admin Role to ${player.playerName}`, 'system');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 hover:bg-emerald-500/30"
                      >
                        Set Admin Role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Booking Rules Config */}
      {activeAdminTab === 'rules' && (
        <form onSubmit={handleSaveRules} className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 text-xs shadow-xl">
          <h3 className="text-xl font-black text-white">Configure Booking Rules & Parameters</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Minimum Booking Duration (Hours)</label>
              <input
                type="number"
                min="1"
                max="4"
                value={minDuration}
                onChange={(e) => setMinDuration(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Maximum Booking Duration (Hours)</label>
              <input
                type="number"
                min="1"
                max="6"
                value={maxDuration}
                onChange={(e) => setMaxDuration(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Advance Booking Limit (Days)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={advanceDays}
                onChange={(e) => setAdvanceDays(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Cancellation Grace Window (Hours prior)</label>
              <input
                type="number"
                min="1"
                max="48"
                value={cancelHours}
                onChange={(e) => setCancelHours(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
          </div>

          <button type="submit" className="py-3 px-6 rounded-xl bg-[#ccff00] text-slate-950 font-black text-xs">
            Save Booking Parameters
          </button>
        </form>
      )}

      {/* Tab 4: System Audit Logs */}
      {activeAdminTab === 'logs' && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
          <h3 className="text-xl font-black text-white">System Audit Trail Logs</h3>
          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs flex justify-between">
                <div>
                  <span className="font-bold text-[#ccff00]">{log.action}:</span> {log.details}
                  <p className="text-[10px] text-slate-400 mt-0.5">By {log.actorName} ({log.actorRole})</p>
                </div>
                <span className="text-[10px] text-slate-500">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Open Play Sessions Management */}
      {activeAdminTab === 'openplay' && (
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="font-extrabold text-white text-lg">Scheduled Open Play Sessions</h3>
              <p className="text-xs text-slate-400">
                Create and manage drop-in open play sessions. Changes reflect live in the user UI and database.
              </p>
            </div>
            <button
              onClick={() => {
                setOpTitle('');
                setOpCourtId(courts[0]?.id || 'court-1');
                setOpDate(new Date().toISOString().split('T')[0]);
                setOpStartTime('17:00');
                setOpEndTime('20:00');
                setOpSkillLevel('Intermediate');
                setOpMaxPlayers(16);
                setOpEntryFee(200);
                setOpFormatType('Open Rotation');
                setOpDescription('');
                setShowAdminOpenPlayModal(true);
              }}
              className="py-2.5 px-4 rounded-xl bg-[#ccff00] text-slate-950 font-black text-xs flex items-center gap-2 hover:bg-[#b5e600] transition-all shadow-md shrink-0"
            >
              <span>+ Create Open Play Session</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase">
                  <th className="py-3 px-4">Session Title</th>
                  <th className="py-3 px-4">Court</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Skill Level</th>
                  <th className="py-3 px-4 text-center">Players</th>
                  <th className="py-3 px-4 text-center">Fee (₱)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {openPlaySessions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No open play sessions currently scheduled. Click "+ Create Open Play Session" to add one.
                    </td>
                  </tr>
                ) : (
                  openPlaySessions.map((session) => (
                    <tr key={session.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">
                        {session.title}
                        <p className="text-[10px] text-slate-400 font-normal">{session.formatType}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-bold">{session.courtName}</td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {session.sessionDate}
                        <p className="text-[10px] text-slate-400">{session.startTime} - {session.endTime}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">
                          {session.skillLevel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => setManagingRosterSessionId(session.id)}
                          className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-[#ccff00] hover:border-[#ccff00]/50 font-bold transition-all flex items-center gap-1.5 mx-auto"
                        >
                          <span>{session.participantIds.length} / {session.maxPlayers}</span>
                          <span className="text-[10px] text-slate-400 font-normal">(View Roster)</span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-center font-black text-[#ccff00]">
                        ₱{session.entryFee}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                          session.status === 'scheduled' || session.status === 'ongoing'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}>
                          {session.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => setManagingRosterSessionId(session.id)}
                          className="py-1 px-3 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 text-[11px] font-bold transition-all"
                        >
                          Manage Players ({session.participantIds.length})
                        </button>

                        {session.status !== 'cancelled' ? (
                          <button
                            onClick={() => cancelOpenPlaySession(session.id)}
                            className="py-1 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 text-[11px] font-bold transition-all"
                          >
                            Cancel Session
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500 font-bold">Cancelled</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Receipt Review Modal */}
      {previewProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-white space-y-4">
            <h3 className="text-lg font-black text-white">Review Payment Receipt</h3>
            <div className="text-xs space-y-1">
              <p className="text-slate-300">Player: <span className="font-bold text-white">{previewProof.userName}</span></p>
              <p className="text-slate-300">Ref No: <span className="font-bold text-[#ccff00]">{previewProof.refNo}</span></p>
              <p className="text-slate-300">Amount: <span className="font-bold text-white">₱{previewProof.amount}</span></p>
            </div>

            <div className="w-full h-48 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
              <img src={previewProof.url} alt="Receipt Proof" className="w-full h-full object-cover" />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1 text-xs">Rejection Reason (If rejecting)</label>
              <input
                type="text"
                placeholder="e.g. Invalid reference number..."
                value={rejectionReasonInput}
                onChange={(e) => setRejectionReasonInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleRejectProof(previewProof.id)}
                className="flex-1 py-2.5 rounded-xl bg-rose-500/20 text-rose-400 font-bold text-xs border border-rose-500/30"
              >
                Reject (PAYMENT REJECTED)
              </button>
              <button
                onClick={() => handleApproveProof(previewProof.id)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
              >
                Approve (CONFIRMED)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit All Court Contents Modal */}
      {editingCourt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-lg font-black text-white">Edit Court Contents (#{editingCourt.number})</h3>
              <span className="text-[10px] font-mono text-slate-400">ID: {editingCourt.id} (Constant)</span>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              accept="image/*"
              ref={courtFileInputRef}
              onChange={handleCourtImageFile}
              className="hidden"
            />

            <form onSubmit={handleSaveCourtStatus} className="space-y-4 text-xs">
              {/* Court Image Upload */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Court Image</label>
                <div className="relative h-32 rounded-xl overflow-hidden border border-slate-700 mb-2">
                  <img src={courtImageUrl || editingCourt.imageUrl} alt="Court Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => courtFileInputRef.current?.click()}
                    className="absolute inset-0 bg-slate-950/60 flex items-center justify-center gap-2 text-white font-bold text-xs hover:bg-slate-950/80 transition-all"
                  >
                    <span>Click to Browse New Image</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Or paste image URL..."
                  value={courtImageUrl}
                  onChange={(e) => setCourtImageUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-[11px]"
                />
              </div>

              {/* Court Name & Number */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Court Name</label>
                  <input
                    type="text"
                    value={courtName}
                    onChange={(e) => setCourtName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Court #</label>
                  <input
                    type="number"
                    min="1"
                    value={Number.isNaN(courtNumber) ? '' : courtNumber}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setCourtNumber(Number.isNaN(val) ? 1 : val);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              {/* Surface Type & Court Type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Surface Type</label>
                  <input
                    type="text"
                    placeholder="e.g. Pro Cushion Acrylic"
                    value={courtSurfaceType}
                    onChange={(e) => setCourtSurfaceType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Court Type</label>
                  <select
                    value={courtType}
                    onChange={(e) => setCourtType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="Indoor">Indoor</option>
                    <option value="Covered">Covered</option>
                    <option value="Outdoor">Outdoor</option>
                  </select>
                </div>
              </div>

              {/* Rates & Lighting Fee */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Regular Rate (₱)</label>
                  <input
                    type="number"
                    value={Number.isNaN(courtRate) ? '' : courtRate}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setCourtRate(Number.isNaN(val) ? 0 : val);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Peak Rate (₱)</label>
                  <input
                    type="number"
                    value={Number.isNaN(courtPeakRate) ? '' : courtPeakRate}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setCourtPeakRate(Number.isNaN(val) ? 0 : val);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Lighting Fee (₱)</label>
                  <input
                    type="number"
                    value={Number.isNaN(courtLightingFee) ? '' : courtLightingFee}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setCourtLightingFee(Number.isNaN(val) ? 0 : val);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              {/* Operating Status & Occupancy Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Operating Status</label>
                  <select
                    value={courtStatus}
                    onChange={(e) => setCourtStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="active">Active</option>
                    <option value="maintenance">Under Maintenance</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Occupancy Status</label>
                  <select
                    value={courtOccupancyStatus}
                    onChange={(e) => setCourtOccupancyStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="OCCUPIED">OCCUPIED</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                  </select>
                </div>
              </div>

              {/* Operating Schedule */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Operating Schedule</label>
                <input
                  type="text"
                  placeholder="e.g. 06:00 - 22:00"
                  value={courtOperatingSchedule}
                  onChange={(e) => setCourtOperatingSchedule(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Court Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe court amenities, aircon, lighting..."
                  value={courtDescription}
                  onChange={(e) => setCourtDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>

              {/* Features */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Features & Amenities (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Air Conditioned, Sound System, Rain Roof"
                  value={courtFeatures}
                  onChange={(e) => setCourtFeatures(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingCourt(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">
                  Save All Court Fields
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Open Play Modal */}
      {showAdminOpenPlayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 relative text-white my-8">
            <h3 className="text-xl font-black text-white">Create Open Play Session</h3>
            <form onSubmit={handleAdminCreateOpenPlay} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Session Title</label>
                <input
                  type="text"
                  placeholder="e.g. Intermediate King of the Court"
                  value={opTitle}
                  onChange={(e) => setOpTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Select Court</label>
                  <select
                    value={opCourtId}
                    onChange={(e) => setOpCourtId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    {courts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (₱{c.hourlyRate}/hr)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Session Date</label>
                  <input
                    type="date"
                    value={opDate}
                    onChange={(e) => setOpDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Start Time</label>
                  <input
                    type="text"
                    placeholder="17:00"
                    value={opStartTime}
                    onChange={(e) => setOpStartTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">End Time</label>
                  <input
                    type="text"
                    placeholder="20:00"
                    value={opEndTime}
                    onChange={(e) => setOpEndTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Skill Level</label>
                  <select
                    value={opSkillLevel}
                    onChange={(e) => setOpSkillLevel(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-white font-bold text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Max Players</label>
                  <input
                    type="number"
                    value={opMaxPlayers}
                    onChange={(e) => setOpMaxPlayers(parseInt(e.target.value, 10) || 16)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Entry Fee (₱)</label>
                  <input
                    type="number"
                    value={opEntryFee}
                    onChange={(e) => setOpEntryFee(parseFloat(e.target.value) || 200)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Format Type</label>
                <input
                  type="text"
                  placeholder="e.g. Open Rotation, King of the Court"
                  value={opFormatType}
                  onChange={(e) => setOpFormatType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description & Rules</label>
                <textarea
                  rows={2}
                  placeholder="Describe rotation format, paddle rack rules..."
                  value={opDescription}
                  onChange={(e) => setOpDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdminOpenPlayModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#ccff00] text-slate-950 font-black">
                  Create & Save Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Open Play Roster Modal */}
      {activeRosterSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-6 relative text-white my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">
                  Open Play Player Roster Management
                </span>
                <h3 className="text-xl font-black text-white">{activeRosterSession.title}</h3>
                <p className="text-xs text-slate-400">
                  {activeRosterSession.courtName} • {activeRosterSession.sessionDate} ({activeRosterSession.startTime} - {activeRosterSession.endTime})
                </p>
              </div>
              <button
                onClick={() => setManagingRosterSessionId(null)}
                className="py-1 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Close
              </button>
            </div>

            {/* Manually Add Registered Player Section */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">
                Add Registered Player to Roster
              </h4>
              <div className="flex items-center gap-2">
                <select
                  value={selectedPlayerToAdd}
                  onChange={(e) => setSelectedPlayerToAdd(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold"
                >
                  <option value="">-- Select Registered Player --</option>
                  {playerRankings.map((p) => (
                    <option key={p.playerId} value={p.playerId}>
                      {p.playerName} ({p.skillLevel} • DUPR {p.rating})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedPlayerToAdd) return;
                    const pObj = playerRankings.find((p) => p.playerId === selectedPlayerToAdd);
                    if (pObj) {
                      adminAddPlayerToOpenPlay(activeRosterSession.id, {
                        id: pObj.playerId,
                        name: pObj.playerName,
                        avatar: pObj.avatarUrl,
                      });
                      setSelectedPlayerToAdd('');
                    }
                  }}
                  disabled={!selectedPlayerToAdd}
                  className="py-2 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-black text-xs transition-all shrink-0"
                >
                  Add Player
                </button>
              </div>
            </div>

            {/* Joined Players List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">
                  Joined Players ({activeRosterSession.participantIds.length} / {activeRosterSession.maxPlayers})
                </h4>
                <span className="text-[10px] text-slate-400 font-semibold">
                  Entry Fee: ₱{activeRosterSession.entryFee}
                </span>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {activeRosterSession.participantIds.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500 border border-slate-800 rounded-2xl bg-slate-950/40">
                    No players have joined this session yet. Use the dropdown above to add players manually.
                  </div>
                ) : (
                  activeRosterSession.participantIds.map((pid, idx) => {
                    const matchedProfile = playerRankings.find((pr) => pr.playerId === pid);
                    const avatar = activeRosterSession.participantAvatars[idx] || matchedProfile?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150';
                    const name = matchedProfile?.playerName || (pid === currentUser.id ? currentUser.fullName : `Player (${pid.slice(0, 8)})`);
                    const chosenCat = activeRosterSession.participantCategories?.[idx] || 'Open Rotation';

                    return (
                      <div
                        key={pid}
                        className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <img src={avatar} alt={name} className="w-8 h-8 rounded-lg object-cover ring-1 ring-cyan-500/40" />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-white">{name}</p>
                              <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[10px] font-bold border border-cyan-500/20">
                                {chosenCat}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400">
                              {matchedProfile ? `${matchedProfile.skillLevel} • DUPR ${matchedProfile.rating}` : 'Registered Player'}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => adminRemovePlayerFromOpenPlay(activeRosterSession.id, pid)}
                          className="py-1 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 text-[11px] font-bold transition-all"
                        >
                          Remove Player
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Waitlist Section if any */}
            {activeRosterSession.waitlistIds.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <h4 className="font-extrabold text-amber-400 text-xs uppercase tracking-wider">
                  Waitlisted Players ({activeRosterSession.waitlistIds.length})
                </h4>
                <div className="space-y-2">
                  {activeRosterSession.waitlistIds.map((wId, idx) => (
                    <div key={wId} className="p-2.5 bg-slate-950 rounded-xl border border-amber-500/30 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={activeRosterSession.waitlistAvatars[idx] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'}
                          alt="Waitlist Avatar"
                          className="w-7 h-7 rounded-lg object-cover"
                        />
                        <span className="font-bold text-slate-200">Waitlist #{idx + 1}: {wId}</span>
                      </div>
                      <span className="text-[10px] text-amber-400 font-bold">Queue #{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
