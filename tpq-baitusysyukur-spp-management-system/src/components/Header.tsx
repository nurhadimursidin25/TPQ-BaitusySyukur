import React from 'react';
import { Menu, Wifi } from 'lucide-react';
import { CURRENT_ACADEMIC_YEAR } from '../types';

interface HeaderProps {
  onToggleMobileMenu: () => void;
  totalSantriCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileMenu,
  totalSantriCount,
}) => {
  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="no-print flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="md:hidden p-2.5 bg-white rounded-xl shadow-sm border border-gray-200 text-gray-700 hover:bg-gray-50 focus:outline-none cursor-pointer"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Ahlan wa Sahlan! 👋
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-gray-500 mt-0.5">
            {currentDate}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 self-end sm:self-auto">
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-200 shadow-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <Wifi className="w-3.5 h-3.5" />
          <span>Real-time Sync Active</span>
        </div>

        <div className="bg-white px-3.5 py-1.5 rounded-xl border border-gray-200 shadow-xs text-xs font-bold text-gray-700">
          Tahun Ajaran <span className="text-[#2AB7CA] font-extrabold">{CURRENT_ACADEMIC_YEAR}</span>
        </div>
      </div>
    </header>
  );
};
