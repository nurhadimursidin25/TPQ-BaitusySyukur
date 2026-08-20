export type Gender = 'Laki-laki (Ikhwan)' | 'Perempuan (Akhwat)';

export interface Santri {
  id?: string;
  namaLengkap: string;
  namaPanggilan: string;
  jenisKelamin: Gender;
  namaWali: string;
  noHp: string;
  alamat: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SPPPayment {
  id?: string;
  santriId: string;
  santriNama: string;
  bulan: string; // e.g. "Juli", "Agustus"
  tahun: number; // e.g. 2026
  nominal: number;
  tanggalBayar: string; // YYYY-MM-DD
  refNo: string;
  catatan?: string;
  createdAt?: string;
}

export interface CashflowExpense {
  id?: string;
  tanggal: string; // YYYY-MM-DD
  keterangan: string;
  nominal: number;
  kategori: string; // e.g. "Operasional", "Bisyaroh Asatidzah", "ATK & Sarpras", "Lain-lain"
  createdAt?: string;
}

export interface MonthlySPPStatus {
  bulan: string;
  tahun: number;
  nominalStandard: number;
  isLunas: boolean;
  payment?: SPPPayment;
}

export type ViewTab =
  | 'view-dashboard'
  | 'view-santri'
  | 'view-daftar-santri'
  | 'view-catat'
  | 'view-pantau'
  | 'view-cashflow';

export const ACADEMIC_MONTHS = [
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
] as const;

export const DEFAULT_SPP_NOMINAL = 50000;
export const CURRENT_ACADEMIC_YEAR = '2026/2027';
