import React, { useEffect, useState, useRef } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SmtpConfig from "./components/SmtpConfig";
import CsvUploader from "./components/CsvUploader";
import CompanyTable from "./components/CompanyTable";
import AttachmentManager from "./components/AttachmentManager";
import EmailComposer from "./components/EmailComposer";
import CsvGuideModal from "./components/CsvGuideModal";
import BootupScreen from "./components/BootupScreen";
import { getCompanies, getAttachments, checkBackendHealth, API_BASE_URL } from "./api/client";

function App() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedAttachments, setSelectedAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const timerIntervalRef = useRef(null);
  const pollingTimeoutRef = useRef(null);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCsvGuideOpen, setIsCsvGuideOpen] = useState(false);

  const [smtpConfig, setSmtpConfig] = useState({
    senderName: '',
    smtpEmail: '',
    smtpPassword: '',
  });

  const [dispatchStats, setDispatchStats] = useState({ sent: 0, failed: 0, invalid: 0 });

  const stopTimers = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (pollingTimeoutRef.current) {
      clearTimeout(pollingTimeoutRef.current);
      pollingTimeoutRef.current = null;
    }
  };

  const fetchAppData = async () => {
    try {
      const data = await getCompanies();
      setCompanies(data || []);
      setSelectedCompanies(data || []);

      const files = await getAttachments();
      setSelectedAttachments(files?.length ? files.map((f) => f.name) : []);
    } catch (err) {
      console.error("Init data fetch error:", err);
    } finally {
      setLoading(false);
      setIsWakingUp(false);
    }
  };

  const pollBackend = async () => {
    setIsRetrying(true);
    const res = await checkBackendHealth(3000);
    setIsRetrying(false);

    if (res.ok) {
      stopTimers();
      await fetchAppData();
    } else {
      pollingTimeoutRef.current = setTimeout(() => {
        pollBackend();
      }, 3000);
    }
  };

  const startBootupSequence = () => {
    stopTimers();
    setIsWakingUp(true);
    setElapsedTime(0);

    const startTime = Date.now();
    timerIntervalRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    pollBackend();
  };

  const initApp = async () => {
    stopTimers();
    setLoading(true);

    // Initial fast check (3s timeout). If online, NO bootup timer is ever shown!
    const initialRes = await checkBackendHealth(3000);
    if (initialRes.ok) {
      setIsWakingUp(false);
      await fetchAppData();
    } else {
      // Backend is actually sleeping on Render! Start bootup screen.
      startBootupSequence();
    }
  };

  const handleManualPing = async () => {
    if (isRetrying) return;
    setIsRetrying(true);
    const res = await checkBackendHealth(4000);
    setIsRetrying(false);

    if (res.ok) {
      stopTimers();
      await fetchAppData();
    }
  };

  useEffect(() => {
    initApp();
    return () => stopTimers();
  }, []);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const targetMap = {
      dashboard: 'smtp-section',
      csv: 'csv-section',
      attachments: 'attachments-section',
      companies: 'companies-section',
      composer: 'composer-section',
    };
    const targetId = targetMap[tabId];
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleAttachmentsUpdated = (filesList) => {
    if (filesList?.length) {
      const names = filesList.map((f) => f.name);
      setSelectedAttachments((prev) => Array.from(new Set([...prev, ...names])));
    } else {
      setSelectedAttachments([]);
    }
  };

  const handleCsvUploaded = (newCos) => {
    setCompanies(newCos || []);
    setSelectedCompanies(newCos || []);
  };

  const toggleCompany = (co) => {
    const exists = selectedCompanies.some((c) => c.Email === co.Email);
    setSelectedCompanies(
      exists ? selectedCompanies.filter((c) => c.Email !== co.Email) : [...selectedCompanies, co]
    );
  };

  const toggleAll = (list) => {
    const items = list || companies;
    const allSel = items.every((c) => selectedCompanies.some((s) => s.Email === c.Email));
    if (allSel) {
      setSelectedCompanies(selectedCompanies.filter((s) => !items.some((c) => c.Email === s.Email)));
    } else {
      const merged = [...selectedCompanies];
      items.forEach((c) => {
        if (!merged.some((s) => s.Email === c.Email)) merged.push(c);
      });
      setSelectedCompanies(merged);
    }
  };

  const addCompany = (co) => {
    setCompanies((p) => [co, ...p]);
    setSelectedCompanies((p) => [co, ...p]);
  };

  const deleteCompany = (email) => {
    setCompanies((p) => p.filter((c) => c.Email !== email));
    setSelectedCompanies((p) => p.filter((c) => c.Email !== email));
  };

  const toggleAttachment = (name) => {
    setSelectedAttachments((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  };

  const handleDispatchComplete = (stats) => {
    setDispatchStats((prev) => ({
      sent: prev.sent + (stats.sent || 0),
      failed: prev.failed + (stats.failed || 0),
      invalid: prev.invalid + (stats.invalid || 0),
    }));
  };

  if (isWakingUp) {
    return (
      <BootupScreen
        backendUrl={API_BASE_URL}
        elapsedTime={elapsedTime}
        isRetrying={isRetrying}
        onRetry={handleManualPing}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] text-slate-800">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-600">Connecting to SendLoom API...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex flex-col md:flex-row">
      {/* Functional Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenCsvGuide={() => setIsCsvGuideOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl">
        {/* Working Dashboard Header */}
        <Header
          totalCompanies={companies.length}
          selectedCount={selectedCompanies.length}
          attachmentsCount={selectedAttachments.length}
          stats={dispatchStats}
          smtpEmail={smtpConfig.smtpEmail}
          senderName={smtpConfig.senderName}
          onOpenCsvGuide={() => setIsCsvGuideOpen(true)}
          onAddCompanyClick={() => handleTabChange('companies')}
          onImportClick={() => handleTabChange('csv')}
        />

        {/* Section 1: SMTP Config */}
        <div id="smtp-section">
          <SmtpConfig smtpConfig={smtpConfig} onSmtpChange={setSmtpConfig} />
        </div>

        {/* Section 2: CSV Importer */}
        <div id="csv-section">
          <CsvUploader
            onCsvUploaded={handleCsvUploaded}
            hasCompanies={companies.length > 0}
            onOpenCsvGuide={() => setIsCsvGuideOpen(true)}
          />
        </div>

        {/* Section 3: Attachments Manager */}
        <div id="attachments-section">
          <AttachmentManager
            selectedAttachments={selectedAttachments}
            onToggleAttachment={toggleAttachment}
            onAttachmentsUpdated={handleAttachmentsUpdated}
          />
        </div>

        {/* Section 4: Target Company Directory */}
        <div id="companies-section">
          <CompanyTable
            companies={companies}
            selectedCompanies={selectedCompanies}
            onToggleCompany={toggleCompany}
            onToggleAll={toggleAll}
            onAddCompany={addCompany}
            onDeleteCompany={deleteCompany}
            onRefresh={initApp}
          />
        </div>

        {/* Section 5: Email Composer & Realtime Dispatch */}
        <div id="composer-section">
          <EmailComposer
            selectedCompanies={selectedCompanies}
            selectedAttachments={selectedAttachments}
            sampleCompany={selectedCompanies[0] || companies[0]}
            smtpConfig={smtpConfig}
            onDispatchComplete={handleDispatchComplete}
          />
        </div>
      </div>

      {/* CSV Guidance Modal */}
      <CsvGuideModal
        isOpen={isCsvGuideOpen}
        onClose={() => setIsCsvGuideOpen(false)}
      />
    </div>
  );
}

export default App;
