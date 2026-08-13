import React from 'react';
import { Mail, Sparkles, Building2, CheckSquare, Paperclip, Send, HelpCircle, FileSpreadsheet, Plus } from 'lucide-react';

export default function Header({
  totalCompanies,
  selectedCount,
  attachmentsCount,
  stats,
  smtpEmail,
  senderName,
  onOpenCsvGuide,
  onAddCompanyClick,
  onImportClick
}) {
  return (
    <header className="mb-8">
      {/* Top Banner with Brand & Realtime User Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/sendloom.png"
              alt="SendLoom"
              className="h-14 sm:h-16  w-auto max-w-[280px] sm:max-w-[360px] object-contain shrink-0 drop-shadow-2xs transition-all"
            />
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3 h-3 text-emerald-700" /> Open Source
            </span>
          </div>
        </div>

        {/* Sender Profile Status Badge */}
        {smtpEmail ? (
          <div className="flex items-center gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-2 shadow-2xs self-start sm:self-auto max-w-full overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs shrink-0">
              {senderName ? senderName.charAt(0) : 'U'}
            </div>
            <div className="text-xs min-w-0">
              <p className="font-bold text-slate-900 leading-none mb-0.5 truncate">
                {senderName || 'SMTP Connected'}
              </p>
              <p className="text-[11px] text-slate-500 font-mono truncate">
                {smtpEmail}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2 font-medium self-start sm:self-auto">
            ⚠️ Step 1: Configure SMTP Email & App Password to start
          </div>
        )}
      </div>

      {/* Action Bar & Quick Working Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          Campaign Dashboard
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenCsvGuide}
            className="flex-1 sm:flex-none donezo-btn-outline px-3.5 py-2 text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <HelpCircle className="w-4 h-4 text-emerald-700" />
            <span>CSV Guide</span>
          </button>

          <button
            onClick={onImportClick}
            className="flex-1 sm:flex-none donezo-btn-outline px-3.5 py-2 text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-600" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={onAddCompanyClick}
            className="w-full sm:w-auto donezo-btn-primary px-4 py-2 text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Company</span>
          </button>
        </div>
      </div>

      {/* Responsive Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Stat Card 1: Highlight Emerald Green Card */}
        <div className="donezo-green-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-emerald-100 tracking-wide">
              Total Companies
            </span>
            <Building2 className="w-4 h-4 text-emerald-200" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-white tracking-tight block mb-1">
              {totalCompanies}
            </span>
            <span className="text-[11px] font-medium text-emerald-200 bg-white/10 px-2 py-0.5 rounded-full inline-block">
              Target directory
            </span>
          </div>
        </div>

        {/* Stat Card 2: Selected Recipients */}
        <div className="donezo-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-slate-800 tracking-wide">
              Selected Recipients
            </span>
            <CheckSquare className="w-4 h-4 text-emerald-700" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight block mb-1">
              {selectedCount}
            </span>
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full inline-block">
              Ready for dispatch
            </span>
          </div>
        </div>

        {/* Stat Card 3: Attachments */}
        <div className="donezo-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-slate-800 tracking-wide">
              Attached Files
            </span>
            <Paperclip className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight block mb-1">
              {attachmentsCount}
            </span>
            <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full inline-block">
              PDF / Docs ready
            </span>
          </div>
        </div>

        {/* Stat Card 4: Sent / Bounced Stats */}
        <div className="donezo-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-slate-800 tracking-wide">
              Dispatch Campaign Stats
            </span>
            <Send className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight block mb-1">
              {stats ? stats.sent : 0}
            </span>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                {stats ? stats.sent : 0} sent
              </span>
              {stats && (stats.invalid > 0 || stats.failed > 0) && (
                <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                  {stats.invalid + stats.failed} bounced
                </span>
              )}
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
