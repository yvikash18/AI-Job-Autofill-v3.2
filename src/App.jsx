/* global chrome */
import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Tabs from './components/Tabs';
import AutofillForm from './components/AutofillForm';
import EmailComposer from './components/EmailComposer';
import StatusBar from './components/StatusBar';
import Settings from './components/Settings';

const SETTINGS_KEY = 'jc_settings_v1';
const PROFILE_KEY = 'jc_profile_v1';

const defaultSettings = {
  aiEnabled: true,
  tone: 'professional',
  geminiApiKey: '',
  theme: 'light',
  senderEmail: '',
  senderPassword: '',
  smtpHost: 'smtp.gmail.com',
  smtpPort: 587,
};

const defaultProfile = {
  firstName: 'John',
  lastName: 'Doe',
  fullName: 'John Doe',
  email: 'john.doe@example.com',
  phone: '+1 (555) 123-4567',
  address: '123 Main St',
  city: 'New York',
  state: 'NY',
  zipCode: '10001',
  country: 'United States',
  linkedInUrl: 'https://linkedin.com/in/johndoe',
  portfolioUrl: 'https://johndoe.dev',
  gender: '',
  hispanicLatino: '',
  raceEthnicity: '',
  veteranStatus: '',
  disabilityStatus: '',
  resume: null,
  skills: 'JavaScript, React, Node.js, Python'
};

let resumeParserModulePromise;
const loadResumeParser = () => {
  if (!resumeParserModulePromise) {
    resumeParserModulePromise = import('./resumeParser');
  }
  return resumeParserModulePromise;
};

const ChromeExtension = () => {
  const [activeTab, setActiveTab] = useState('autofill');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [parseState, setParseState] = useState({ status: 'idle', message: '' });

  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
    } catch (_) {
      // ignore parse errors
    }
    return defaultSettings;
  });

  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) return { ...defaultProfile, ...JSON.parse(raw) };
    } catch (_) {
      // ignore parse errors
    }
    return defaultProfile;
  });

  const [systemTheme, setSystemTheme] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const resolvedTheme = settings.theme === 'system' ? systemTheme : settings.theme;

  const persistProfile = (nextProfile) => {
    const { resume, ...rest } = nextProfile;
    localStorage.setItem(PROFILE_KEY, JSON.stringify(rest));
  };

  const getSerializableProfile = (data) => {
    const { resume, ...rest } = data || {};
    return rest;
  };

  const normalizeImportedProfile = (raw) => {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Invalid profile file.');
    }
    const allowedKeys = Object.keys(defaultProfile);
    const cleaned = {};
    allowedKeys.forEach((key) => {
      if (raw[key] !== undefined) {
        cleaned[key] = raw[key];
      }
    });
    return { ...defaultProfile, ...cleaned };
  };

  const queryActiveTab = () => new Promise((resolve, reject) => {
    if (!chrome?.tabs?.query) {
      reject(new Error('Chrome tabs API unavailable.')); // popup not running inside extension
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(tabs[0]);
    });
  });

  const sendAutofillMessage = (tabId, payload) => new Promise((resolve, reject) => {
    if (!chrome?.tabs?.sendMessage) {
      reject(new Error('Chrome messaging API unavailable.'));
      return;
    }

    chrome.tabs.sendMessage(tabId, payload, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });

  const injectContentScript = (tabId) => new Promise((resolve, reject) => {
    if (!chrome?.scripting?.executeScript) {
      reject(new Error('Chrome scripting API unavailable.'));
      return;
    }

    chrome.scripting.executeScript(
      {
        target: { tabId },
        files: ['contentScript.js']
      },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      }
    );
  });

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const applyTheme = (mode) => {
      document.documentElement.classList.toggle('dark', mode === 'dark');
    };

    if (settings.theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (event) => {
        const mode = event.matches ? 'dark' : 'light';
        setSystemTheme(mode);
        applyTheme(mode);
      };
      handler(media);
      media.addEventListener('change', handler);
      return () => media.removeEventListener('change', handler);
    } else {
      applyTheme(settings.theme);
    }
  }, [settings.theme]);

  const handleProfileChange = (field, value) => {
    setProfile((prev) => {
      const next = { ...prev, [field]: value };
      return next;
    });
  };

  const handleProfileImport = (data) => {
    const normalized = normalizeImportedProfile(data);
    setProfile((prev) => {
      const next = { ...prev, ...normalized };
      persistProfile(next);
      return { ...next, resume: prev.resume };
    });
  };

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfile((prev) => ({ ...prev, resume: file }));
      setParseState({ status: 'idle', message: '' });
    }
  };

  const handleSave = () => {
    persistProfile(profile);
    alert('Profile saved successfully!');
  };

  const handleAutofill = async () => {
    try {
      persistProfile(profile);
      const tab = await queryActiveTab();
      if (!tab?.id) {
        alert('Open a job application tab before running auto-fill.');
        return;
      }

      let response;
      try {
        response = await sendAutofillMessage(tab.id, {
          type: 'JOBCONNECT_AUTOFILL',
          payload: { profile: getSerializableProfile(profile) }
        });
      } catch (error) {
        const message = error.message || '';
        if (message.includes('Receiving end does not exist')) {
          await injectContentScript(tab.id);
          response = await sendAutofillMessage(tab.id, {
            type: 'JOBCONNECT_AUTOFILL',
            payload: { profile: getSerializableProfile(profile) }
          });
        } else {
          throw error;
        }
      }

      if (response?.success) {
        alert(`Auto-fill complete. Updated ${response.filled} field(s).`);
      } else {
        alert('Auto-fill ran, but no matching fields were found on this page.');
      }
    } catch (error) {
      console.error('Auto-fill failed', error);
      alert(`Auto-fill failed: ${error.message || 'Unknown error'}`);
    }
  };

  const handleParseResume = async () => {
    if (!profile.resume) {
      setParseState({ status: 'error', message: 'Upload a resume before parsing.' });
      return;
    }
    if (!settings.aiEnabled || !settings.geminiApiKey) {
      setParseState({ status: 'error', message: 'Enable AI and add your Gemini API key in Settings before parsing resumes.' });
      return;
    }

    setParseState({ status: 'loading', message: 'Parsing resume with Gemini and updating your profile…' });
    try {
      const { parseResumeFile } = await loadResumeParser();
      const { profile: parsedProfile } = await parseResumeFile(profile.resume, settings);
      if (!parsedProfile || Object.keys(parsedProfile).length === 0) {
        throw new Error('Could not find structured info inside this resume.');
      }

      setProfile((prev) => {
        const updated = { ...prev, ...parsedProfile };
        persistProfile(updated);
        return { ...updated, resume: prev.resume };
      });

      setParseState({ status: 'success', message: 'Resume parsed. Fields were updated automatically.' });
    } catch (error) {
      console.error('Resume parsing failed', error);
      setParseState({ status: 'error', message: error.message || 'Failed to parse resume. Try another file.' });
    }
  };

  const toggleTheme = () => {
    setSettings((prev) => {
      const nextTheme = prev.theme === 'dark' ? 'light' : 'dark';
      return { ...prev, theme: nextTheme };
    });
  };

  const headerSuggestions = [
    settings.aiEnabled ? 'Gemini rewrites enabled' : 'Enable Gemini for higher replies',
    settings.senderEmail && settings.senderPassword ? 'SMTP ready to send' : 'Add SMTP email + app password',
    'Reference a company win in line 1',
    'End with a one-tap CTA'
  ];

  return (
    <div className="min-h-screen min-w-[380px] max-w-[440px] mx-auto overflow-x-hidden bg-gradient-to-br from-blue-50 to-indigo-50 px-3 py-4 sm:px-5 sm:py-6 font-sans dark:from-slate-900 dark:to-slate-950">
      <div className="flex w-full min-h-[640px] flex-1 flex-col gap-4">
        <Header theme={resolvedTheme} onToggleTheme={toggleTheme} onOpenSettings={() => setSettingsOpen(true)} suggestions={headerSuggestions} />

        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="flex-1 overflow-hidden rounded-xl bg-white shadow-md dark:bg-slate-900 dark:text-slate-100">
          <div className="max-h-[70vh] overflow-y-auto p-4 sm:p-5">
            {activeTab === 'autofill' ? (
              <AutofillForm
                profile={profile}
                onChange={handleProfileChange}
                onFileUpload={handleFileUpload}
                onSave={handleSave}
                onAutofill={handleAutofill}
                onParseResume={handleParseResume}
                parseState={parseState}
              />
            ) : (
              <EmailComposer profile={profile} settings={settings} />
            )}
          </div>
        </div>

        <StatusBar lastUpdated={new Date().toLocaleDateString()} />

        <Settings
          open={settingsOpen}
          settings={settings}
          profile={profile}
          onProfileImport={handleProfileImport}
          onClose={() => setSettingsOpen(false)}
          onChange={(next) => setSettings(next)}
        />
      </div>
    </div>
  );
};

export default ChromeExtension;
