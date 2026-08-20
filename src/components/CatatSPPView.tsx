import React, { useState } from 'react';
import { Santri, ACADEMIC_MONTHS, DEFAULT_SPP_NOMINAL, ViewTab } from '../types';
import { addSPPPayment } from '../services/db';

interface CatatSPPViewProps {
  santriList: Santri[];
  onSuccess: (msg: string) => void;
  setActiveTab: (tab: ViewTab) => void;
  onSelectSantriForPantau: (santriNama: string) => void;
}

export const CatatSPPView: React.FC<CatatSPPViewProps> = ({
  santriList,
  onSuccess,
  setActiveTab,
  onSelectSantriForPantau,
}) => {
  const [selectedSantriId, setSelectedSantriId] = useState('');
  const [bulan, setBulan] = useState<string>('Agustus');
  const [tahun, setTahun] = useState<number>(2026);
  const [nominal, setNominal] = useState<number>(DEFAULT_SPP_NOMINAL);
  const [tanggalBayar, setTanggalBayar] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [catatan, setCatatan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSantriId) {
      alert('Mohon pilih santri terlebih dahulu!');
      return;
    }

    const santriObj = santriList.find((s) => s.id === selectedSantriId);
    if (!santriObj) return;

    try {
      setIsSubmitting(true);
      await addSPPPayment({
        santriId: santriObj.id!,
        santriNama: santriObj.namaLengkap,
        bulan,
        tahun: Number(tahun),
        nominal: Number(nominal),
        tanggalBayar,
        catatan: catatan.trim() || `Pembayaran SPP Bulan ${bulan}`,
      });

      onSuccess('Jazaakumullah Khairan, Pembayaran SPP Berhasil Dicatat!');
      onSelectSantriForPantau(santriObj.namaLengkap);
      setActiveTab('view-pantau');
    } catch (err) {
      console.error('Error recording SPP:', err);
      alert('Gagal mencatat pembayaran SPP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto animate-fadeIn">
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="mb-6">
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#2AB7CA] flex items-center gap-2">
            📝 Pencatatan SPP Santri
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Formulir untuk pengurus TPQ mencatat pembayaran SPP bulanan santri secara teratur.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Santri Picker */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Pilih Santri <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedSantriId}
              onChange={(e) => setSelectedSantriId(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium bg-white"
            >
              <option value="">-- Pilih Santri --</option>
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.namaLengkap} ({s.namaPanggilan}) - Wali: {s.namaWali}
                </option>
              ))}
            </select>
          </div>

          {/* Grid Bulan & Tahun */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                Bulan <span className="text-red-500">*</span>
              </label>
              <select
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium bg-white"
              >
                {ACADEMIC_MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                Tahun SPP <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={tahun}
                onChange={(e) => setTahun(Number(e.target.value))}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium bg-white"
              />
            </div>
          </div>

          {/* Nominal Pembayaran */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Nominal Pembayaran (Rp) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">
                Rp
              </span>
              <input
                type="number"
                value={nominal}
                onChange={(e) => setNominal(Number(e.target.value))}
                required
                step="5000"
                placeholder="50000"
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-bold"
              />
            </div>
            <div className="flex gap-2 mt-2">
              {[50000, 100000, 150000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setNominal(amt)}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-cyan-50 hover:text-[#2AB7CA] rounded-lg text-xs font-bold text-gray-600 transition-colors cursor-pointer"
                >
                  Rp {amt.toLocaleString('id-ID')}
                </button>
              ))}
            </div>
          </div>

          {/* Tanggal Bayar */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Tanggal Transaksi <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={tanggalBayar}
              onChange={(e) => setTanggalBayar(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium bg-white"
            />
          </div>

          {/* Catatan / Keterangan */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Catatan / Keterangan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Titip via Mas Fulan / Transfer"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#FED766] hover:bg-[#f4c438] text-[#333333] font-extrabold text-base rounded-xl transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Menyimpan Pembayaran...' : 'Simpan Pembayaran SPP'}
          </button>
        </form>
      </div>
    </div>
  );
};
