import React, { useEffect, useState } from 'react';
import { Server, RefreshCw, CheckCircle2, AlertCircle, Zap, Clock, ShieldCheck, Globe } from 'lucide-react';

export default function BootupScreen({ onRetry, backendUrl, elapsedTime, isRetrying }) {
  const ESTIMATED_TIME = 50; // Render free tier cold start usually takes ~45-50 seconds
  const remainingSeconds = Math.max(0, ESTIMATED_TIME - elapsedTime);
  const progressPercent = Math.min(100, Math.round((elapsedTime / ESTIMATED_TIME) * 100));

  const getStatusMessage = (time) => {
    if (time < 10) return "Sending wake-up signal to Render cloud server...";
    if (time < 25) return "Spinning up Python & Flask container on Render...";
    if (time < 40) return "Loading email dispatch engine & CSV parser...";
    return "Almost ready! Finalizing backend handshake...";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 transition-all duration-500">
      <div className="bg-white border border-slate-200 shadow-2xl rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center relative overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Glow effect in background */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center gap-2 mb-6">
          <img
            src="/sendloom.png"
            alt="SendLoom"
            className="h-16 sm:h-20 w-auto max-w-[280px] object-contain drop-shadow-xs"
          />
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            <Server className="w-3 h-3 text-amber-600 animate-pulse" /> Waking up Render Cloud...
          </span>
        </div>

        {/* Central Spinning Animation Graphic */}
        <div className="relative my-6 flex flex-col items-center justify-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Outer Pulsing Ring */}
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping" />
            {/* Progress Circular Spinner */}
            <div className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-emerald-700 animate-spin" />
            
            <div className="flex flex-col items-center justify-center z-10">
              <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                {remainingSeconds}s
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Est. Remaining
              </span>
            </div>
          </div>
        </div>

        {/* Main Status Text & Explanation */}
        <div className="mb-6 space-y-2">
          <h3 className="text-base font-bold text-slate-800">
            Backend Server Cold Starting
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed px-2">
            Render free services go into sleep mode after inactivity. We are pinging the server to wake it up automatically.
          </p>
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-xs font-semibold text-emerald-800 flex items-center justify-center gap-2 shadow-2xs">
            <Zap className="w-4 h-4 text-emerald-700 shrink-0 animate-bounce" />
            <span className="truncate">{getStatusMessage(elapsedTime)}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 space-y-1.5">
          <div className="flex justify-between text-[11px] font-mono text-slate-500 font-semibold px-1">
            <span>Elapsed: {elapsedTime}s</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200/60 p-0.5">
            <div
              className="bg-linear-to-r from-emerald-600 to-teal-500 h-full rounded-full transition-all duration-1000 ease-out shadow-xs"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Footer Actions & Backend Info */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-mono truncate max-w-[200px]" title={backendUrl}>
            <Globe className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{backendUrl || "Backend URL"}</span>
          </div>

          <button
            onClick={onRetry}
            disabled={isRetrying}
            className="w-full sm:w-auto px-4 py-2 rounded-xl donezo-btn-outline text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-2xs hover:border-emerald-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isRetrying ? 'animate-spin' : ''}`} />
            <span>{isRetrying ? 'Pinging Server...' : 'Ping Now'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
