import React from 'react';

const Tabs = ({ activeTab, setActiveTab }) => {
  return (
    <div className="flex flex-col sm:flex-row gap-2 sm:gap-0 mb-6 bg-white rounded-lg shadow p-1 dark:bg-slate-900 dark:border dark:border-slate-700">
      <button 
        onClick={() => setActiveTab('autofill')}
        className={`flex-1 py-2 px-4 rounded-md text-center transition-colors ${activeTab === 'autofill' ? 'bg-indigo-100 text-indigo-700 font-medium dark:bg-indigo-500/20 dark:text-indigo-200' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800'}`}
      >
        Auto-fill Forms
      </button>
      <button 
        onClick={() => setActiveTab('email')}
        className={`flex-1 py-2 px-4 rounded-md text-center transition-colors ${activeTab === 'email' ? 'bg-indigo-100 text-indigo-700 font-medium dark:bg-indigo-500/20 dark:text-indigo-200' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800'}`}
      >
        Send Cold Emails
      </button>
    </div>
  );
};

export default Tabs;
