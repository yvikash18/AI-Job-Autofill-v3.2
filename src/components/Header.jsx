import React from 'react';

const Header = ({ theme = 'light', onToggleTheme, onOpenSettings, suggestions = [] }) => {
  const isDark = theme === 'dark';

  return (
    <header className="mb-2 sm:mb-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <div className="bg-indigo-600 rounded-lg p-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">JobConnect Pro</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">Auto-fill job forms & send AI-enhanced cold emails</p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg border border-gray-200 bg-white shadow-sm hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800"
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            {isDark ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-300" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a.75.75 0 01.748.648l.007.102V4a.75.75 0 01-1.494.102L9.25 4V2.75A.75.75 0 0110 2zm0 14a.75.75 0 01.748.648l.007.102V18a.75.75 0 01-1.494.102L9.25 18v-1.25A.75.75 0 0110 16zm8-6a.75.75 0 01.102 1.494L18 11.5h-1.25a.75.75 0 01-.102-1.494L16.75 10H18zm-13 0a.75.75 0 01.102 1.494L5 11.5H3.75a.75.75 0 01-.102-1.494L3.75 10H5zm10.364-4.95a.75.75 0 011.073 1.045l-.884.884a.75.75 0 01-1.06-1.061zm-11.67 11.67a.75.75 0 011.074 0l.884.884a.75.75 0 11-1.06 1.06l-.885-.884a.75.75 0 010-1.06zm11.67 0a.75.75 0 011.06 1.06l-.884.885a.75.75 0 11-1.06-1.061zm-10.607-10.6a.75.75 0 011.061 0l.885.884a.75.75 0 11-1.061 1.061l-.884-.884a.75.75 0 010-1.061z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.598 2.004a.75.75 0 01.81.334 6 6 0 007.254 2.65.75.75 0 01.966.966 8 8 0 11-8.29-3.619.75.75 0 01.26-.331z" clipRule="evenodd" />
              </svg>
            )}
          </button>
          <button onClick={onOpenSettings} className="w-full sm:w-auto px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm shadow hover:bg-indigo-700 text-center">
            Settings
          </button>
        </div>
      </div>
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((tip) => (
            <span
              key={tip}
              className="text-xs px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-100 border border-indigo-100 dark:border-indigo-500/30"
            >
              {tip}
            </span>
          ))}
        </div>
      )}
    </header>
  );
};

export default Header;
