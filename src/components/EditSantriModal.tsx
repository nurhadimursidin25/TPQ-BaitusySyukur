import React, { useState, useEffect } from 'react';
import { updateSantri } from '../services/db';
import { Santri, Gender } from '../types';
import { X } from 'lucide-react';

interface EditSantriModalProps {
  santri: Santri | null;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const EditSantriModal: React.FC<EditSantriModalProps> = ({
  santri,
  onClose,
  onSuccess,
}) => {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [namaPanggilan, setNamaPanggilan] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<Gender>('Laki-laki (Ikhwan)');
  const [namaWali, setNamaWali] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (santri) {
      setNamaLengkap(santri.namaLengkap || '');
      setNamaPanggilan(santri.namaPanggilan || '');
      setJenisKelamin(santri.jenisKelamin || 'Laki-laki (Ikhwan)');
      setNamaWali(santri.namaWali || '');
      setNoHp(santri.noHp || '');
      setAlamat(santri.alamat || '');
    }
  }, [santri]);

  if (!santri) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!santri.id) return;

    try {
      setIsSaving(true);
      await updateSantri(santri.id, {
        namaLengkap: namaLengkap.trim(),
        namaPanggilan: namaPanggilan.trim(),
        jenisKelamin,
        namaWali: namaWali.trim(),
        noHp: noHp.trim(),
        alamat: alamat.trim(),
      });
      onSuccess('Alhamdulillah, Data Santri Berhasil Diperbarui!');
      onClose();
    } catch (err) {
      console.error('Error updating santri:', err);
      alert('Gagal mengupdate data santri.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#F4F7F6] w-full max-w-lg rounded-3xl p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200/60 cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        <h3 className="text-xl font-extrabold text-[#2AB7CA] mb-4">
          ✏️ Edit Data Santri
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              Nama Lengkap Santri
            </label>
            <input
              type="text"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              required
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none bg-white font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-1">
                Nama Panggilan
              </label>
              <input
                type="text"
                value={namaPanggilan}
                onChange={(e) => setNamaPanggilan(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none bg-white font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-1">
                Jenis Kelamin
              </label>
              <select
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as Gender)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none bg-white font-medium"
              >
                <option value="Laki-laki (Ikhwan)">Laki-laki (Ikhwan)</option>
                <option value="Perempuan (Akhwat)">Perempuan (Akhwat)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              Nama Wali Santri
            </label>
            <input
              type="text"
              value={namaWali}
              onChange={(e) => setNamaWali(e.target.value)}
              required
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none bg-white font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              No. HP / WhatsApp
            </label>
            <input
              type="tel"
              value={noHp}
              onChange={(e) => setNoHp(e.target.value)}
              required
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none bg-white font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              Alamat Lengkap
            </label>
            <textarea
              rows={2}
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none bg-white font-medium"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-3 bg-[#2AB7CA] hover:bg-[#239AA9] text-white font-extrabold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
