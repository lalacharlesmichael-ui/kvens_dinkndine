'use client';

import React, { useEffect, useState } from 'react';
import { usePickle } from '../../lib/store/pickleStore';
import { AppNotification } from '../../lib/types';
import { CheckCircle2, Bell, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { notifications, markNotificationRead } = usePickle();
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  useEffect(() => {
    // Pick the latest unread notification
    const unread = notifications.find((n) => !n.read);
    if (unread) {
      setActiveToast(unread);
      const timer = setTimeout(() => {
        markNotificationRead(unread.id);
        setActiveToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    } else {
      setActiveToast(null);
    }
  }, [notifications, markNotificationRead]);

  if (!activeToast) return null;

  return (
    <div className="fixed top-5 right-5 z-50 max-w-sm w-full animate-in slide-in-from-top duration-300">
      <div className="bg-[#111820]/95 backdrop-blur-xl border border-[#84d422]/50 p-4 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.6)] flex items-start gap-3 text-slate-100">
        <div className="p-2 rounded-xl bg-[#84d422]/20 text-[#84d422] shrink-0 border border-[#84d422]/40">
          {activeToast.type === 'booking' ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : activeToast.type === 'payment' ? (
            <CheckCircle2 className="w-5 h-5 text-amber-400" />
          ) : activeToast.type === 'tournament' ? (
            <Bell className="w-5 h-5 text-purple-400" />
          ) : (
            <Bell className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 min-w-0 pr-2">
          <h5 className="font-extrabold text-sm text-white flex items-center gap-1.5">
            <span>{activeToast.title}</span>
          </h5>
          <p className="text-xs text-slate-300 mt-0.5 leading-snug">
            {activeToast.message}
          </p>
        </div>

        <button
          onClick={() => {
            markNotificationRead(activeToast.id);
            setActiveToast(null);
          }}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
