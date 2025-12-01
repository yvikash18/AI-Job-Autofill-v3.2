import React from 'react';

const StatusBar = () => {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 text-sm text-gray-600 flex flex-col gap-2 dark:bg-slate-900 dark:text-slate-200">
      <p className="text-center text-xs uppercase tracking-wide text-gray-400">Credits</p>
      <div className="flex w-full flex-nowrap items-center justify-center gap-3 overflow-x-auto">
        <a
          href="https://github.com/yvikash18"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <path d="M12 .5C5.648.5.5 5.648.5 12c0 5.086 3.292 9.395 7.86 10.919.574.106.783-.249.783-.553 0-.273-.01-1.18-.015-2.139-3.198.695-3.874-1.37-3.874-1.37-.522-1.326-1.276-1.68-1.276-1.68-1.042-.713.079-.699.079-.699 1.152.081 1.757 1.184 1.757 1.184 1.025 1.756 2.69 1.249 3.346.955.104-.743.402-1.25.73-1.538-2.553-.291-5.238-1.276-5.238-5.683 0-1.255.448-2.282 1.182-3.087-.118-.29-.512-1.462.112-3.049 0 0 .964-.309 3.16 1.179a10.9 10.9 0 0 1 2.878-.387c.977.004 1.963.133 2.879.388 2.194-1.488 3.157-1.179 3.157-1.179.626 1.587.232 2.76.114 3.049.737.805 1.18 1.832 1.18 3.087 0 4.418-2.69 5.389-5.256 5.676.414.356.784 1.054.784 2.126 0 1.535-.014 2.772-.014 3.15 0 .307.206.665.79.551C20.213 21.39 23.5 17.082 23.5 12c0-6.352-5.148-11.5-11.5-11.5Z" />
          </svg>
          GitHub @yvikash18
        </a>
        <a
          href="https://www.linkedin.com/in/yvikash18"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <path d="M19 3A2.99 2.99 0 0 1 22 6v12a2.99 2.99 0 0 1-3 3H5a2.99 2.99 0 0 1-3-3V6c0-1.654 1.346-3 3-3Zm-8.75 7H8v8h2.25Zm.124-3.25A1.374 1.374 0 0 0 9.01 5.375c-.86 0-1.5.612-1.5 1.375C7.51 7.512 8.15 8.125 9 8.125c.86 0 1.5-.613 1.5-1.376ZM20 13.875c0-2.25-1.203-3.875-3.751-3.875-1.53 0-2.64.84-3.074 1.632h-.046V10H11v8h2.25v-3.75c0-.99.187-1.949 1.414-1.949 1.206 0 1.211 1.078 1.211 2.01V18H18Z" />
          </svg>
          LinkedIn @yvikash18
        </a>
      </div>
    </div>
  );
};

export default StatusBar;
