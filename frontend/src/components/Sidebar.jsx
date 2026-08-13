import React, { useState } from 'react';
import { Mail, Shield, FileSpreadsheet, Paperclip, Building2, Send, HelpCircle, Menu, X } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onOpenCsvGuide }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: '1. SMTP Setup', icon: <Shield className="w-4 h-4 text-emerald-700" /> },
    { id: 'csv', label: '2. CSV Importer', icon: <FileSpreadsheet className="w-4 h-4 text-emerald-700" /> },
    { id: 'attachments', label: '3. Attachments', icon: <Paperclip className="w-4 h-4 text-emerald-700" /> },
    { id: 'companies', label: '4. Target Directory', icon: <Building2 className="w-4 h-4 text-emerald-700" /> },
    { id: 'composer', label: '5. Email Composer', icon: <Send className="w-4 h-4 text-emerald-700" /> },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Top Navigation Header (< 768px) */}
      <div className="md:hidden sticky top-0 z-40 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-sm w-full shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/sendloom.png"
            alt="SendLoom"
            className="h-10 sm:h-12 w-auto max-w-[180px] object-contain drop-shadow-2xs"
          />
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs"
        />
      )}

      {/* Sidebar Component (Desktop Sticky & Mobile Slide Drawer) */}
      <aside
        className={`bg-white border-r border-slate-200/80 flex flex-col justify-between p-5 h-screen sticky top-0 shrink-0 z-50 transition-all duration-300 ${
          mobileMenuOpen
            ? 'fixed inset-y-0 left-0 w-64 shadow-2xl flex'
            : 'hidden md:flex w-64'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between mb-8 px-2">
            <div>
              <img
                src="/sendloom.png"
                alt="SendLoom"
                className="h-12 sm:h-14 w-auto max-w-[210px] object-contain mb-1.5 drop-shadow-2xs"
              />
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Workflow Steps Navigation */}
          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-3 mb-2">
                Workflow Steps
              </p>
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/20'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span className={isActive ? 'text-white' : ''}>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-3 mb-2">
                Resources & Tools
              </p>
              <nav className="space-y-1">
                <button
                  onClick={() => {
                    onOpenCsvGuide();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 hover:text-emerald-800 hover:bg-emerald-50 transition-all cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-700" />
                  <span>CSV Sourcing Guide</span>
                </button>
              </nav>
            </div>
          </div>
        </div>

        {/* CSV Guide Promo Card */}
        <div className="donezo-green-card p-5 relative overflow-hidden text-white mt-4">
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle className="w-5 h-5 text-emerald-200" />
            <span className="text-xs font-bold tracking-wide uppercase text-emerald-200">Help Guide</span>
          </div>
          <h4 className="text-sm font-bold leading-snug mb-1">
            Need Target CSVs?
          </h4>
          <p className="text-[11px] text-emerald-100/90 leading-relaxed mb-4">
            Learn how to find and export company email lists for free.
          </p>
          <button
            onClick={() => {
              onOpenCsvGuide();
              setMobileMenuOpen(false);
            }}
            className="w-full py-2 bg-white text-emerald-900 hover:bg-emerald-50 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            View CSV Guide
          </button>
        </div>
      </aside>
    </>
  );
}
