// Simplified autofill helper copied/adapted from the extension logic.
// This module exports functions that prepare autofill data and can inject
// a script into the active tab to perform the autofill. In the extension
// environment it uses `chrome` APIs.

export function prepareAutofillData(profile) {
  // Normalize and return the object the content script expects
  return {
    firstName: profile.firstName || '',
    lastName: profile.lastName || '',
    fullName: profile.fullName || '',
    email: profile.email || '',
    phone: profile.phone || '',
    address: profile.address || '',
    city: profile.city || '',
    state: profile.state || '',
    zipCode: profile.zipCode || '',
    country: profile.country || '',
    linkedinUrl: profile.linkedInUrl || '',
    portfolioUrl: profile.portfolioUrl || '',
    additionalInfo: profile.skills || '',
    resume: profile.resume || null
  }
}

export function triggerAutofillInActiveTab(autofillData, onComplete) {
  if (!window.chrome || !chrome.storage || !chrome.scripting) {
    console.warn('Autofill requires Chrome extension APIs. Running in dev mode?');
    if (onComplete) onComplete(new Error('Chrome APIs not available'));
    return;
  }

  chrome.storage.local.set({ _autofillData: autofillData, _autofillTimestamp: Date.now() }, () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0] || !tabs[0].id) {
        if (onComplete) onComplete(new Error('No active tab'));
        return;
      }
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id, allFrames: true },
        func: autofillPage
      }).then(() => {
        chrome.storage.local.remove(['_autofillData', '_autofillTimestamp']);
        if (onComplete) onComplete(null);
      }).catch((err) => {
        console.error('Autofill injection failed', err);
        if (onComplete) onComplete(err);
      });
    });
  });
}

// A lightweight version of the autofill function that the injected script
// runs in the page context. This is a simplified, resilient filler — the
// original project contains a much more advanced heuristic engine.
export function autofillPage() {
  try {
    // Read the data that the popup saved
    const data = window._autofillData || {};
    // Very simple field mapping (name/email/phone)
    const simpleSet = (selectorCandidates, value) => {
      if (!value) return;
      for (const sel of selectorCandidates) {
        const el = document.querySelector(sel);
        if (el) {
          el.focus(); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); return true;
        }
      }
      return false;
    }

    simpleSet(['input[name="firstName"]','input[id*="first" i]','input[placeholder*="First" i]'], data.firstName);
    simpleSet(['input[name="lastName"]','input[id*="last" i]','input[placeholder*="Last" i]'], data.lastName);
    simpleSet(['input[type="email"]','input[name*="email" i]'], data.email);
    simpleSet(['input[type="tel"]','input[name*="phone" i]'], data.phone);
    // Resume: if present and page has a file input, cannot programmatically set file for security reasons.

    return true;
  } catch (e) {
    return false;
  }
}
