import React, { useState } from 'react';
import { Shield, Eye, EyeOff, KeyRound, CheckCircle2 } from 'lucide-react';

export default function SmtpConfig({ smtpConfig, onSmtpChange }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="donezo-card p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="checkpoint-tag">
            <Shield className="w-3 h-3" /> Step 01
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              SMTP Credentials Configuration
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Authorize your Gmail account using an App Password (never saved permanently)
            </p>
          </div>
        </div>

        <a
          href="https://myaccount.google.com/apppasswords"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-full transition-colors self-start sm:self-auto"
        >
          Get Gmail App Password ↗
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
            Sender Full Name
          </label>
          <input
            type="text"
            placeholder="e.g. Mohit Gupta"
            value={smtpConfig.senderName}
            onChange={(e) => onSmtpChange({ ...smtpConfig, senderName: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200/90 focus:border-emerald-600 focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-900 outline-none transition-all shadow-2xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
            Gmail Address
          </label>
          <input
            type="email"
            placeholder="you@gmail.com"
            value={smtpConfig.smtpEmail}
            onChange={(e) => onSmtpChange({ ...smtpConfig, smtpEmail: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200/90 focus:border-emerald-600 focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-900 outline-none transition-all font-mono shadow-2xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px] flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5 text-slate-400" /> App Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="xxxx xxxx xxxx xxxx"
              value={smtpConfig.smtpPassword}
              onChange={(e) => onSmtpChange({ ...smtpConfig, smtpPassword: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200/90 focus:border-emerald-600 focus:bg-white rounded-xl px-3.5 py-2.5 pr-10 text-xs text-slate-900 outline-none transition-all font-mono shadow-2xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {smtpConfig.smtpEmail && smtpConfig.smtpPassword && (
        <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-900 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>SMTP credentials authorized and active for dispatch</span>
        </div>
      )}
    </div>
  );
}
