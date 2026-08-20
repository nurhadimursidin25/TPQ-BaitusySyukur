import React, { useState } from 'react';
import { SPPPayment, CashflowExpense } from '../types';
import { addCashflowExpense, deleteCashflowExpense } from '../services/db';
import { ArrowDownRight, ArrowUpRight, Wallet, Trash2, PlusCircle, Search } from 'lucide-react';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface CashflowViewProps {
  payments: SPPPayment[];
  expenses: CashflowExpense[];
  onSuccess: (msg: string) => void;
}

export const CashflowView: React.FC<CashflowViewProps> = ({
  payments,
  expenses,
  onSuccess,
}) => {
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [keterangan, setKeterangan] = useState('');
  const [nominal, setNominal] = useState('');
  const [kategori, setKategori] = useState('ATK & Sarpras');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formError, setFormError] = useState('');

  const [expenseToDelete, setExpenseToDelete] = useState<{ id: string; ket: string } | null>(null);
  const [isDeletingExpense, setIsDeletingExpense] = useState(false);

  // Calculate totals
  const totalPemasukan = payments.reduce((sum, p) => sum + p.nominal, 0);
  const totalPengeluaran = expenses.reduce((sum, e) => sum + e.nominal, 0);
  const saldoKas = totalPemasukan - totalPengeluaran;

  // Combine income and expenses into unified timeline
  const allTransactions = [
    ...payments.map((p) => ({
      id: p.id,
      type: 'income' as const,
      tanggal: p.tanggalBayar,
      keterangan: `SPP ${p.santriNama} (${p.bulan} ${p.tahun})`,
      nominal: p.nominal,
      badge: 'Masuk',
      refNo: p.refNo,
    })),
    ...expenses.map((e) => ({
      id: e.id,
      type: 'expense' as const,
      tanggal: e.tanggal,
      keterangan: e.keterangan,
      nominal: e.nominal,
      badge: e.kategori || 'Keluar',
      refNo: '',
    })),
  ].sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  const filteredTransactions = allTransactions.filter((t) =>
    t.keterangan.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tanggal.includes(searchTerm)
  );

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!keterangan.trim() || !nominal || Number(nominal) <= 0) {
      setFormError('Mohon isi keterangan dan nominal pengeluaran secara benar!');
      return;
    }

    try {
      setIsSubmitting(true);
      await addCashflowExpense({
        tanggal,
        keterangan: keterangan.trim(),
        nominal: Number(nominal),
        kategori,
      });

      setKeterangan('');
      setNominal('');
      onSuccess('Alhamdulillah, Data Pengeluaran Kas berhasil dicatat!');
    } catch (err) {
      console.error('Error adding expense:', err);
      setFormError('Gagal mencatat pengeluaran kas. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteExpense = async () => {
    if (!expenseToDelete) return;

    try {
      setIsDeletingExpense(true);
      await deleteCashflowExpense(expenseToDelete.id);
      onSuccess('Catatan pengeluaran berhasil dihapus.');
      setExpenseToDelete(null);
    } catch (err) {
      console.error('Error deleting expense:', err);
      onSuccess('Gagal menghapus catatan pengeluaran.');
    } finally {
      setIsDeletingExpense(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="text-xl sm:text-2xl font-extrabold text-[#2AB7CA] mb-2 flex items-center gap-2">
          📊 Cashflow Keuangan SPP
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 mb-6">
          Laporan arus kas masuk (pembayaran SPP) dan pengeluaran operasional TPQ BaitusySyukur.
        </p>

        {/* 3 Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {/* Total Pemasukan */}
          <div className="p-6 rounded-2xl bg-[#D9F7E8] text-[#1E995B] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-xl font-bold shadow-xs shrink-0">
              📥
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#1E995B]/80">
                Total Pemasukan (SPP)
              </div>
              <div className="text-xl sm:text-2xl font-black mt-0.5">
                Rp {totalPemasukan.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          {/* Total Pengeluaran */}
          <div className="p-6 rounded-2xl bg-[#FFE3E3] text-[#D63939] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-xl font-bold shadow-xs shrink-0">
              📤
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#D63939]/80">
                Total Pengeluaran Kas
              </div>
              <div className="text-xl sm:text-2xl font-black mt-0.5">
                Rp {totalPengeluaran.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          {/* Saldo Kas */}
          <div className="p-6 rounded-2xl bg-[#E3F2FD] text-[#1976D2] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-xl font-bold shadow-xs shrink-0">
              💰
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#1976D2]/80">
                Saldo Kas Saat Ini
              </div>
              <div className="text-xl sm:text-2xl font-black mt-0.5">
                Rp {saldoKas.toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid: Transactions & Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Transaction Stream */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h4 className="text-base sm:text-lg font-bold text-[#2AB7CA]">
                Riwayat Transaksi Terkini
              </h4>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari transaksi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium focus:outline-none focus:border-[#2AB7CA]"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F4F7F6] text-gray-600 font-extrabold uppercase text-[11px]">
                  <tr>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3">Jenis</th>
                    <th className="p-3 text-right">Nominal</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-gray-400 italic">
                        Belum ada data transaksi kas.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((t, idx) => (
                      <tr key={t.id || idx} className="hover:bg-gray-50">
                        <td className="p-3 text-gray-500 whitespace-nowrap">{t.tanggal}</td>
                        <td className="p-3 font-bold text-gray-800">{t.keterangan}</td>
                        <td className="p-3">
                          {t.type === 'income' ? (
                            <span className="bg-[#D9F7E8] text-[#1E995B] font-extrabold px-2.5 py-0.5 rounded-full text-[11px] inline-block">
                              Masuk
                            </span>
                          ) : (
                            <span className="bg-[#FFE3E3] text-[#D63939] font-extrabold px-2.5 py-0.5 rounded-full text-[11px] inline-block">
                              {t.badge}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right font-extrabold whitespace-nowrap">
                          {t.type === 'income' ? (
                            <span className="text-[#1E995B]">+ Rp {t.nominal.toLocaleString('id-ID')}</span>
                          ) : (
                            <span className="text-[#D63939]">- Rp {t.nominal.toLocaleString('id-ID')}</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {t.type === 'expense' && t.id && (
                            <button
                              onClick={() => setExpenseToDelete({ id: t.id!, ket: t.keterangan })}
                              className="text-red-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 cursor-pointer"
                              title="Hapus pengeluaran ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* New Expense Form */}
          <div className="lg:col-span-5 bg-[#F8FAFC] p-6 rounded-2xl border-2 border-dashed border-slate-300">
            <h4 className="text-base font-extrabold text-[#D63939] mb-4 flex items-center gap-2">
              <span>📤</span> Catat Pengeluaran Baru
            </h4>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Tanggal</label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:border-[#D63939] focus:outline-none text-sm bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Kategori Pengeluaran
                </label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:border-[#D63939] focus:outline-none text-sm bg-white font-medium"
                >
                  <option value="ATK & Sarpras">ATK & Sarpras</option>
                  <option value="Bisyaroh Asatidzah">Bisyaroh Asatidzah</option>
                  <option value="Operasional TPQ">Operasional TPQ</option>
                  <option value="Kegiatan Santri">Kegiatan Santri</option>
                  <option value="Lain-lain">Lain-lain</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Keterangan / Keperluan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pembelian Iqro & Al-Quran"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:border-[#D63939] focus:outline-none text-sm bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Nominal Pengeluaran (Rp)
                </label>
                <input
                  type="number"
                  placeholder="Contoh: 150000"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:border-[#D63939] focus:outline-none text-sm bg-white font-bold text-gray-900"
                />
              </div>

              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#D63939] hover:bg-[#c02b2b] text-white font-extrabold text-sm rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Menyimpan...' : 'Catat Pengeluaran Kas'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Confirm Delete Expense Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(expenseToDelete)}
        title="Hapus Catatan Pengeluaran"
        message={
          expenseToDelete
            ? `Apakah Anda yakin ingin menghapus catatan pengeluaran "${expenseToDelete.ket}"?`
            : ''
        }
        confirmLabel="Ya, Hapus"
        isDeleting={isDeletingExpense}
        onConfirm={confirmDeleteExpense}
        onClose={() => setExpenseToDelete(null)}
      />
    </div>
  );
};
