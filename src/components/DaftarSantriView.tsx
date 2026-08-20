import React, { useState } from 'react';
import { Santri, ViewTab } from '../types';
import { deleteSantri } from '../services/db';
import { Search, CreditCard, Edit3, Trash2, UserPlus, Phone, FileText } from 'lucide-react';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface DaftarSantriViewProps {
  santriList: Santri[];
  onSelectForPantau: (nama: string) => void;
  onEditSantri: (santri: Santri) => void;
  onOpenKartuSPP?: (santri: Santri) => void;
  onSuccess: (msg: string) => void;
  setActiveTab: (tab: ViewTab) => void;
}

export const DaftarSantriView: React.FC<DaftarSantriViewProps> = ({
  santriList,
  onSelectForPantau,
  onEditSantri,
  onOpenKartuSPP,
  onSuccess,
  setActiveTab,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [santriToDelete, setSantriToDelete] = useState<Santri | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredSantri = santriList.filter((s) => {
    const term = searchTerm.toLowerCase();
    return (
      s.namaLengkap.toLowerCase().includes(term) ||
      s.namaPanggilan.toLowerCase().includes(term) ||
      s.namaWali.toLowerCase().includes(term) ||
      s.noHp.includes(term) ||
      s.alamat.toLowerCase().includes(term)
    );
  });

  const confirmDeleteSantri = async () => {
    if (!santriToDelete || !santriToDelete.id) return;

    try {
      setIsDeleting(true);
      await deleteSantri(santriToDelete.id);
      onSuccess(`Data santri "${santriToDelete.namaLengkap}" berhasil dihapus.`);
      setSantriToDelete(null);
    } catch (err) {
      console.error('Error deleting santri:', err);
      onSuccess('Gagal menghapus data santri. Silakan coba lagi.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#2AB7CA] flex items-center gap-2">
              📋 Daftar Data Santri
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Basis data lengkap seluruh santri TPQ BaitusySyukur ({santriList.length} santri terdaftar).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama santri..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-[#2AB7CA] focus:outline-none text-sm font-medium bg-white"
              />
            </div>

            <button
              onClick={() => setActiveTab('view-santri')}
              className="px-4 py-2.5 bg-[#FED766] hover:bg-[#f4c438] text-[#333333] font-bold text-sm rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Santri</span>
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="bg-[#F4F7F6] text-gray-600 font-extrabold text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 border-b border-gray-200">No</th>
                <th className="p-4 border-b border-gray-200">Nama Lengkap</th>
                <th className="p-4 border-b border-gray-200">Panggilan</th>
                <th className="p-4 border-b border-gray-200">L/P</th>
                <th className="p-4 border-b border-gray-200">Nama Wali</th>
                <th className="p-4 border-b border-gray-200">No. HP / WA</th>
                <th className="p-4 border-b border-gray-200">Alamat</th>
                <th className="p-4 border-b border-gray-200 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredSantri.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400 italic">
                    {searchTerm ? 'Tidak ada santri yang cocok dengan pencarian.' : 'Belum ada data santri.'}
                  </td>
                </tr>
              ) : (
                filteredSantri.map((s, index) => (
                  <tr key={s.id || index} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-4 font-bold text-gray-400">{index + 1}</td>
                    <td className="p-4 font-bold text-gray-900">{s.namaLengkap}</td>
                    <td className="p-4 text-gray-600">{s.namaPanggilan}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                          s.jenisKelamin?.includes('Laki-laki')
                            ? 'bg-blue-50 text-blue-600'
                            : 'bg-pink-50 text-pink-600'
                        }`}
                      >
                        {s.jenisKelamin?.includes('Laki-laki') ? 'Laki-laki' : 'Perempuan'}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-gray-800">{s.namaWali}</td>
                    <td className="p-4">
                      <a
                        href={`https://wa.me/${s.noHp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 font-bold hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{s.noHp}</span>
                      </a>
                    </td>
                    <td className="p-4 text-gray-500 text-xs max-w-xs truncate">{s.alamat || '-'}</td>
                    <td className="p-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        {onOpenKartuSPP && (
                          <button
                            onClick={() => onOpenKartuSPP(s)}
                            className="px-3 py-1.5 bg-[#8A2BE2] hover:bg-[#7a24c9] text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                            title="Buka & Cetak Kartu SPP Santri"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>🪪 Kartu SPP</span>
                          </button>
                        )}

                        <button
                          onClick={() => onSelectForPantau(s.namaLengkap)}
                          className="px-3 py-1.5 bg-[#42D9ED] hover:bg-[#2AB7CA] text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="Cek SPP Santri Ini"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>💳 Cek SPP</span>
                        </button>

                        <button
                          onClick={() => onEditSantri(s)}
                          className="px-3 py-1.5 bg-[#2AB7CA] hover:bg-[#239AA9] text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="Edit Santri"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>✏️ Edit</span>
                        </button>

                        <button
                          onClick={() => setSantriToDelete(s)}
                          className="px-3 py-1.5 bg-[#FF6B6B] hover:bg-[#e55a5a] text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="Hapus Santri"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>🗑️ Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Confirm Delete */}
      <ConfirmDeleteModal
        isOpen={Boolean(santriToDelete)}
        title="Hapus Data Santri"
        message={
          santriToDelete
            ? `Apakah Anda yakin ingin menghapus data santri "${santriToDelete.namaLengkap}" (${santriToDelete.namaPanggilan})? Seluruh riwayat SPP santri ini juga akan dihapus.`
            : ''
        }
        confirmLabel="Ya, Hapus Santri"
        isDeleting={isDeleting}
        onConfirm={confirmDeleteSantri}
        onClose={() => setSantriToDelete(null)}
      />
    </div>
  );
};
