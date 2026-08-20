import React, { useState } from 'react';
import { Santri, SPPPayment, ACADEMIC_MONTHS, DEFAULT_SPP_NOMINAL, CURRENT_ACADEMIC_YEAR } from '../types';
import { X, Printer, Download, Image as ImageIcon } from 'lucide-react';
import { downloadElementAsPDF, downloadElementAsImage, printElement } from '../utils/pdfExport';

interface AnnualReportModalProps {
  santri: Santri | null;
  payments: SPPPayment[];
  onClose: () => void;
}

export const AnnualReportModal: React.FC<AnnualReportModalProps> = ({
  santri,
  payments,
  onClose,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  if (!santri) return null;

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const cleanName = santri.namaLengkap.replace(/[^a-zA-Z0-9]/g, '_');
      await downloadElementAsPDF('printableAnnualReceipt', `Laporan_SPP_${cleanName}`);
    } catch (e) {
      console.error('Download Laporan PDF error:', e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadImage = async (format: 'png' | 'jpg') => {
    setIsDownloading(true);
    try {
      const cleanName = santri.namaLengkap.replace(/[^a-zA-Z0-9]/g, '_');
      await downloadElementAsImage('printableAnnualReceipt', `Laporan_SPP_${cleanName}`, format);
    } catch (e) {
      console.error(`Download Laporan ${format} error:`, e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const cleanName = santri.namaLengkap.replace(/[^a-zA-Z0-9]/g, '_');
      await printElement('printableAnnualReceipt', `Laporan_SPP_${cleanName}`);
    } catch (e) {
      console.error('Print Laporan error:', e);
    } finally {
      setIsPrinting(false);
    }
  };

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Filter payments for this student
  const studentPayments = payments.filter((p) => p.santriId === santri.id || p.santriNama === santri.namaLengkap);

  let totalPaid = 0;

  const monthlyStatusList = ACADEMIC_MONTHS.map((bulan) => {
    // Determine year based on academic calendar (Juli-Desember is 2026, Januari-Juni is 2027)
    const year = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].includes(bulan)
      ? 2026
      : 2027;

    const matchedPayment = studentPayments.find(
      (p) => p.bulan === bulan && p.tahun === year
    );

    if (matchedPayment) {
      totalPaid += matchedPayment.nominal;
    }

    return {
      bulan,
      tahun: year,
      isPaid: Boolean(matchedPayment),
      payment: matchedPayment,
    };
  });

  const totalMonths = ACADEMIC_MONTHS.length;
  const totalDueAnnual = totalMonths * DEFAULT_SPP_NOMINAL;
  const remainingDues = Math.max(0, totalDueAnnual - totalPaid);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#F4F7F6] w-full max-w-xl rounded-3xl p-6 relative shadow-2xl overflow-y-auto max-h-[92vh]">
        <button
          onClick={onClose}
          className="no-print absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="no-print text-lg font-extrabold text-center text-gray-800 mb-4">
          Pratinjau Laporan SPP Tahunan
        </h3>

        {/* Printable Card Area */}
        <div
          id="printableAnnualReceipt"
          className="bg-white border-2 border-dashed border-gray-300 rounded-2xl p-6 shadow-xs space-y-4"
        >
          {/* Header */}
          <div className="text-center border-b-2 border-gray-200 pb-3">
            <h4 className="text-xl font-black text-[#2AB7CA] flex items-center justify-center gap-1.5">
              <span>📖</span> TPQ BaitusySyukur
            </h4>
            <p className="text-xs font-black text-gray-700 uppercase tracking-wider mt-0.5">
              Laporan Rekapitulasi SPP Tahunan
            </p>
          </div>

          {/* Student Info */}
          <div className="text-xs sm:text-sm space-y-1.5 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
            <div className="flex justify-between">
              <span className="text-gray-700 font-bold">Nama Santri:</span>
              <span className="font-black text-gray-900">{santri.namaLengkap} ({santri.namaPanggilan})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700 font-bold">Nama Wali:</span>
              <span className="font-black text-gray-900">{santri.namaWali}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700 font-bold">Tahun Ajaran:</span>
              <span className="font-black text-[#2AB7CA]">{CURRENT_ACADEMIC_YEAR}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700 font-bold">Tanggal Cetak:</span>
              <span className="font-extrabold text-gray-900">{todayStr}</span>
            </div>
          </div>

          {/* Table Breakdown */}
          <div className="overflow-x-auto rounded-xl border border-gray-300">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2AB7CA] text-white font-extrabold border-b border-gray-300">
                <tr>
                  <th className="p-2.5">Bulan</th>
                  <th className="p-2.5 text-right">Nominal</th>
                  <th className="p-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-medium bg-white">
                {monthlyStatusList.map((m) => (
                  <tr key={m.bulan} className="hover:bg-gray-50">
                    <td className="p-2.5 font-black text-gray-900">
                      {m.bulan} {m.tahun}
                    </td>
                    <td className="p-2.5 text-right font-extrabold text-gray-800">
                      Rp {DEFAULT_SPP_NOMINAL.toLocaleString('id-ID')}
                    </td>
                    <td className="p-2.5 text-right">
                      {m.isPaid ? (
                        <span className="text-emerald-800 font-black">LUNAS</span>
                      ) : (
                        <span className="text-rose-700 font-extrabold">BELUM</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="pt-2 border-t-2 border-dashed border-gray-300 text-xs sm:text-sm space-y-1.5">
            <div className="flex justify-between font-bold text-gray-800">
              <span>Total Dibayar:</span>
              <span className="text-emerald-800 font-black text-base">
                Rp {totalPaid.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between font-bold text-gray-800">
              <span>Sisa Tunggakan:</span>
              <span className="text-rose-700 font-black text-base">
                Rp {remainingDues.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* Signature Footer */}
          <div className="text-center text-xs text-gray-600 italic pt-3 border-t border-gray-200">
            <p className="font-semibold text-gray-700">Mohon simpan laporan ini sebagai bukti rekapitulasi resmi.</p>
            <p className="mt-0.5 text-[11px] text-gray-700 font-bold">
              Terima kasih atas kepercayaan Bapak/Ibu kepada TPQ BaitusySyukur.
            </p>
          </div>
        </div>

        <div className="no-print mt-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePrint}
              disabled={isPrinting || isDownloading}
              className="py-2.5 px-3 bg-[#8A2BE2] hover:bg-[#7a24c9] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              <span>{isPrinting ? 'Mencetak...' : 'Cetak Laporan'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isDownloading || isPrinting}
              className="py-2.5 px-3 bg-[#FF6B6B] hover:bg-[#e55a5a] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Memproses...' : 'Unduh PDF'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200/60">
            <button
              type="button"
              onClick={() => handleDownloadImage('png')}
              disabled={isDownloading || isPrinting}
              className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Unduh PNG</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadImage('jpg')}
              disabled={isDownloading || isPrinting}
              className="py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Unduh JPG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
