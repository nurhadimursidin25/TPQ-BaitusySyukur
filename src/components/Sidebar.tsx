import React from 'react';
import { ViewTab } from '../types';
import {
  Home,
  UserPlus,
  Users,
  ClipboardList,
  Eye,
  TrendingUp,
  BookOpen
} from 'lucide-react';

interface SidebarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpenMobile,
  setIsOpenMobile,
}) => {
  const menuItems = [
    { id: 'view-dashboard' as ViewTab, label: '🏠 Dashboard Utama', icon: Home },
    { id: 'view-santri' as ViewTab, label: '👤 Data Santri Baru', icon: UserPlus },
    { id: 'view-daftar-santri' as ViewTab, label: '📋 Daftar Santri', icon: Users },
    { id: 'view-catat' as ViewTab, label: '📝 Catat SPP (Admin)', icon: ClipboardList },
    { id: 'view-pantau' as ViewTab, label: '👀 Pantau & Cetak SPP', icon: Eye },
    { id: 'view-cashflow' as ViewTab, label: '📊 Cashflow SPP', icon: TrendingUp },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      <aside
        className={`no-print fixed md:sticky top-0 left-0 h-screen w-[270px] bg-white p-6 shadow-md flex flex-col gap-6 z-30 transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 text-xl font-extrabold text-[#2AB7CA]">
          <div className="bg-[#FED766] text-[#333333] w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-sm">
            📖
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold text-[#2AB7CA]">TPQ BaitusySyukur</span>
            <span className="text-xs font-semibold text-gray-400">Sistem SPP Real-time</span>
          </div>
        </div>

        {/* Navigation menu */}
        <nav className="flex-1 overflow-y-auto">
          <ul className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsOpenMobile(false);
                    }}
                    className={`w-full text-left font-bold py-3 px-4 rounded-xl transition-all duration-200 flex items-center gap-3 cursor-pointer ${
                      isActive
                        ? 'bg-[#2AB7CA] text-white shadow-md shadow-[#2AB7CA]/20 translate-x-1'
                        : 'text-gray-600 hover:bg-[#F4F7F6] hover:text-[#2AB7CA]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer info */}
        <div className="pt-4 border-t border-gray-100 text-xs text-gray-500 text-center">
          <p className="font-semibold text-gray-700">Tahun Ajaran 2026/2027</p>
          <p className="mt-0.5 text-[11px] text-gray-400">TPQ BaitusySyukur © 2026</p>
        </div>
      </aside>
    </>
  );
};
