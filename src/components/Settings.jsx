import React, { useEffect, useRef, useState } from 'react';
import SetupGuide from './SetupGuide';

const Settings = ({ open, onClose, settings, onChange, profile = {}, onProfileImport }) => {
  const [localSettings, setLocalSettings] = useState(settings);
  const [showAiHint, setShowAiHint] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [importFeedback, setImportFeedback] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setLocalSettings(settings);
      setShowAiHint(false);
      setShowChecklist(false);
      setImportFeedback(null);
    }
  }, [settings, open]);

  if (!open) return null;

  const update = (patch) => {
    setLocalSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSave = () => {
    onChange && onChange(localSettings);
    if (localSettings.geminiApiKey && localSettings.geminiApiKey !== settings.geminiApiKey) {
      alert('Gemini API key saved locally.');
    } else {
      alert('Settings saved.');
    }
    onClose();
  };

  const handleExport = () => {
    const safeProfile = { ...profile };
    delete safeProfile.resume;
    const blob = new Blob([JSON.stringify(safeProfile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jobconnect-profile-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      onProfileImport?.(data);
      setImportFeedback({ type: 'success', message: 'Profile imported. Check your autofill tab for updates.' });
    } catch (error) {
      console.error('Profile import failed', error);
      setImportFeedback({ type: 'error', message: 'Could not import that file. Ensure it is valid JSON exported from the extension.' });
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-stretch justify-center bg-black/40 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-2xl flex-col overflow-hidden rounded-none bg-white shadow-2xl dark:bg-slate-900 sm:h-auto sm:max-h-[90vh] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Settings</h3>
            <button
              onClick={onClose}
              aria-label="Go back"
              className="p-2 rounded-full border border-gray-200 text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:border-slate-700 dark:text-gray-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 11-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
          <div className="space-y-6">
            <section className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-100">AI Enhancements</span>
                  {localSettings.aiEnabled && !localSettings.geminiApiKey && (
                    <span className="text-[10px] uppercase tracking-wide rounded-full bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-500/20 dark:text-amber-100">
                      API key needed
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500">Enable Gemini-powered rewriting</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAiHint((prev) => !prev)}
                  className="p-2 rounded-full border border-gray-200 text-gray-500 hover:text-gray-800 hover:border-gray-300 dark:border-slate-700 dark:text-gray-300"
                  aria-label="Show AI enhancement details"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a1 1 0 01.894.553l1.382 2.764 3.05.443a1 1 0 01.554 1.706l-2.206 2.15.521 3.035a1 1 0 01-1.451 1.054L10 12.347l-2.744 1.44a1 1 0 01-1.451-1.055l.521-3.034-2.206-2.15a1 1 0 01.554-1.706l3.05-.443 1.382-2.764A1 1 0 0110 2z" />
                  </svg>
                </button>
                <label className="inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={localSettings.aiEnabled} onChange={(e) => update({ aiEnabled: e.target.checked })} />
                  <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-indigo-500"></div>
                </label>
              </div>
            </div>
            {showAiHint && (
              <div className="mt-3 rounded-xl border border-indigo-100 bg-white/80 px-3 py-2 text-xs text-gray-700 shadow-sm dark:border-indigo-900/40 dark:bg-slate-900 dark:text-slate-200">
                {localSettings.geminiApiKey
                  ? 'Gemini is ready to rewrite your outreach. Toggle AI from any tab if you need to pause it.'
                  : 'Paste your Gemini API key below to unlock one-click rewrites, subject testing, and tone controls.'}
              </div>
            )}
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/30">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-medium text-gray-800 dark:text-gray-100">Profile import / export</div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Move your saved form details between browsers in seconds.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
                  >
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
                  >
                    Import JSON
                  </button>
                  <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
                </div>
              </div>
              {importFeedback && (
                <div className={`mt-3 rounded-lg px-3 py-2 text-xs ${importFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200'}`}>
                  {importFeedback.message}
                </div>
              )}
            </section>

            <section>
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-1">Gemini API Key</label>
            <input type="password" value={localSettings.geminiApiKey || ''} onChange={(e) => update({ geminiApiKey: e.target.value.trim() })} placeholder="AIzaSy..." className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700" />
            <p className="text-xs text-gray-500 mt-1">Stored locally inside the extension. Required for AI enhancements.</p>
            </section>

            <section>
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="text-sm font-medium text-gray-800 dark:text-gray-100">Outbound Email (SMTP)</div>
                <p className="text-xs text-gray-500">Use an app password for Gmail or your SMTP provider.</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Sender email</label>
                <input type="email" value={localSettings.senderEmail || ''} onChange={(e) => update({ senderEmail: e.target.value })} placeholder="you@company.com" className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">App password</label>
                <input type="password" value={localSettings.senderPassword || ''} onChange={(e) => update({ senderPassword: e.target.value })} placeholder="••••••••" className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">SMTP host</label>
                  <input value={localSettings.smtpHost || ''} onChange={(e) => update({ smtpHost: e.target.value })} className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Port</label>
                  <input type="number" value={localSettings.smtpPort || 587} onChange={(e) => update({ smtpPort: Number(e.target.value) || 587 })} className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700" />
                </div>
              </div>
            </div>
            </section>

            <section>
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-1">Tone</label>
            <select value={localSettings.tone} onChange={(e) => update({ tone: e.target.value })} className="w-full px-3 py-2 border rounded-md bg-white dark:bg-slate-800 dark:border-slate-700">
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="direct">Direct</option>
              <option value="enthusiastic">Enthusiastic</option>
            </select>
            </section>

            <section>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-800 dark:text-gray-100">Theme</div>
              <span className="text-xs text-gray-500">Applies instantly</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => update({ theme: 'light' })} className={`flex-1 px-3 py-2 rounded-lg border ${localSettings.theme === 'light' ? 'border-indigo-500 text-indigo-600' : 'border-gray-200 text-gray-600 dark:border-slate-700 dark:text-gray-300'}`}>Light</button>
              <button onClick={() => update({ theme: 'dark' })} className={`flex-1 px-3 py-2 rounded-lg border ${localSettings.theme === 'dark' ? 'border-indigo-500 text-indigo-200 bg-indigo-500/10' : 'border-gray-200 text-gray-600 dark:border-slate-700 dark:text-gray-300'}`}>Dark</button>
            </div>
            </section>

            <section className="rounded-2xl border border-dashed border-gray-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/30">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-gray-800 dark:text-gray-100">Need the setup checklist?</div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Open only when you want the step-by-step guidance.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowChecklist((prev) => !prev)}
                className="px-3 py-1.5 rounded-md border border-gray-200 text-xs font-medium text-gray-700 hover:text-indigo-600 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-200"
              >
                {showChecklist ? 'Hide checklist' : 'Open checklist'}
              </button>
            </div>
              {showChecklist && (
                <div className="mt-3">
                  <SetupGuide settings={localSettings} profile={profile} />
                </div>
              )}
            </section>
          </div>

        </div>

        <div className="flex justify-end border-t border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-6">
          <button onClick={onClose} className="mr-2 rounded-md bg-gray-100 px-4 py-2 text-gray-700 dark:bg-slate-800 dark:text-gray-200">Cancel</button>
          <button onClick={handleSave} className="rounded-md bg-indigo-600 px-4 py-2 text-white">Save changes</button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
