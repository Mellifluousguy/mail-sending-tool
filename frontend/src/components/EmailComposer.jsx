import React, { useState } from 'react';
import { Send, TestTube, Eye, Code, Tag, CheckCircle2, AlertCircle, Loader2, Sparkles, X, Paperclip, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { sendTestEmail, sendEmailsStream } from '../api/client';

export default function EmailComposer({
  selectedCompanies,
  selectedAttachments,
  sampleCompany,
  smtpConfig,
  onDispatchComplete
}) {
  const [subject, setSubject] = useState("Application for Role - {{CompanyName}}");
  const [mailBody, setMailBody] = useState(
    `Hi {{CompanyName}} Team,\n\nI am writing to express my interest in open roles at {{CompanyName}}.\n\nI have attached my CV and details for your review. Looking forward to connecting with your team!\n\nBest regards,\n[Your Name]`
  );

  const [delaySeconds, setDelaySeconds] = useState(5);
  const [previewMode, setPreviewMode] = useState(false);

  // Test Email state
  const [showTestModal, setShowTestModal] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [testStatus, setTestStatus] = useState(null);

  // Streaming Live Dispatch State
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [sendingMass, setSendingMass] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(null);
  const [liveResults, setLiveResults] = useState([]);
  const [countdownTick, setCountdownTick] = useState(null);
  const [summaryStats, setSummaryStats] = useState(null);

  const tags = [
    { label: '{{CompanyName}}', name: 'Company Name' },
    { label: '{{Area}}', name: 'Domain Area' },
    { label: '{{TechStack}}', name: 'Tech Stack' },
    { label: '{{Email}}', name: 'Email' },
  ];

  const insertTag = (tagLabel) => {
    setMailBody((prev) => prev + ` ${tagLabel}`);
  };

  const handleDelayChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 5) {
      setDelaySeconds(5);
    } else {
      setDelaySeconds(val);
    }
  };

  const getPreviewContent = (text) => {
    if (!text) return '';
    const company = sampleCompany || {
      CompanyName: 'PortXNect',
      Area: 'Web Engineering',
      TechStack: 'React, Node.js',
      Email: 'mail@portxnect.com',
    };
    let result = text;
    result = result.replace(/\{\{CompanyName\}\}/g, company.CompanyName || 'Acme Technologies');
    result = result.replace(/\{\{Area\}\}/g, company.Area || 'Web Engineering');
    result = result.replace(/\{\{TechStack\}\}/g, company.TechStack || 'React, Node.js');
    result = result.replace(/\{\{Email\}\}/g, company.Email || 'careers@acme.com');
    return result;
  };

  const handleSendTest = async (e) => {
    e.preventDefault();
    if (!testEmailAddress.trim()) return;

    setSendingTest(true);
    setTestStatus(null);

    try {
      const res = await sendTestEmail({
        email: testEmailAddress,
        subject,
        body: mailBody,
        attachments: selectedAttachments,
        smtpEmail: smtpConfig?.smtpEmail || '',
        smtpPassword: smtpConfig?.smtpPassword || '',
        senderName: smtpConfig?.senderName || '',
      });
      setTestStatus({
        type: 'success',
        text: res.message || `Test email dispatched to ${testEmailAddress}!`,
      });
    } catch (err) {
      console.error('Test email error:', err);
      setTestStatus({
        type: 'error',
        text: err.response?.data?.message || 'Failed to send test email.',
      });
    } finally {
      setSendingTest(false);
    }
  };

  const estimatedDuration = Math.max(0, (selectedCompanies.length - 1) * delaySeconds);

  const handleStartMassStream = async () => {
    if (selectedCompanies.length === 0) {
      alert('Please select at least one company from the directory above.');
      return;
    }

    if (!smtpConfig?.smtpEmail || !smtpConfig?.smtpPassword) {
      alert('Please configure your Gmail address and App Password in Step 1 first.');
      return;
    }

    const durationText = estimatedDuration > 60 
      ? `~${(estimatedDuration / 60).toFixed(1)} mins`
      : `~${estimatedDuration} seconds`;

    if (!confirm(`Start live campaign dispatch to ${selectedCompanies.length} company(ies)?\nMandatory Delay: ${delaySeconds} seconds per email (Est duration: ${durationText}).`)) {
      return;
    }

    setShowProgressModal(true);
    setSendingMass(true);
    setLiveResults([]);
    setCurrentProgress({ index: 0, total: selectedCompanies.length, company: '', email: '' });
    setCountdownTick(null);
    setSummaryStats(null);

    const payload = {
      companies: selectedCompanies,
      subject,
      body: mailBody,
      attachments: selectedAttachments,
      delay: delaySeconds,
      smtpEmail: smtpConfig.smtpEmail,
      smtpPassword: smtpConfig.smtpPassword,
      senderName: smtpConfig.senderName,
    };

    try {
      await sendEmailsStream(payload, (event) => {
        if (event.type === 'sending') {
          setCurrentProgress({
            index: event.index,
            total: event.total,
            company: event.company,
            email: event.email,
          });
          setCountdownTick(null);
        } else if (event.type === 'result') {
          setLiveResults((prev) => [event.data, ...prev]);
        } else if (event.type === 'delay_tick') {
          setCountdownTick({
            remaining: event.remaining,
            totalDelay: event.delay,
            nextIndex: event.nextIndex,
          });
        } else if (event.type === 'complete') {
          setSendingMass(false);
          setSummaryStats({
            successCount: event.successCount,
            failureCount: event.failureCount,
            invalidCount: event.invalidCount,
          });
          if (onDispatchComplete) {
            onDispatchComplete({
              sent: event.successCount,
              failed: event.failureCount,
              invalid: event.invalidCount,
            });
          }
        }
      });
    } catch (err) {
      console.error('Streaming error:', err);
      setSendingMass(false);
      setLiveResults((prev) => [
        {
          index: 0,
          company: 'Campaign Error',
          email: 'System',
          status: 'failed',
          error: err.message || 'Stream connection error',
        },
        ...prev,
      ]);
    }
  };

  const smtpReady = Boolean(smtpConfig?.smtpEmail && smtpConfig?.smtpPassword);

  return (
    <div className="donezo-card p-6 mb-8">
      {/* Title & Preview Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="checkpoint-tag">
            <Send className="w-3 h-3" /> Step 05
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Email Composer & Dispatch Engine
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Craft your email template with dynamic tags and launch live streaming campaign
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setPreviewMode(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !previewMode
                ? 'bg-white text-emerald-800 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code className="w-3.5 h-3.5" /> Editor
          </button>
          <button
            onClick={() => setPreviewMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              previewMode
                ? 'bg-white text-emerald-800 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Live Preview
          </button>
        </div>
      </div>

      {/* Editor vs Preview */}
      {!previewMode ? (
        <div className="space-y-4 text-xs">
          {/* Dynamic Variable Chips */}
          <div>
            <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-emerald-700" /> Click to Insert Variable Chips:
            </label>
            <div className="flex flex-wrap gap-2">
              {tags.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => insertTag(t.label)}
                  className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-mono font-bold transition-colors cursor-pointer"
                  title={`Insert ${t.name}`}
                >
                  + {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject Field */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Subject Line</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Application for Role - {{CompanyName}}"
              className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-3.5 py-2 text-slate-900 text-xs outline-none transition-colors font-medium shadow-2xs"
            />
          </div>

          {/* Body Textarea */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Email Body Template</label>
            <textarea
              rows={10}
              value={mailBody}
              onChange={(e) => setMailBody(e.target.value)}
              placeholder="Write your email template body..."
              className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl p-3.5 text-slate-900 font-sans text-xs outline-none transition-colors leading-relaxed shadow-2xs"
            />
          </div>
        </div>
      ) : (
        /* Preview Card */
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-xs space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <span className="text-slate-500 font-mono">Subject: </span>
            <strong className="text-slate-900 text-sm font-bold">{getPreviewContent(subject)}</strong>
          </div>
          <div className="whitespace-pre-wrap text-slate-800 leading-relaxed font-sans bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            {getPreviewContent(mailBody)}
          </div>
          <div className="pt-2 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span>Previewing filled with sample company data.</span>
            <span className="flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5 text-amber-600" />
              Attached PDF(s): <strong>{selectedAttachments.length > 0 ? selectedAttachments.join(', ') : 'None'}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Attachments Summary Bar */}
      <div className="mt-4 p-3 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-center justify-between text-xs text-amber-900">
        <div className="flex items-center gap-2 font-medium">
          <Paperclip className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Active Attachments: <strong>{selectedAttachments.length > 0 ? selectedAttachments.join(', ') : 'No attachments selected'}</strong>
          </span>
        </div>
        <span className="text-[11px] text-amber-800 font-bold bg-amber-100 px-2 py-0.5 rounded-full">
          {selectedAttachments.length} file(s)
        </span>
      </div>

      {/* Dispatch Controls */}
      <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Delay Input */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-2.5 text-xs shadow-2xs">
          <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
          <div>
            <span className="font-bold text-slate-800 block">Delay Between Emails:</span>
            <span className="text-[10px] text-slate-500 font-medium">Min: 5 sec (SMTP Anti-Spam Protection)</span>
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <input
              type="number"
              min="5"
              step="1"
              value={delaySeconds}
              onChange={handleDelayChange}
              onBlur={() => {
                if (delaySeconds < 5) setDelaySeconds(5);
              }}
              className="w-16 bg-white border border-slate-300 focus:border-emerald-600 rounded-lg px-2 py-1 text-center text-xs font-bold text-emerald-800 outline-none font-mono"
            />
            <span className="text-slate-600 font-bold">sec</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Button 1: Send Test Email */}
          <button
            type="button"
            onClick={() => setShowTestModal(true)}
            disabled={!smtpReady}
            className={`flex-1 md:flex-none donezo-btn-outline px-4 py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer shadow-2xs ${
              !smtpReady ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <TestTube className="w-4 h-4 text-amber-600" />
            <span>Send Test Email</span>
          </button>

          {/* Button 2: Launch Realtime Mass Dispatch */}
          <button
            type="button"
            onClick={handleStartMassStream}
            disabled={sendingMass || selectedCompanies.length === 0 || !smtpReady}
            className={`flex-1 md:flex-none donezo-btn-primary px-6 py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm ${
              !smtpReady || selectedCompanies.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {sendingMass ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Live Dispatching...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" /> Launch Mass Dispatch ({selectedCompanies.length})
              </>
            )}
          </button>
        </div>
      </div>

      {!smtpReady && (
        <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Please enter your Gmail Address and App Password in Step 01 to enable sending.</span>
        </div>
      )}

      {/* REAL-TIME DISPATCH PROGRESS MODAL */}
      {showProgressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl border border-slate-200 p-6 md:p-8 shadow-2xl relative">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Send className="w-5 h-5 text-emerald-700" />
                  Live Campaign Dispatch Progress
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time status updates and automatic domain bounce detection
                </p>
              </div>

              {!sendingMass && (
                <button
                  onClick={() => setShowProgressModal(false)}
                  className="donezo-btn-outline px-4 py-1.5 text-xs cursor-pointer"
                >
                  Close Progress Window
                </button>
              )}
            </div>

            {/* Currently Processing Indicator */}
            {sendingMass && currentProgress && (
              <div className="mb-4 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                    Sending Email [{currentProgress.index}/{currentProgress.total}]
                  </span>
                  <span className="font-mono text-emerald-800">
                    {Math.round((currentProgress.index / currentProgress.total) * 100)}%
                  </span>
                </div>

                <p className="text-xs text-emerald-800 font-medium">
                  Recipient: <strong>{currentProgress.company}</strong> (<code className="font-mono text-emerald-900">{currentProgress.email}</code>)
                </p>

                {/* Progress Bar */}
                <div className="w-full bg-emerald-200/60 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-700 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentProgress.index / currentProgress.total) * 100}%` }}
                  />
                </div>

                {/* Delay Countdown Tick */}
                {countdownTick && (
                  <div className="pt-1 flex items-center justify-between text-[11px] text-amber-800 font-medium border-t border-emerald-200/60 mt-2">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      Anti-Spam Delay: <strong>Waiting {countdownTick.remaining} seconds...</strong>
                    </span>
                    <span>Next: Email #{countdownTick.nextIndex}</span>
                  </div>
                )}
              </div>
            )}

            {/* Completed Campaign Summary */}
            {summaryStats && (
              <div className="mb-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  Campaign Dispatch Completed!
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-emerald-800">{summaryStats.successCount} Sent Successfully</span>
                  <span className="text-rose-800">{summaryStats.invalidCount} Address Not Found / Invalid</span>
                  <span className="text-amber-800">{summaryStats.failureCount} Failed</span>
                </div>
              </div>
            )}

            {/* Real-time Stream Results List */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Live Audit Log ({liveResults.length})
              </h4>
              {liveResults.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">Initializing stream connection...</p>
              ) : (
                liveResults.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                      item.status === 'success'
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950 font-medium'
                        : item.status === 'bounced' || item.status === 'invalid'
                        ? 'bg-rose-50/80 border-rose-200 text-rose-900 font-medium'
                        : 'bg-amber-50/60 border-amber-200 text-amber-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {item.status === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : item.status === 'bounced' || item.status === 'invalid' ? (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                      <span className="truncate">
                        <strong>{item.company}</strong> (<code className="font-mono">{item.email}</code>)
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.error && (
                        <span className="text-[10px] text-rose-700 font-semibold">
                          {item.error}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'success'
                            ? 'bg-emerald-200 text-emerald-900'
                            : item.status === 'bounced' || item.status === 'invalid'
                            ? 'bg-rose-200 text-rose-900'
                            : 'bg-amber-200 text-amber-900'
                        }`}
                      >
                        {item.status === 'bounced' ? 'Address Not Found' : item.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Test Email Modal */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 p-6 shadow-xl relative">
            <button
              onClick={() => setShowTestModal(false)}
              className="absolute right-5 top-5 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-amber-900 mb-1 font-bold text-sm">
              <TestTube className="w-5 h-5 text-amber-600" /> Send Test Email
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Send a test email with active attachments ({selectedAttachments.length > 0 ? selectedAttachments.join(', ') : 'No PDF selected'}) to your address.
            </p>

            <form onSubmit={handleSendTest} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Target Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="your.email@gmail.com"
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-3.5 py-2.5 text-slate-800 outline-none font-mono"
                />
              </div>

              {testStatus && (
                <div
                  className={`p-3 rounded-xl border flex items-center gap-2 ${
                    testStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                      : 'bg-rose-50 border-rose-200 text-rose-900 font-semibold'
                  }`}
                >
                  {testStatus.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
                  )}
                  <span>{testStatus.text}</span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTestModal(false)}
                  className="donezo-btn-outline px-4 py-2 text-xs"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={sendingTest}
                  className="donezo-btn-primary px-5 py-2 text-xs"
                >
                  {sendingTest ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Dispatching...
                    </>
                  ) : (
                    'Send Test Email Now'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
