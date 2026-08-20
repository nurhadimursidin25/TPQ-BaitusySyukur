import React from 'react';
import { Santri, SPPPayment, ViewTab, DEFAULT_SPP_NOMINAL } from '../types';
import { Users, CheckCircle2, Clock, ArrowRight, UserPlus, Receipt, CreditCard, Wallet } from 'lucide-react';

interface DashboardViewProps {
  santriList: Santri[];
  payments: SPPPayment[];
  setActiveTab: (tab: ViewTab) => void;
  onSelectSantriForPantau: (santriNama: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  santriList,
  payments,
  setActiveTab,
  onSelectSantriForPantau,
}) => {
  // Current month calculation
  const currentMonthName = 'Agustus'; // Current active month in academic calendar
  const currentYear = 2026;

  // Santri count
  const totalSantri = santriList.length;

  // Count paid santri for current month
  const paidSantriIds = new Set(
    payments
      .filter((p) => p.bulan === currentMonthName && p.tahun === currentYear)
      .map((p) => p.santriId)
  );

  const lunasCount = paidSantriIds.size;
  const pendingCount = Math.max(0, totalSantri - lunasCount);

  // Recent payments
  const sortedPayments = [...payments].sort((a, b) => {
    const dateA = new Date(a.tanggalBayar).getTime();
    const dateB = new Date(b.tanggalBayar).getTime();
    return dateB - dateA;
  }).slice(0, 5);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Islamic Greeting & Hadith Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2AB7CA] to-[#1294A7] p-6 sm:p-8 text-white shadow-xl shadow-[#2AB7CA]/20">
        <div className="absolute -right-6 -bottom-8 text-[120px] opacity-15 pointer-events-none select-none">
          🌟
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold mb-3 tracking-tight">
          Keutamaan Mempelajari Al-Qur'an
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-cyan-50 max-w-3xl mb-4 font-medium">
          Bapak/Ibu Wali Santri yang dirahmati Allah, mari kita terus dukung dan iringi semangat ananda dalam menuntut ilmu agama. Harta yang dikeluarkan untuk pendidikan Al-Qur'an anak adalah investasi amal jariyah terbaik.
        </p>

        <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl font-semibold italic text-sm sm:text-base border border-white/20 my-4 shadow-inner">
          "Sebaik-baik kalian adalah orang yang belajar Al-Qur’an dan mengajarkannya."
          <span className="block not-italic font-normal text-xs sm:text-sm text-cyan-100 mt-1">
            — (HR. Bukhari no. 5027)
          </span>
        </div>

        <p className="text-xs sm:text-sm text-cyan-100 leading-relaxed font-medium">
          Barangsiapa yang membaca Al-Qur'an, mempelajarinya, dan mengamalkannya, maka dipakaikan mahkota dari cahaya pada hari kiamat kepada kedua orang tuanya. (Sesuai pemahaman Salafush Shalih).
        </p>
      </div>

      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Total Santri */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-bold shrink-0">
            👦
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Total Santri
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
              {totalSantri} <span className="text-sm font-semibold text-gray-500">Anak</span>
            </div>
          </div>
        </div>

        {/* Lunas SPP Bulan Ini */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl font-bold shrink-0">
            ✅
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Lunas SPP ({currentMonthName})
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
              {lunasCount} <span className="text-sm font-semibold text-gray-500">Santri</span>
            </div>
          </div>
        </div>

        {/* Menunggu Pembayaran */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl font-bold shrink-0">
            ⏳
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Menunggu Pembayaran
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
              {pendingCount} <span className="text-sm font-semibold text-gray-500">Santri</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Shortcuts */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-[#2AB7CA] mb-4 flex items-center gap-2">
          ⚡ Akses Cepat Menu SPP
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <button
            onClick={() => setActiveTab('view-santri')}
            className="p-4 rounded-xl bg-[#F4F7F6] hover:bg-[#2AB7CA] hover:text-white transition-all text-gray-700 font-bold text-xs sm:text-sm flex flex-col items-center gap-2 text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-white/20 flex items-center justify-center text-lg shadow-xs">
              ➕
            </div>
            <span>Santri Baru</span>
          </button>

          <button
            onClick={() => setActiveTab('view-catat')}
            className="p-4 rounded-xl bg-[#F4F7F6] hover:bg-[#2AB7CA] hover:text-white transition-all text-gray-700 font-bold text-xs sm:text-sm flex flex-col items-center gap-2 text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-white/20 flex items-center justify-center text-lg shadow-xs">
              📝
            </div>
            <span>Catat SPP</span>
          </button>

          <button
            onClick={() => setActiveTab('view-pantau')}
            className="p-4 rounded-xl bg-[#F4F7F6] hover:bg-[#2AB7CA] hover:text-white transition-all text-gray-700 font-bold text-xs sm:text-sm flex flex-col items-center gap-2 text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-white/20 flex items-center justify-center text-lg shadow-xs">
              👀
            </div>
            <span>Pantau SPP</span>
          </button>

          <button
            onClick={() => setActiveTab('view-cashflow')}
            className="p-4 rounded-xl bg-[#F4F7F6] hover:bg-[#2AB7CA] hover:text-white transition-all text-gray-700 font-bold text-xs sm:text-sm flex flex-col items-center gap-2 text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-white/20 flex items-center justify-center text-lg shadow-xs">
              📊
            </div>
            <span>Cashflow Kas</span>
          </button>
        </div>
      </div>

      {/* Recent Real-time Transactions Stream */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-[#2AB7CA] flex items-center gap-2">
            💳 Pembayaran SPP Terakhir
          </h3>
          <button
            onClick={() => setActiveTab('view-pantau')}
            className="text-xs font-bold text-[#2AB7CA] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {sortedPayments.length === 0 ? (
          <p className="text-sm text-gray-400 italic py-6 text-center">
            Belum ada catatan pembayaran SPP.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {sortedPayments.map((payment) => (
              <div
                key={payment.id}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/80 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm">
                    ✓
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        onSelectSantriForPantau(payment.santriNama);
                        setActiveTab('view-pantau');
                      }}
                      className="font-bold text-gray-900 text-sm hover:text-[#2AB7CA] text-left cursor-pointer"
                    >
                      {payment.santriNama}
                    </button>
                    <div className="text-xs text-gray-400">
                      Bulan {payment.bulan} {payment.tahun} • {payment.tanggalBayar}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-extrabold text-emerald-600 text-sm block">
                    + Rp {payment.nominal.toLocaleString('id-ID')}
                  </span>
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full inline-block">
                    {payment.refNo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
