import React from 'react';

const AutofillForm = ({ profile, onChange, onFileUpload, onSave, onAutofill, onParseResume = () => {}, parseState = { status: 'idle', message: '' } }) => {
  const parseDisabled = parseState?.status === 'loading';
  const parseTone = {
    success: 'text-green-600 dark:text-green-400',
    error: 'text-red-600 dark:text-red-400',
    loading: 'text-indigo-600 dark:text-indigo-300',
    idle: 'text-gray-500 dark:text-gray-400'
  };
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100 mb-4 pb-2 border-b border-gray-200 dark:border-slate-800">Personal Information</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">First Name *</label>
            <input type="text" value={profile.firstName} onChange={(e)=>onChange('firstName', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Last Name *</label>
            <input type="text" value={profile.lastName} onChange={(e)=>onChange('lastName', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Full Name</label>
            <input type="text" value={profile.fullName} onChange={(e)=>onChange('fullName', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Email *</label>
            <input type="email" value={profile.email} onChange={(e)=>onChange('email', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Phone</label>
            <input type="tel" value={profile.phone} onChange={(e)=>onChange('phone', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Address</label>
            <input type="text" value={profile.address} onChange={(e)=>onChange('address', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">City</label>
            <input type="text" value={profile.city} onChange={(e)=>onChange('city', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">State/Province</label>
            <input type="text" value={profile.state} onChange={(e)=>onChange('state', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Zip/Postal Code</label>
            <input type="text" value={profile.zipCode} onChange={(e)=>onChange('zipCode', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Country</label>
            <input type="text" value={profile.country} onChange={(e)=>onChange('country', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">LinkedIn URL</label>
            <input type="url" value={profile.linkedInUrl} onChange={(e)=>onChange('linkedInUrl', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Portfolio/Website URL</label>
            <input type="url" value={profile.portfolioUrl} onChange={(e)=>onChange('portfolioUrl', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100 mb-4 pb-2 border-b border-gray-200 dark:border-slate-800">Demographic Information (Optional)</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Gender</label>
            <select value={profile.gender} onChange={(e)=>onChange('gender', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Prefer not to answer</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="non-binary">Non-binary</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Are you Hispanic or Latino?</label>
            <select value={profile.hispanicLatino} onChange={(e)=>onChange('hispanicLatino', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Prefer not to answer</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Race / Ethnicity</label>
            <select value={profile.raceEthnicity} onChange={(e)=>onChange('raceEthnicity', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Prefer not to answer</option>
              <option value="white">White</option>
              <option value="black">Black or African American</option>
              <option value="asian">Asian</option>
              <option value="native-american">American Indian or Alaska Native</option>
              <option value="pacific-islander">Native Hawaiian or Other Pacific Islander</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Veteran Status</label>
            <select value={profile.veteranStatus} onChange={(e)=>onChange('veteranStatus', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Prefer not to answer</option>
              <option value="veteran">Veteran</option>
              <option value="not-veteran">Not a Veteran</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Disability Status</label>
            <select value={profile.disabilityStatus} onChange={(e)=>onChange('disabilityStatus', e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Prefer not to answer</option>
              <option value="disabled">I have a disability</option>
              <option value="not-disabled">I don't have a disability</option>
            </select>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100 mb-4 pb-2 border-b border-gray-200 dark:border-slate-800">Resume & Information</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Upload Resume/CV (.pdf, .docx)</label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex flex-col items-center justify-center flex-1 w-full h-32 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:bg-slate-800/40 dark:hover:bg-slate-800">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-sm text-gray-500">Click to upload resume</p>
                </div>
                <input type="file" className="hidden" accept=".pdf,.docx" onChange={onFileUpload} />
              </label>
            </div>
            {profile.resume && (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-gray-500 dark:text-gray-300">Selected file: {profile.resume.name}</p>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={onParseResume}
                    disabled={parseDisabled}
                    className={`w-full sm:w-auto px-4 py-2 rounded-md text-white shadow ${
                      parseDisabled ? 'bg-indigo-300 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {parseDisabled ? 'Parsing resume…' : 'Parse & Save from Resume'}
                  </button>
                  <span className="text-xs text-gray-500 dark:text-gray-400">We will auto-fill every field we recognize.</span>
                </div>
                {parseState?.message && (
                  <p className={`text-xs ${parseTone[parseState.status] || parseTone.idle}`}>
                    {parseState.message}
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Key Skills / Additional Info</label>
            <textarea value={profile.skills} onChange={(e)=>onChange('skills', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button onClick={onSave} className="w-full sm:flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors">Save Profile</button>
          <button onClick={onAutofill} className="w-full sm:flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors">Auto-fill Form</button>
        </div>
      </section>
    </div>
  );
};

export default AutofillForm;
