import React, { useState, useEffect } from 'react';
import { Santri, SPPPayment, ACADEMIC_MONTHS, DEFAULT_SPP_NOMINAL } from '../types';
import { Printer, CreditCard, FileText } from 'lucide-react';

interface PantauSPPViewProps {
  santriList: Santri[];
  payments: SPPPayment[];
  selectedSantriNama: string;
  setSelectedSantriNama: (nama: string) => void;
  onOpenReceipt: (payment: SPPPayment, santriNama: string) => void;
  onOpenAnnualReport: (santri: Santri) => void;
  onOpenKartuSPP?: (santri: Santri) => void;
  onSuccess: (msg: string) => void;
}

export const PantauSPPView: React.FC<PantauSPPViewProps> = ({
  santriList,
  payments,
  selectedSantriNama,
  setSelectedSantriNama,
  onOpenReceipt,
  onOpenAnnualReport,
  onOpenKartuSPP,
  onSuccess,
}) => {
  // If no student is selected yet, pick the first one from list
  useEffect(() => {
    if (!selectedSantriNama && santriList.length > 0) {
      setSelectedSantriNama(santriList[0].namaLengkap);
    }
  }, [santriList, selectedSantriNama, setSelectedSantriNama]);

  const activeSantri = santriList.find((s) => s.namaLengkap === selectedSantriNama) || santriList[0];

  // Get payments for the active student
  const studentPayments = payments.filter(
    (p) => p.santriId === activeSantri?.id || p.santriNama === activeSantri?.namaLengkap
  );

  const monthlyBreakdown = ACADEMIC_MONTHS.map((bulan) => {
    const year = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].includes(bulan)
      ? 2026
      : 2027;

    const payment = studentPayments.find(
      (p) => p.bulan === bulan && p.tahun === year
    );

    return {
      bulan,
      tahun: year,
      nominal: payment ? payment.nominal : DEFAULT_SPP_NOMINAL,
      isLunas: Boolean(payment),
      payment,
    };
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-6">
          <div className="flex-1">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#2AB7CA] flex items-center gap-2">
              👀 Pantauan & Cetak SPP Santri
            </h3>

            <div className="mt-4 max-w-sm">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Pilih Santri yang ingin dipantau:
              </label>
              <select
                value={selectedSantriNama}
                onChange={(e) => {
                  setSelectedSantriNama(e.target.value);
                  onSuccess(`Menampilkan data SPP untuk ${e.target.value}`);
                }}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none text-sm font-extrabold text-gray-800 bg-white shadow-xs cursor-pointer"
              >
                {santriList.map((s) => (
                  <option key={s.id || s.namaLengkap} value={s.namaLengkap}>
                    {s.namaLengkap} ({s.namaPanggilan})
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs sm:text-sm text-gray-500 mt-2 font-medium">
              Rekapitulasi pembayaran untuk ananda{' '}
              <strong className="text-gray-900 font-extrabold">{activeSantri?.namaLengkap || 'Santri'}</strong>.
            </p>
          </div>

          {/* Action Buttons for Kartu SPP and Annual Report */}
          {activeSantri && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenKartuSPP && (
                <button
                  onClick={() => onOpenKartuSPP(activeSantri)}
                  className="px-4 py-2.5 bg-[#FF6B6B] hover:bg-[#e55a5a] text-white font-extrabold text-sm rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>🪪 Kartu SPP (PDF & Cetak)</span>
                </button>
              )}

              <button
                onClick={() => onOpenAnnualReport(activeSantri)}
                className="px-4 py-2.5 bg-[#8A2BE2] hover:bg-[#7a24c9] text-white font-extrabold text-sm rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>🖨️ Cetak Laporan Tahunan</span>
              </button>
            </div>
          )}
        </div>

        {/* Table Breakdown */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="bg-[#F4F7F6] text-gray-600 font-extrabold text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 border-b border-gray-200">Bulan / Tahun</th>
                <th className="p-4 border-b border-gray-200">Nominal SPP</th>
                <th className="p-4 border-b border-gray-200">Status</th>
                <th className="p-4 border-b border-gray-200">Aksi Cetak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {monthlyBreakdown.map((item) => (
                <tr key={`${item.bulan}-${item.tahun}`} className="hover:bg-gray-50/80 transition-colors">
                  <td className="p-4 font-bold text-gray-900">
                    {item.bulan} {item.tahun}
                  </td>
                  <td className="p-4 font-semibold text-gray-800">
                    Rp {item.nominal.toLocaleString('id-ID')}
                  </td>
                  <td className="p-4">
                    {item.isLunas ? (
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#D9F7E8] text-[#1E995B] inline-block">
                        Lunas ✓
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FFE3E3] text-[#D63939] inline-block">
                        Belum Lunas
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    {item.isLunas && item.payment ? (
                      <button
                        onClick={() => onOpenReceipt(item.payment!, activeSantri?.namaLengkap || '')}
                        className="px-3.5 py-1.5 bg-[#2AB7CA] hover:bg-[#239AA9] text-white font-bold text-xs rounded-lg transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>🖨️ Cetak Struk</span>
                      </button>
                    ) : (
                      <button
                        disabled
                        className="px-3.5 py-1.5 bg-gray-100 text-gray-400 font-semibold text-xs rounded-lg cursor-not-allowed flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5 opacity-50" />
                        <span>🖨️ Cetak Struk</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Info Banner */}
        <div className="mt-6 p-4 bg-[#FFF9E6] border-l-4 border-[#FED766] rounded-xl text-xs sm:text-sm text-amber-900 font-medium leading-relaxed">
          <strong>Informasi:</strong> SPP bulanan dibayarkan selambat-lambatnya tanggal 10 setiap bulannya. Jazaakumullahu khairan atas kerjasamanya.
        </div>
      </div>
    </div>
  );
};
