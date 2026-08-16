'use client';

import React from 'react';
import { AppImage } from './AppImage';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtext?: boolean;
  onClick?: () => void;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showSubtext = true,
  onClick,
  className = '',
}) => {
  const sizeMap = {
    sm: { img: 'w-8 h-8 rounded-lg', title: 'text-base', sub: 'text-[9px]' },
    md: { img: 'w-10 h-10 rounded-xl', title: 'text-lg', sub: 'text-[10px]' },
    lg: { img: 'w-14 h-14 rounded-2xl', title: 'text-2xl', sub: 'text-xs' },
    xl: { img: 'w-20 h-20 rounded-3xl', title: 'text-3xl', sub: 'text-sm' },
  };

  const current = sizeMap[size];

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-3 select-none ${
        onClick ? 'cursor-pointer group hover:opacity-95 transition-all' : ''
      } ${className}`}
    >
      <div className={`relative shrink-0 overflow-hidden ring-2 ring-[#84d422]/50 shadow-[0_0_18px_rgba(132,212,34,0.35)] transition-transform duration-300 ${onClick ? 'group-hover:scale-105' : ''} ${current.img}`}>
        <AppImage
          src="/dinkndine.jpg"
          alt="KVENZ PLACE Logo"
          className="w-full h-full object-cover bg-[#090e12]"
        />
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-black tracking-tight text-white ${current.title}`}>
            KVENZ
          </span>
          <span className={`font-black tracking-tight text-[#84d422] ${current.title}`}>
            PLACE
          </span>
        </div>
        {showSubtext && (
          <p className={`font-bold tracking-widest text-[#94a3b8] uppercase mt-1 leading-none ${current.sub}`}>
            PICKLEBALL COURT
          </p>
        )}
      </div>
    </div>
  );
};
