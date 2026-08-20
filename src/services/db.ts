import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Santri, SPPPayment, CashflowExpense, DEFAULT_SPP_NOMINAL } from '../types';

const SANTRI_COL = 'santri';
const SPP_COL = 'spp_payments';
const EXPENSE_COL = 'cashflow_expenses';

// Helper to seed initial data if Firestore is empty
export async function seedInitialDataIfEmpty() {
  try {
    const santriSnap = await getDocs(collection(db, SANTRI_COL));
    if (santriSnap.empty) {
      console.log('Seeding initial TPQ BaitusySyukur data...');

      // Seed 3 initial santri
      const s1 = await addDoc(collection(db, SANTRI_COL), {
        namaLengkap: 'Ahmad Hafizh',
        namaPanggilan: 'Hafizh',
        jenisKelamin: 'Laki-laki (Ikhwan)',
        namaWali: 'Bapak Fulan',
        noHp: '081234567890',
        alamat: 'Jl. Melati No. 10',
        createdAt: new Date().toISOString(),
      });

      const s2 = await addDoc(collection(db, SANTRI_COL), {
        namaLengkap: 'Aisyah Khumaira',
        namaPanggilan: 'Aisyah',
        jenisKelamin: 'Perempuan (Akhwat)',
        namaWali: 'Bapak Abdullah',
        noHp: '089876543210',
        alamat: 'Jl. Kenanga No. 5',
        createdAt: new Date().toISOString(),
      });

      const s3 = await addDoc(collection(db, SANTRI_COL), {
        namaLengkap: 'Umar Faruq',
        namaPanggilan: 'Umar',
        jenisKelamin: 'Laki-laki (Ikhwan)',
        namaWali: 'Bapak Abdurrahman',
        noHp: '081223344556',
        alamat: 'Griya Mawar Indah B/4',
        createdAt: new Date().toISOString(),
      });

      // Seed SPP Payments for Ahmad Hafizh (Juli & Agustus Lunas)
      await addDoc(collection(db, SPP_COL), {
        santriId: s1.id,
        santriNama: 'Ahmad Hafizh',
        bulan: 'Juli',
        tahun: 2026,
        nominal: DEFAULT_SPP_NOMINAL,
        tanggalBayar: '2026-07-10',
        refNo: 'TRX-' + Math.floor(10000 + Math.random() * 90000),
        catatan: 'Pembayaran SPP Bulan Juli',
        createdAt: new Date().toISOString(),
      });

      await addDoc(collection(db, SPP_COL), {
        santriId: s1.id,
        santriNama: 'Ahmad Hafizh',
        bulan: 'Agustus',
        tahun: 2026,
        nominal: DEFAULT_SPP_NOMINAL,
        tanggalBayar: '2026-08-05',
        refNo: 'TRX-' + Math.floor(10000 + Math.random() * 90000),
        catatan: 'Pembayaran SPP Bulan Agustus',
        createdAt: new Date().toISOString(),
      });

      // Seed SPP Payments for Aisyah Khumaira (Juli & Agustus Lunas)
      await addDoc(collection(db, SPP_COL), {
        santriId: s2.id,
        santriNama: 'Aisyah Khumaira',
        bulan: 'Juli',
        tahun: 2026,
        nominal: DEFAULT_SPP_NOMINAL,
        tanggalBayar: '2026-07-08',
        refNo: 'TRX-' + Math.floor(10000 + Math.random() * 90000),
        catatan: 'Pembayaran SPP Bulan Juli',
        createdAt: new Date().toISOString(),
      });

      await addDoc(collection(db, SPP_COL), {
        santriId: s2.id,
        santriNama: 'Aisyah Khumaira',
        bulan: 'Agustus',
        tahun: 2026,
        nominal: DEFAULT_SPP_NOMINAL,
        tanggalBayar: '2026-08-08',
        refNo: 'TRX-' + Math.floor(10000 + Math.random() * 90000),
        catatan: 'Pembayaran SPP Bulan Agustus',
        createdAt: new Date().toISOString(),
      });

      // Seed SPP Payments for Umar Faruq (Juli Lunas)
      await addDoc(collection(db, SPP_COL), {
        santriId: s3.id,
        santriNama: 'Umar Faruq',
        bulan: 'Juli',
        tahun: 2026,
        nominal: DEFAULT_SPP_NOMINAL,
        tanggalBayar: '2026-07-12',
        refNo: 'TRX-' + Math.floor(10000 + Math.random() * 90000),
        catatan: 'Pembayaran SPP Bulan Juli',
        createdAt: new Date().toISOString(),
      });

      // Seed Expenses
      await addDoc(collection(db, EXPENSE_COL), {
        tanggal: '2026-08-05',
        keterangan: 'Pembelian ATK & Spidol Papan Tulis',
        nominal: 120000,
        kategori: 'ATK & Sarpras',
        createdAt: new Date().toISOString(),
      });

      await addDoc(collection(db, EXPENSE_COL), {
        tanggal: '2026-08-01',
        keterangan: 'Bisyaroh / Insentif Asatidzah (Juli)',
        nominal: 1080000,
        kategori: 'Bisyaroh Asatidzah',
        createdAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error('Error seeding data:', err);
  }
}

// Subscribe to Santri List
export function subscribeSantri(callback: (santriList: Santri[]) => void) {
  const q = query(collection(db, SANTRI_COL));
  return onSnapshot(q, (snapshot) => {
    const list: Santri[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() } as Santri);
    });
    // Sort alphabetically by namaLengkap
    list.sort((a, b) => a.namaLengkap.localeCompare(b.namaLengkap));
    callback(list);
  }, (error) => {
    console.error('Error subscribing to santri:', error);
  });
}

// Subscribe to SPP Payments List
export function subscribeSPPPayments(callback: (payments: SPPPayment[]) => void) {
  const q = query(collection(db, SPP_COL));
  return onSnapshot(q, (snapshot) => {
    const list: SPPPayment[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() } as SPPPayment);
    });
    callback(list);
  }, (error) => {
    console.error('Error subscribing to SPP payments:', error);
  });
}

// Subscribe to Cashflow Expenses List
export function subscribeCashflowExpenses(callback: (expenses: CashflowExpense[]) => void) {
  const q = query(collection(db, EXPENSE_COL));
  return onSnapshot(q, (snapshot) => {
    const list: CashflowExpense[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() } as CashflowExpense);
    });
    // Sort descending by date
    list.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());
    callback(list);
  }, (error) => {
    console.error('Error subscribing to cashflow expenses:', error);
  });
}

// Add New Santri
export async function addSantri(santriData: Omit<Santri, 'id'>) {
  const docRef = await addDoc(collection(db, SANTRI_COL), {
    ...santriData,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

// Update Santri
export async function updateSantri(id: string, santriData: Partial<Santri>) {
  const docRef = doc(db, SANTRI_COL, id);
  await updateDoc(docRef, {
    ...santriData,
    updatedAt: new Date().toISOString(),
  });
}

// Delete Santri
export async function deleteSantri(id: string) {
  // Delete santri doc
  const docRef = doc(db, SANTRI_COL, id);
  await deleteDoc(docRef);

  // Also clean up associated SPP payment records if any exist
  try {
    const q = query(collection(db, SPP_COL), where('santriId', '==', id));
    const sppSnap = await getDocs(q);
    const deletePromises = sppSnap.docs.map((sppDoc) => deleteDoc(doc(db, SPP_COL, sppDoc.id)));
    await Promise.all(deletePromises);
  } catch (err) {
    console.error('Error deleting associated SPP records:', err);
  }
}

// Add SPP Payment
export async function addSPPPayment(paymentData: Omit<SPPPayment, 'id' | 'refNo'>) {
  const refNo = 'TRX-' + Math.floor(10000 + Math.random() * 90000);
  const docRef = await addDoc(collection(db, SPP_COL), {
    ...paymentData,
    refNo,
    createdAt: new Date().toISOString(),
  });
  return { id: docRef.id, refNo };
}

// Delete SPP Payment
export async function deleteSPPPayment(id: string) {
  const docRef = doc(db, SPP_COL, id);
  await deleteDoc(docRef);
}

// Add Cashflow Expense
export async function addCashflowExpense(expenseData: Omit<CashflowExpense, 'id'>) {
  const docRef = await addDoc(collection(db, EXPENSE_COL), {
    ...expenseData,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

// Delete Cashflow Expense
export async function deleteCashflowExpense(id: string) {
  const docRef = doc(db, EXPENSE_COL, id);
  await deleteDoc(docRef);
}
