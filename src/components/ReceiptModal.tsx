import React, { useState } from 'react';
import { SPPPayment } from '../types';
import { X, Printer, Download, Image as ImageIcon } from 'lucide-react';
import { downloadElementAsPDF, downloadElementAsImage, printElement } from '../utils/pdfExport';

interface ReceiptModalProps {
  payment: SPPPayment | null;
  santriNama: string;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  payment,
  santriNama,
  onClose,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  if (!payment) return null;

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const filename = `Struk_SPP_${payment.refNo}`;
      await downloadElementAsPDF('printableReceipt', filename);
    } catch (e) {
      console.error('Download PDF error:', e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadImage = async (format: 'png' | 'jpg') => {
    setIsDownloading(true);
    try {
      const filename = `Struk_SPP_${payment.refNo}`;
      await downloadElementAsImage('printableReceipt', filename, format);
    } catch (e) {
      console.error(`Download ${format} error:`, e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const filename = `Struk_SPP_${payment.refNo}`;
      await printElement('printableReceipt', filename);
    } catch (e) {
      console.error('Print error:', e);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#F4F7F6] w-full max-w-md rounded-3xl p-6 relative shadow-2xl">
        <button
          onClick={onClose}
          className="no-print absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="no-print text-lg font-extrabold text-center text-gray-800 mb-4">
          Pratinjau Struk SPP Bulanan
        </h3>

        {/* Printable Card Area */}
        <div
          id="printableReceipt"
          className="bg-white border-2 border-dashed border-gray-300 rounded-2xl p-6 shadow-xs"
        >
          <div className="text-center border-b-2 border-gray-200 pb-4 mb-4">
            <h4 className="text-lg font-black text-[#2AB7CA] flex items-center justify-center gap-1.5">
              <span>📖</span> TPQ BaitusySyukur
            </h4>
            <p className="text-xs font-bold text-gray-600 mt-0.5">
              Bukti Pembayaran SPP Online
            </p>
          </div>

          <div className="text-sm space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-bold">No. Referensi:</span>
              <span className="font-black text-gray-900">{payment.refNo}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-bold">Tgl. Bayar:</span>
              <span className="font-extrabold text-gray-900">{payment.tanggalBayar}</span>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-gray-200">
              <span className="text-gray-700 font-bold">Nama Santri:</span>
              <span className="font-black text-gray-900 text-base">{santriNama}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-bold">Pembayaran:</span>
              <span className="font-extrabold text-gray-900">
                SPP Bulan {payment.bulan} {payment.tahun}
              </span>
            </div>

            <div className="flex justify-between items-center pt-3 border-t-2 border-dashed border-gray-300">
              <span className="text-gray-800 font-extrabold">Total Nominal:</span>
              <span className="font-black text-[#2AB7CA] text-lg">
                Rp {payment.nominal.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-bold">Status:</span>
              <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-0.5 rounded-full text-xs font-black">
                LUNAS ✓
              </span>
            </div>
          </div>

          <div className="text-center text-xs text-gray-600 italic pt-4 mt-4 border-t border-gray-200">
            <p className="font-bold text-gray-800">"Jazaakumullahu khairan katsiran"</p>
            <p className="mt-1 text-[11px] font-semibold text-gray-700">
              Semoga menjadi ilmu yang bermanfaat dan amal jariyah bagi kedua orang tua.
            </p>
          </div>
        </div>

        <div className="no-print mt-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handlePrint}
              disabled={isPrinting || isDownloading}
              className="py-2.5 px-3 bg-[#2AB7CA] hover:bg-[#239AA9] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50 col-span-2 sm:col-span-1"
            >
              <Printer className="w-4 h-4" />
              <span>{isPrinting ? 'Mencetak...' : 'Cetak Struk'}</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading || isPrinting}
              className="py-2.5 px-3 bg-[#FF6B6B] hover:bg-[#e55a5a] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50 col-span-2 sm:col-span-1"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Memproses...' : 'Unduh PDF'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200/60">
            <button
              onClick={() => handleDownloadImage('png')}
              disabled={isDownloading || isPrinting}
              className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Unduh PNG</span>
            </button>

            <button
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
