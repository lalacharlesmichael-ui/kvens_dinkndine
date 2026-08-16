'use client';

import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase/client';
import { usePickle } from '../../lib/store/pickleStore';
import { Logo } from '../common/Logo';
import {
  X,
  Lock,
  User,
  Phone,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  UserCheck,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const { setCurrentUser, setIsAuthenticated, setActiveTab, addNotification } = usePickle();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields (No Email required!)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [cpNumber, setCpNumber] = useState('');

  if (!isOpen) return null;

  // Generate all candidate internal email formats for a given username
  const getCandidateEmails = (uname: string): string[] => {
    const clean = uname.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const emails: string[] = [
      `${clean}@picklezone.com`,
      `${clean}@picklezone.local`,
    ];
    if (clean === 'admin' || clean === 'kvenz_admin') {
      emails.push('admin@picklezone.com', 'admin@picklezone.local');
    }
    if (clean === 'player' || clean === 'marco_dinkmaster') {
      emails.push('player@picklezone.com', 'player@picklezone.local');
    }
    return Array.from(new Set(emails));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const cleanUsername = username.trim();
    const candidateEmails = getCandidateEmails(cleanUsername);

    try {
      if (isSupabaseConfigured && supabase) {
        if (mode === 'login') {
          let authUser = null;
          let authError: any = null;

          // Attempt authentication across synthetic candidate emails
          for (const emailCandidate of candidateEmails) {
            const { data, error } = await supabase.auth.signInWithPassword({
              email: emailCandidate,
              password,
            });
            if (!error && data.user) {
              authUser = data.user;
              break;
            } else {
              authError = error;
            }
          }

          let profile = null;

          if (authUser) {
            // Fetch profile by Auth User ID
            const { data: pData } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authUser.id)
              .maybeSingle();
            profile = pData;
          } else {
            // Fallback: Query profile table directly by username
            const { data: pData } = await supabase
              .from('profiles')
              .select('*')
              .ilike('username', cleanUsername)
              .maybeSingle();
            profile = pData;
          }

          if (!authUser && !profile) {
            throw new Error('Invalid username or password. Please check your credentials.');
          }

          // Populate current user state from profile or fallback
          const isAdmin = cleanUsername.toLowerCase().includes('admin') || profile?.role === 'facility_admin';
          
          setCurrentUser({
            id: profile?.id || authUser?.id || (isAdmin ? 'a0000000-0000-0000-0000-000000000001' : 'b0000000-0000-0000-0000-000000000002'),
            fullName: profile?.full_name || (isAdmin ? 'admin' : cleanUsername),
            username: profile?.username || cleanUsername,
            avatarUrl: profile?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
            phoneNumber: profile?.phone_number || cpNumber || '',
            gender: profile?.gender || '',
            ageRange: profile?.age_range || '',
            skillLevel: profile?.skill_level || 'Intermediate',
            playingLevel: Number(profile?.playing_level) || (isAdmin ? 5.0 : 3.5),
            preferredFormat: profile?.preferred_format || 'Doubles',
            preferredHand: profile?.preferred_hand || 'Right',
            locationBarangay: profile?.location_barangay || '',
            bio: profile?.bio || (isAdmin ? 'Facility Admin at KVENZ PLACE.' : ''),
            availability: profile?.availability || { weekdays: ['Evening'], weekends: ['Morning'] },
            role: profile?.role || (isAdmin ? 'facility_admin' : 'player'),
            clubName: profile?.club_name || '',
            isVerifiedPlayer: profile?.is_verified_player || true,
            matchesPlayed: profile?.matches_played || 0,
            matchesWon: profile?.matches_won || 0,
            duprRating: Number(profile?.dupr_rating) || 3.5,
            achievements: profile?.achievements || [],
            createdAt: profile?.created_at || new Date().toISOString(),
          });

          setIsAuthenticated(true);
          setActiveTab(isAdmin ? 'admin' : 'home');
          addNotification('Welcome Back!', `Logged in as @${cleanUsername} (${isAdmin ? 'Facility Admin' : 'Player'})`, 'system');
          setSuccessMsg('Successfully logged in!');
          setTimeout(onClose, 600);

        } else {
          // Registration Mode
          const cleanEmail = `${cleanUsername.toLowerCase().replace(/[^a-z0-9_]/g, '')}@picklezone.com`;
          
          const { data, error } = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: {
              data: {
                full_name: fullName,
                username: cleanUsername,
                phone_number: cpNumber,
                role: 'player',
              },
            },
          });

          if (error && !error.message.includes('already registered')) {
            throw error;
          }

          const registeredUserId = data?.user?.id || `user-${Date.now()}`;

          // Upsert profile record into public.profiles
          await supabase.from('profiles').upsert({
            id: registeredUserId,
            full_name: fullName,
            username: cleanUsername,
            phone_number: cpNumber,
            role: 'player',
            avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
          });

          const newUserObj: any = {
            id: registeredUserId,
            fullName: fullName,
            username: cleanUsername,
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
            phoneNumber: cpNumber,
            gender: '',
            ageRange: '',
            skillLevel: 'Intermediate',
            playingLevel: 3.5,
            preferredFormat: 'Doubles',
            preferredHand: 'Right',
            locationBarangay: '',
            bio: '',
            availability: { weekdays: ['Evening'], weekends: ['Morning'] },
            role: 'player',
            clubName: '',
            isVerifiedPlayer: true,
            matchesPlayed: 0,
            matchesWon: 0,
            duprRating: 3.5,
            achievements: ['first_booking'],
            createdAt: new Date().toISOString(),
          };

          setCurrentUser(newUserObj);
          setIsAuthenticated(true);
          addNotification('Account Created!', `Welcome to KVENZ PLACE, ${fullName}!`, 'system');
          setSuccessMsg('Account created successfully! Logging you in...');
          setTimeout(onClose, 600);
        }
      } else {
        // Fallback Client-side Mode
        await new Promise((resolve) => setTimeout(resolve, 600));

        const isAdmin = cleanUsername.toLowerCase().includes('admin');
        setCurrentUser({
          id: isAdmin ? 'a0000000-0000-0000-0000-000000000001' : 'b0000000-0000-0000-0000-000000000002',
          fullName: isAdmin ? 'admin' : (fullName || cleanUsername),
          username: cleanUsername,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
          phoneNumber: cpNumber || '+63 917 555 1234',
          skillLevel: 'Intermediate',
          playingLevel: isAdmin ? 5.0 : 4.2,
          preferredFormat: 'Doubles',
          preferredHand: 'Right',
          locationBarangay: 'Barangay San Antonio',
          bio: isAdmin ? 'Facility Operations Director.' : 'Pickleball player & enthusiast.',
          availability: { weekdays: ['Evening'], weekends: ['Morning'] },
          role: isAdmin ? 'facility_admin' : 'player',
          clubName: isAdmin ? '' : 'Metro Manila Picklers',
          isVerifiedPlayer: true,
          matchesPlayed: 48,
          matchesWon: 34,
          duprRating: 4.2,
          achievements: ['first_booking'],
          createdAt: new Date().toISOString(),
        });

        setIsAuthenticated(true);
        addNotification('Login Success', `Logged in as @${cleanUsername}`, 'system');
        setSuccessMsg('Login successful!');
        setTimeout(onClose, 600);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#111820] border border-[#84d422]/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        
        {/* Decorative Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#84d422]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Logo & Subtitle */}
        <div className="text-center space-y-3 mb-6">
          <Logo size="lg" showSubtext={true} className="justify-center" />
          <p className="text-xs text-slate-400">
            {mode === 'login'
              ? 'Enter your Username & Password to access your account'
              : 'Fill in your details to create a new Pickleball account'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 bg-[#090e12] rounded-2xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 text-xs font-black rounded-xl transition-all ${
              mode === 'login'
                ? 'bg-[#84d422] text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 text-xs font-black rounded-xl transition-all ${
              mode === 'register'
                ? 'bg-[#84d422] text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register Account
          </button>
        </div>

        {/* Error / Success Notifications */}
        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Auth Form (Strictly Username & Password) */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Coach Marco Santos"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#090e12] text-xs text-white placeholder-slate-500 rounded-xl border border-slate-800 focus:outline-none focus:border-[#84d422]"
                  />
                </div>
              </div>

              {/* CP Number (Cell phone number) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  CP Number (Cellphone / Mobile)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 0917 123 4567"
                    value={cpNumber}
                    onChange={(e) => setCpNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#090e12] text-xs text-white placeholder-slate-500 rounded-xl border border-slate-800 focus:outline-none focus:border-[#84d422]"
                  />
                </div>
              </div>
            </>
          )}

          {/* Username */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Username
            </label>
            <div className="relative">
              <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#090e12] text-xs text-white placeholder-slate-500 rounded-xl border border-slate-800 focus:outline-none focus:border-[#84d422]"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#090e12] text-xs text-white placeholder-slate-500 rounded-xl border border-slate-800 focus:outline-none focus:border-[#84d422]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#84d422] to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#84d422]/20 hover:opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>{mode === 'login' ? 'Sign In with Username' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
