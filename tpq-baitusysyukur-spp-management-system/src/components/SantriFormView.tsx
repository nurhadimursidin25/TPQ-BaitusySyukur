import React, { useState } from 'react';
import { addSantri } from '../services/db';
import { Gender, ViewTab } from '../types';

interface SantriFormViewProps {
  onSuccess: (msg: string) => void;
  setActiveTab: (tab: ViewTab) => void;
}

export const SantriFormView: React.FC<SantriFormViewProps> = ({
  onSuccess,
  setActiveTab,
}) => {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [namaPanggilan, setNamaPanggilan] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<Gender>('Laki-laki (Ikhwan)');
  const [namaWali, setNamaWali] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaLengkap.trim() || !namaWali.trim() || !noHp.trim()) {
      alert('Mohon isi field utama yang wajib!');
      return;
    }

    try {
      setIsSubmitting(true);
      await addSantri({
        namaLengkap: namaLengkap.trim(),
        namaPanggilan: namaPanggilan.trim() || namaLengkap.trim().split(' ')[0],
        jenisKelamin,
        namaWali: namaWali.trim(),
        noHp: noHp.trim(),
        alamat: alamat.trim(),
      });

      // Reset form
      setNamaLengkap('');
      setNamaPanggilan('');
      setJenisKelamin('Laki-laki (Ikhwan)');
      setNamaWali('');
      setNoHp('');
      setAlamat('');

      onSuccess('Alhamdulillah, Data Santri Berhasil Disimpan!');
      setActiveTab('view-daftar-santri');
    } catch (err) {
      console.error('Failed to add santri:', err);
      alert('Gagal menyimpan data santri. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn">
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="mb-6">
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#2AB7CA] flex items-center gap-2">
            👤 Input Data Santri Baru
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Pendaftaran santri baru TPQ BaitusySyukur. Data tersimpan otomatis secara real-time.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nama Lengkap */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Nama Lengkap Santri <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Masukkan nama lengkap anak"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium"
            />
          </div>

          {/* Grid Panggilan & Jenis Kelamin */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                Nama Panggilan
              </label>
              <input
                type="text"
                placeholder="Nama panggilan"
                value={namaPanggilan}
                onChange={(e) => setNamaPanggilan(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                Jenis Kelamin <span className="text-red-500">*</span>
              </label>
              <select
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as Gender)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium bg-white"
              >
                <option value="Laki-laki (Ikhwan)">Laki-laki (Ikhwan)</option>
                <option value="Perempuan (Akhwat)">Perempuan (Akhwat)</option>
              </select>
            </div>
          </div>

          {/* Nama Wali */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Nama Wali Santri (Ayah/Ibu) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Nama wali yang dapat dihubungi"
              value={namaWali}
              onChange={(e) => setNamaWali(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium"
            />
          </div>

          {/* No HP / WhatsApp */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              No. HP / WhatsApp Wali <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              placeholder="Contoh: 081234567890"
              value={noHp}
              onChange={(e) => setNoHp(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium"
            />
          </div>

          {/* Alamat */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Alamat Lengkap
            </label>
            <textarea
              rows={3}
              placeholder="Alamat domisili saat ini"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none transition-colors text-gray-800 font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#FED766] hover:bg-[#f4c438] text-[#333333] font-extrabold text-base rounded-xl transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Data Santri'}
          </button>
        </form>
      </div>
    </div>
  );
};
