import React from 'react';
import { HelpCircle, Download, FileSpreadsheet, ExternalLink, Sparkles, CheckCircle2, Globe, Database, Search, X } from 'lucide-react';

export default function CsvGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const downloadSampleCsv = () => {
    const csvContent = "CompanyName,Email,Area,TechStack,Status\nGoogle,hr@google.com,AI & Search,Python React,Not Sent\nMicrosoft,careers@microsoft.com,Cloud Engineering,TypeScript C#,Not Sent\nStripe,jobs@stripe.com,FinTech,React Node.js,Not Sent\nMeta,careers@meta.com,Frontend,React Next.js,Not Sent\n";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_companies.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sources = [
    {
      title: "Google Sheets or Microsoft Excel",
      badge: "Easiest",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      icon: <FileSpreadsheet className="w-5 h-5 text-emerald-700" />,
      description: "Create a simple spreadsheet with required columns: CompanyName, Email, Area, TechStack. Go to File → Download → Comma Separated Values (.csv).",
      linkText: "Download Sample Template",
      action: downloadSampleCsv
    },
    {
      title: "Apollo.io or Hunter.io (Free Prospecting)",
      badge: "Free Leads",
      badgeColor: "bg-sky-100 text-sky-800 border-sky-200",
      icon: <Search className="w-5 h-5 text-sky-700" />,
      description: "Use free accounts on Apollo.io or Hunter.io to filter target companies by industry (e.g. Web Development) and export up to 50–100 free verified recruiter emails directly to CSV.",
      linkUrl: "https://hunter.io"
    },
    {
      title: "Y Combinator & Startup Directories",
      badge: "Startups",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
      icon: <Globe className="w-5 h-5 text-amber-700" />,
      description: "Browse YC Company Directory or Wellfound (AngelList). You can export company lists or copy recruiter emails into Excel/Google Sheets and save as CSV.",
      linkUrl: "https://www.ycombinator.com/companies"
    },
    {
      title: "LinkedIn & GitHub Open Datasets",
      badge: "Open Source",
      badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
      icon: <Database className="w-5 h-5 text-purple-700" />,
      description: "Search GitHub for open tech company lists (e.g. 'remote job company CSV') or use Chrome extensions like Instant Data Scraper to extract company directory tables to CSV in one click.",
      linkUrl: "https://github.com/search?q=companies+csv"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl border border-slate-200 p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl shadow-xs">
            <HelpCircle className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                How & Where to Get Company CSV Lists
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Sparkles className="w-3 h-3 text-emerald-700" /> Free Guide
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Learn how to quickly source, format, and import target company contacts for your job search
            </p>
          </div>
        </div>

        {/* Column Formatting Guide Box */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Required CSV Column Format
          </h3>
          <p className="text-slate-600 mb-3 leading-relaxed">
            Your CSV file should include a header row with these exact column names (case-insensitive):
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center font-semibold text-emerald-800 shadow-2xs">
              CompanyName
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center font-semibold text-emerald-800 shadow-2xs">
              Email
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center font-semibold text-emerald-800 shadow-2xs">
              Area
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center font-semibold text-emerald-800 shadow-2xs">
              TechStack
            </div>
          </div>
        </div>

        {/* Sources List */}
        <div className="space-y-4 mb-6">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Best Places to Find & Download CSVs
          </h3>
          
          {sources.map((item, idx) => (
            <div key={idx} className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500/40 bg-white transition-all shadow-xs flex items-start gap-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 shrink-0">
                {item.icon}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="text-sm font-bold text-slate-900">
                    {item.title}
                  </h4>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-2">
                  {item.description}
                </p>

                {item.action && (
                  <button
                    onClick={item.action}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer transition-colors shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" /> {item.linkText}
                  </button>
                )}

                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Visit Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            onClick={downloadSampleCsv}
            className="donezo-btn-outline px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-700" /> Download Sample CSV
          </button>

          <button
            onClick={onClose}
            className="donezo-btn-primary px-6 py-2 text-xs cursor-pointer"
          >
            Got It, Close Guide
          </button>
        </div>

      </div>
    </div>
  );
}
