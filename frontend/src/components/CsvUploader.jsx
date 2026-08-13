import React, { useState } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Download, Trash2, HelpCircle } from 'lucide-react';
import { uploadCsvFile, deleteCsv } from '../api/client';

export default function CsvUploader({ onCsvUploaded, hasCompanies, onOpenCsvGuide }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleFile = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith('.csv')) {
      setStatusMsg({ type: 'error', text: 'Please select a valid .csv file' });
      return;
    }
    setUploading(true);
    setStatusMsg(null);
    try {
      const data = await uploadCsvFile(file);
      setStatusMsg({ type: 'success', text: `Successfully loaded ${data.count} company record(s) from CSV!` });
      if (onCsvUploaded) onCsvUploaded(data.companies);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.error || 'CSV upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const handleClearCsv = async () => {
    try {
      await deleteCsv();
      setStatusMsg({ type: 'success', text: 'CSV data cleared' });
      if (onCsvUploaded) onCsvUploaded([]);
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to clear CSV data' });
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const downloadSampleCsv = () => {
    const csv = "CompanyName,Email,Area,TechStack,Status\nGoogle,hr@google.com,AI & Search,Python React,Not Sent\nMicrosoft,careers@microsoft.com,Cloud,TypeScript C#,Not Sent\nStripe,jobs@stripe.com,FinTech,React Node.js,Not Sent\n";
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_companies.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="donezo-card p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="checkpoint-tag">
            <FileSpreadsheet className="w-3 h-3" /> Step 02
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Import Target Companies CSV
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Required headers: <code className="text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold">CompanyName</code>, <code className="text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold">Email</code>, <code className="text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold">Area</code>, <code className="text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold">TechStack</code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={onOpenCsvGuide}
            className="donezo-btn-outline px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
            <span>CSV Guide</span>
          </button>

          <button
            onClick={downloadSampleCsv}
            className="donezo-btn-outline px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Sample CSV
          </button>

          {hasCompanies && (
            <button
              onClick={handleClearCsv}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" /> Clear CSV
            </button>
          )}
        </div>
      </div>

      {/* Drag & drop upload box */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
          dragActive
            ? 'border-emerald-700 bg-emerald-50/60'
            : 'border-slate-300 hover:border-emerald-600 bg-slate-50/50 hover:bg-slate-50'
        }`}
      >
        <input
          type="file"
          accept=".csv"
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="p-3 bg-emerald-100/80 text-emerald-700 rounded-2xl">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              {uploading ? (
                <span className="text-emerald-700">Uploading & parsing CSV...</span>
              ) : (
                <>
                  <span className="text-emerald-700 hover:underline">Click to browse CSV file</span> or drag & drop here
                </>
              )}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Supports CSV files up to 10MB</p>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`mt-4 p-3 rounded-xl flex items-center gap-2 text-xs border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
              : 'bg-rose-50 border-rose-200 text-rose-900 font-semibold'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}
    </div>
  );
}
