import React from 'react';

const checklist = (
  settings,
  profile
) => [
  {
    id: 'profile',
    title: 'Save your profile + resume',
    description: 'Populate the Autofill tab so every ATS form is one click.',
    complete: Boolean(profile.fullName || (profile.firstName && profile.lastName)),
    valueLabel: 'Primary email',
    value: profile.email || 'Not saved yet',
  },
  {
    id: 'gemini',
    title: 'Drop in a Gemini API key',
    description: 'Enables tone-aware rewriting and subject line testing.',
    complete: Boolean(settings.geminiApiKey),
    valueLabel: 'Gemini key',
    value: settings.geminiApiKey ? 'Connected' : 'Missing',
  },
  {
    id: 'smtp',
    title: 'Add SMTP email + app password',
    description: 'Lets the extension send directly without opening Gmail.',
    complete: Boolean(settings.senderEmail && settings.senderPassword),
    valueLabel: 'Sender email',
    value: settings.senderEmail || 'Not configured',
  },
  {
    id: 'preview',
    title: 'Preview + send your best template',
    description: 'Use React Email preview before sending to ensure deliverability.',
    complete: settings.aiEnabled && Boolean(settings.senderEmail && settings.senderPassword),
    valueLabel: 'Status',
    value: settings.aiEnabled ? 'Ready for AI send' : 'Enable AI first',
  },
];

const SetupGuide = ({ settings = {}, profile = {}, className = '' }) => {
  const items = checklist(settings, profile);

  return (
    <div className={`bg-white rounded-xl shadow-md p-4 text-sm dark:bg-slate-900 dark:text-slate-100 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-base font-semibold">Easy setup checklist</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400">Knock these out once, then automate every outreach.</p>
        </div>
        <span className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">~3 min</span>
      </div>
      <div className="space-y-3">
        {items.map((item) => {
          return (
            <div key={item.id} className="flex items-start gap-3">
              <div className={`mt-1 w-4 h-4 rounded-full border ${item.complete ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-slate-600'}`}></div>
              <div>
                <div className="text-sm font-medium text-gray-800 dark:text-gray-100">{item.title}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                {item.valueLabel && (
                  <div className="mt-1 inline-flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                    <span className="uppercase tracking-wide text-[10px] text-gray-400 dark:text-slate-500">{item.valueLabel}:</span>
                    <span className={`px-2 py-0.5 rounded-full border text-xs ${
                      item.complete
                        ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-900/40 dark:bg-green-500/10 dark:text-green-200'
                        : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-500/10 dark:text-amber-100'
                    }`}>
                      {item.value}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SetupGuide;
