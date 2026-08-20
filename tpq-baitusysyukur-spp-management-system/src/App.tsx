import React, { useState, useEffect } from 'react';
import {
  Santri,
  SPPPayment,
  CashflowExpense,
  ViewTab,
} from './types';
import {
  seedInitialDataIfEmpty,
  subscribeSantri,
  subscribeSPPPayments,
  subscribeCashflowExpenses,
} from './services/db';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { DashboardView } from './components/DashboardView';
import { SantriFormView } from './components/SantriFormView';
import { DaftarSantriView } from './components/DaftarSantriView';
import { CatatSPPView } from './components/CatatSPPView';
import { PantauSPPView } from './components/PantauSPPView';
import { CashflowView } from './components/CashflowView';
import { EditSantriModal } from './components/EditSantriModal';
import { ReceiptModal } from './components/ReceiptModal';
import { AnnualReportModal } from './components/AnnualReportModal';
import { KartuSPPModal } from './components/KartuSPPModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('view-dashboard');
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [payments, setPayments] = useState<SPPPayment[]>([]);
  const [expenses, setExpenses] = useState<CashflowExpense[]>([]);

  // Selection states
  const [selectedSantriNama, setSelectedSantriNama] = useState<string>('');
  const [editingSantri, setEditingSantri] = useState<Santri | null>(null);

  // Modal states
  const [receiptPayment, setReceiptPayment] = useState<SPPPayment | null>(null);
  const [receiptSantriNama, setReceiptSantriNama] = useState<string>('');
  const [annualReportSantri, setAnnualReportSantri] = useState<Santri | null>(null);
  const [kartuSPPSantri, setKartuSPPSantri] = useState<Santri | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');

  // Mobile sidebar state
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  // Helper to fire toasts
  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
  };

  // Real-time synchronization
  useEffect(() => {
    // Seed initial data if database is empty
    seedInitialDataIfEmpty();

    // Subscribe to Firestore collections
    const unsubSantri = subscribeSantri((data) => {
      setSantriList(data);
      if (data.length > 0 && !selectedSantriNama) {
        setSelectedSantriNama(data[0].namaLengkap);
      }
    });

    const unsubSPP = subscribeSPPPayments((data) => {
      setPayments(data);
    });

    const unsubExpenses = subscribeCashflowExpenses((data) => {
      setExpenses(data);
    });

    return () => {
      unsubSantri();
      unsubSPP();
      unsubExpenses();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-[#333333] flex font-['Nunito',sans-serif] selection:bg-[#2AB7CA] selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpenMobile={isOpenMobile}
        setIsOpenMobile={setIsOpenMobile}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 md:p-10 overflow-x-hidden min-h-screen">
        <Header
          onToggleMobileMenu={() => setIsOpenMobile((prev) => !prev)}
          totalSantriCount={santriList.length}
        />

        {/* Tab Views */}
        {activeTab === 'view-dashboard' && (
          <DashboardView
            santriList={santriList}
            payments={payments}
            setActiveTab={setActiveTab}
            onSelectSantriForPantau={(nama) => setSelectedSantriNama(nama)}
          />
        )}

        {activeTab === 'view-santri' && (
          <SantriFormView
            onSuccess={(msg) => showToast(msg, 'success')}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'view-[#daftar-santri]' || activeTab === 'view-daftar-santri' ? (
          <DaftarSantriView
            santriList={santriList}
            onSelectForPantau={(nama) => {
              setSelectedSantriNama(nama);
              setActiveTab('view-pantau');
            }}
            onEditSantri={(s) => setEditingSantri(s)}
            onOpenKartuSPP={(s) => setKartuSPPSantri(s)}
            onSuccess={(msg) => showToast(msg, 'success')}
            setActiveTab={setActiveTab}
          />
        ) : null}

        {activeTab === 'view-catat' && (
          <CatatSPPView
            santriList={santriList}
            onSuccess={(msg) => showToast(msg, 'success')}
            setActiveTab={setActiveTab}
            onSelectSantriForPantau={(nama) => setSelectedSantriNama(nama)}
          />
        )}

        {activeTab === 'view-pantau' && (
          <PantauSPPView
            santriList={santriList}
            payments={payments}
            selectedSantriNama={selectedSantriNama}
            setSelectedSantriNama={setSelectedSantriNama}
            onOpenReceipt={(p, nama) => {
              setReceiptPayment(p);
              setReceiptSantriNama(nama);
            }}
            onOpenAnnualReport={(s) => setAnnualReportSantri(s)}
            onOpenKartuSPP={(s) => setKartuSPPSantri(s)}
            onSuccess={(msg) => showToast(msg, 'info')}
          />
        )}

        {activeTab === 'view-cashflow' && (
          <CashflowView
            payments={payments}
            expenses={expenses}
            onSuccess={(msg) => showToast(msg, 'success')}
          />
        )}
      </main>

      {/* Modals */}
      {editingSantri && (
        <EditSantriModal
          santri={editingSantri}
          onClose={() => setEditingSantri(null)}
          onSuccess={(msg) => showToast(msg, 'success')}
        />
      )}

      {receiptPayment && (
        <ReceiptModal
          payment={receiptPayment}
          santriNama={receiptSantriNama}
          onClose={() => setReceiptPayment(null)}
        />
      )}

      {annualReportSantri && (
        <AnnualReportModal
          santri={annualReportSantri}
          payments={payments}
          onClose={() => setAnnualReportSantri(null)}
        />
      )}

      {kartuSPPSantri && (
        <KartuSPPModal
          santri={kartuSPPSantri}
          payments={payments}
          onClose={() => setKartuSPPSantri(null)}
        />
      )}

      {/* Toast Notification */}
      <Toast
        message={toastMessage}
        type={toastType}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
