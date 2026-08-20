import React, { useState } from 'react';
import { Santri, SPPPayment, ACADEMIC_MONTHS, DEFAULT_SPP_NOMINAL, CURRENT_ACADEMIC_YEAR } from '../types';
import { X, Printer, Download, CheckCircle2, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react';
import { downloadElementAsPDF, downloadElementAsImage, printElement } from '../utils/pdfExport';

interface KartuSPPModalProps {
  santri: Santri | null;
  payments: SPPPayment[];
  onClose: () => void;
}

export const KartuSPPModal: React.FC<KartuSPPModalProps> = ({
  santri,
  payments,
  onClose,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  if (!santri) return null;

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Filter payments for this santri
  const studentPayments = payments.filter(
    (p) => p.santriId === santri.id || p.santriNama === santri.namaLengkap
  );

  let totalPaid = 0;

  const monthlyStatusList = ACADEMIC_MONTHS.map((bulan) => {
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
  const totalTarget = totalMonths * (santri.nominalSpp || DEFAULT_SPP_NOMINAL);
  const remainingDues = Math.max(0, totalTarget - totalPaid);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const cleanName = santri.namaLengkap.replace(/[^a-zA-Z0-9]/g, '_');
      await downloadElementAsPDF('printableKartuSPP', `Kartu_SPP_${cleanName}`);
    } catch (e) {
      console.error('Download Kartu SPP PDF error:', e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadImage = async (format: 'png' | 'jpg') => {
    setIsDownloading(true);
    try {
      const cleanName = santri.namaLengkap.replace(/[^a-zA-Z0-9]/g, '_');
      await downloadElementAsImage('printableKartuSPP', `Kartu_SPP_${cleanName}`, format);
    } catch (e) {
      console.error(`Download Kartu SPP ${format} error:`, e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const cleanName = santri.namaLengkap.replace(/[^a-zA-Z0-9]/g, '_');
      await printElement('printableKartuSPP', `Kartu_SPP_${cleanName}`);
    } catch (e) {
      console.error('Print Kartu SPP error:', e);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 relative shadow-2xl overflow-y-auto max-h-[95vh] border border-gray-100">
        <button
          onClick={onClose}
          className="no-print absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header Controls */}
        <div className="no-print mb-6 pr-8">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black uppercase tracking-wider">
              Kartu Kendali Resmi
            </span>
            <span className="text-xs text-gray-400 font-semibold">• TA {CURRENT_ACADEMIC_YEAR}</span>
          </div>
          <h3 className="text-xl font-extrabold text-gray-900">Kartu Pembayaran SPP Santri</h3>
          <p className="text-xs text-gray-500 font-medium">
            Gunakan kartu ini sebagai bukti fisik & rekapitulasi pembayaran bulanan.
          </p>
        </div>

        {/* PRINTABLE CARD AREA */}
        <div
          id="printableKartuSPP"
          className="bg-white border-2 border-emerald-500 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden"
        >
          {/* Decorative Header Banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-b-2 border-[#2AB7CA]/30 pb-5 mb-5 gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[#2AB7CA] text-white flex items-center justify-center font-black text-2xl shadow-md shrink-0">
                📖
              </div>
              <div>
                <h4 className="text-xl font-black text-[#2AB7CA] tracking-tight">
                  TPQ BAITUSYSYUKUR
                </h4>
                <p className="text-xs font-extrabold text-gray-700 uppercase tracking-widest">
                  Kartu Pembayaran SPP Santri
                </p>
                <p className="text-[11px] font-bold text-gray-600">
                  Tahun Ajaran {CURRENT_ACADEMIC_YEAR}
                </p>
              </div>
            </div>

            <div className="text-right sm:text-right text-xs bg-emerald-50 border border-emerald-300 p-3 rounded-2xl self-stretch sm:self-auto flex sm:block items-center justify-between">
              <div>
                <div className="text-[10px] font-black text-emerald-900 uppercase tracking-wider">
                  NIP / ID Santri
                </div>
                <div className="font-black text-gray-900 font-mono text-sm">
                  TPQ-{santri.id?.substring(0, 6).toUpperCase() || '001'}
                </div>
              </div>
              <div className="text-[10px] text-emerald-800 font-bold mt-0.5">
                Printed: {todayStr}
              </div>
            </div>
          </div>

          {/* Student Profile Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-300 text-xs mb-5">
            <div>
              <span className="text-gray-600 font-extrabold uppercase text-[10px] block">Nama Lengkap</span>
              <span className="font-black text-gray-900 text-sm">{santri.namaLengkap}</span>
            </div>
            <div>
              <span className="text-gray-600 font-extrabold uppercase text-[10px] block">Nama Panggilan</span>
              <span className="font-extrabold text-gray-800 text-xs">{santri.namaPanggilan}</span>
            </div>
            <div>
              <span className="text-gray-600 font-extrabold uppercase text-[10px] block">Orang Tua / Wali</span>
              <span className="font-extrabold text-gray-800 text-xs">{santri.namaWali}</span>
            </div>
            <div>
              <span className="text-gray-600 font-extrabold uppercase text-[10px] block">Nominal SPP / Bulan</span>
              <span className="font-black text-emerald-800 text-xs">
                Rp {(santri.nominalSpp || DEFAULT_SPP_NOMINAL).toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* 12 Months Control Table */}
          <div className="mb-5 overflow-hidden rounded-2xl border border-gray-300 shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2AB7CA] text-white font-extrabold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-2.5 text-center w-10">No</th>
                  <th className="p-2.5">Bulan</th>
                  <th className="p-2.5 text-right">Nominal</th>
                  <th className="p-2.5 text-center">Status</th>
                  <th className="p-2.5 text-center">Tgl Bayar</th>
                  <th className="p-2.5 text-center w-24">Paraf Pengurus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-medium bg-white">
                {monthlyStatusList.map((m, idx) => (
                  <tr key={m.bulan} className={m.isPaid ? 'bg-emerald-50/50' : 'hover:bg-gray-50'}>
                    <td className="p-2 text-center font-bold text-gray-500">{idx + 1}</td>
                    <td className="p-2 font-black text-gray-900">
                      {m.bulan} <span className="text-gray-500 font-bold">{m.tahun}</span>
                    </td>
                    <td className="p-2 text-right font-extrabold text-gray-800">
                      Rp {(santri.nominalSpp || DEFAULT_SPP_NOMINAL).toLocaleString('id-ID')}
                    </td>
                    <td className="p-2 text-center">
                      {m.isPaid ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded-full font-black text-[10px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                          LUNAS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 px-2 py-0.5 rounded-full font-extrabold text-[10px]">
                          <AlertCircle className="w-3 h-3 text-rose-600" />
                          BELUM
                        </span>
                      )}
                    </td>
                    <td className="p-2 text-center text-[11px] font-bold text-gray-800">
                      {m.payment ? m.payment.tanggalBayar : '-'}
                    </td>
                    <td className="p-2 text-center">
                      {m.isPaid ? (
                        <div className="font-serif italic text-emerald-800 font-bold text-[11px]">
                          [TERVERIFIKASI]
                        </div>
                      ) : (
                        <div className="w-16 h-5 border border-dashed border-gray-400 mx-auto rounded"></div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Footer */}
          <div className="grid grid-cols-2 gap-4 pt-3 border-t-2 border-dashed border-gray-300 text-xs">
            <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-300">
              <span className="text-[10px] font-black text-emerald-900 uppercase block">Total Terbayar</span>
              <span className="font-black text-emerald-800 text-base">
                Rp {totalPaid.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="bg-rose-50 p-3 rounded-2xl border border-rose-300">
              <span className="text-[10px] font-black text-rose-900 uppercase block">Sisa Kewajiban</span>
              <span className="font-black text-rose-800 text-base">
                Rp {remainingDues.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* Official Signatures */}
          <div className="mt-6 pt-4 border-t border-gray-300 grid grid-cols-2 text-center text-xs text-gray-700">
            <div>
              <p className="text-[10px] font-black text-gray-600 uppercase">Wali Santri</p>
              <div className="h-12"></div>
              <p className="font-black text-gray-900">{santri.namaWali}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-600 uppercase">Pengurus TPQ</p>
              <div className="h-12 flex items-center justify-center">
                <span className="text-[10px] font-serif text-emerald-800 font-bold italic bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                  Stempel / TTD Resmi
                </span>
              </div>
              <p className="font-black text-gray-900">Ustadz / Bendahara TPQ</p>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="no-print mt-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handlePrint}
              disabled={isPrinting || isDownloading}
              className="py-3 px-4 bg-[#2AB7CA] hover:bg-[#239AA9] text-white font-extrabold text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              <span>{isPrinting ? 'Mencetak...' : 'Cetak Kartu SPP'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isDownloading || isPrinting}
              className="py-3 px-4 bg-[#FF6B6B] hover:bg-[#e55a5a] text-white font-extrabold text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Memproses...' : 'Unduh Kartu SPP (PDF)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => handleDownloadImage('png')}
              disabled={isDownloading || isPrinting}
              className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Unduh PNG</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadImage('jpg')}
              disabled={isDownloading || isPrinting}
              className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Unduh JPG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
