import React, { useState, useEffect } from 'react';
import { Paperclip, Upload, FileText, Trash2, FileCheck } from 'lucide-react';
import { getAttachments, uploadAttachments, deleteAttachment } from '../api/client';

export default function AttachmentManager({ selectedAttachments, onToggleAttachment, onAttachmentsUpdated }) {
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchList = async () => {
    try {
      const data = await getAttachments();
      setAttachments(data);
      if (onAttachmentsUpdated) onAttachmentsUpdated(data);
    } catch (err) {
      console.error('Fetch attachments failed:', err);
    }
  };

  useEffect(() => { fetchList(); }, []);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      await uploadAttachments(files);
      await fetchList();
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (filename) => {
    try {
      await deleteAttachment(filename);
      await fetchList();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const fmtSize = (b) => {
    if (!b) return '0 B';
    const k = 1024, s = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return parseFloat((b / Math.pow(k, i)).toFixed(1)) + ' ' + s[i];
  };

  return (
    <div className="donezo-card p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="checkpoint-tag">
            <Paperclip className="w-3 h-3" /> Step 03
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Attach Resumes, Cover Letters & PDFs
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload PDF or Word documents to include as email attachments
            </p>
          </div>
        </div>

        <label className="donezo-btn-outline px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shadow-2xs">
          <Upload className="w-4 h-4 text-emerald-700" />
          <span>{uploading ? 'Uploading PDF...' : 'Upload PDF / Doc'}</span>
          <input type="file" multiple accept=".pdf,.doc,.docx,.txt" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {attachments.length === 0 ? (
          <div className="col-span-full py-8 text-center border border-dashed border-slate-300 rounded-2xl bg-slate-50 text-slate-500 text-xs">
            No files attached yet. Click <strong>"Upload PDF / Doc"</strong> above to attach your Resume (CV).
          </div>
        ) : (
          attachments.map((file, i) => {
            const on = selectedAttachments.includes(file.name);
            return (
              <div
                key={i}
                onClick={() => onToggleAttachment(file.name)}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  on
                    ? 'bg-emerald-50/80 border-emerald-300 text-slate-900 shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${on ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-800 truncate">{file.name}</p>
                    <p className="text-[11px] text-slate-500">{fmtSize(file.size)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {on ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                      <FileCheck className="w-3.5 h-3.5" /> Attached
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-slate-400 border border-slate-200 px-2 py-0.5 rounded-full">OFF</span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDelete(file.name); }}
                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-1 cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
