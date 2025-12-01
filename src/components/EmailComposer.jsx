import React, { useEffect, useMemo, useRef, useState } from 'react'
import { enhanceEmail } from '../aiService'
import { sendDirectEmail } from '../emailService'
import ColdEmail from '../emailTemplates/ColdEmail'
import { DEFAULT_EMAIL_TEMPLATES, DEFAULT_SUBJECT_TEMPLATES } from '../templates/coldEmailTemplates'

const CUSTOM_EMAIL_TEMPLATES_KEY = 'jc_custom_email_templates_v1'
const USE_DEFAULT_EMAIL_TEMPLATES_KEY = 'jc_use_default_email_templates_v1'
const CUSTOM_SUBJECT_TEMPLATES_KEY = 'jc_custom_subject_templates_v1'
const USE_DEFAULT_SUBJECT_TEMPLATES_KEY = 'jc_use_default_subject_templates_v1'

const INITIAL_EMAIL = {
  recipient: '',
  contactName: '',
  company: '',
  subject: 'Idea to help {{company}} hit this quarter\'s goals',
  message:
    'Hi {{name}},\n\nI pulled a quick breakdown of how {{company}} can remove two bottlenecks using my {{skills}} toolkit. The playbook shipped a 31% faster cycle time on my last team and the same levers exist in your stack.\n\nIf it helps, I can share:\n• the exact workflow we automated\n• the metrics we tracked in week one\n• a 10-min plan to trial it inside {{company}}\n\nWorth a quick chat later this week?\n\nThanks for the consideration,\n{{fullName}}'
}

const QUICK_AI_ACTIONS = [
  {
    id: 'tighten',
    label: 'Tighten & shorten',
    helper: 'Keep it under ~120 words, remove filler.',
    busyMessage: 'Tightening copy with Gemini…',
    successMessage: 'Draft tightened while keeping CTA strong.'
  },
  {
    id: 'personalize',
    label: 'Personalize intro',
    helper: 'Lean into company/contact context in the opener.',
    busyMessage: 'Personalizing hook around their company…',
    successMessage: 'Opening paragraph now feels custom.'
  },
  {
    id: 'metrics',
    label: 'Add metric proof',
    helper: 'Pull in quant wins from your profile.',
    busyMessage: 'Highlighting quantified wins…',
    successMessage: 'Metric-focused proof points added.'
  },
  {
    id: 'followup',
    label: 'Friendly follow-up',
    helper: 'Rewrite as a light nudge referencing prior email.',
    busyMessage: 'Shaping casual follow-up copy…',
    successMessage: 'Follow-up version is ready.'
  }
]

const EmailComposer = ({ profile, settings }) => {
  const [emailData, setEmailData] = useState(INITIAL_EMAIL)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [status, setStatus] = useState({ type: 'idle', message: '' })
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [previewHtml, setPreviewHtml] = useState('')
  const [aiMenuOpen, setAiMenuOpen] = useState(false)
  const aiMenuRef = useRef(null)
  const [manageTemplatesOpen, setManageTemplatesOpen] = useState(false)
  const [newEmailTemplate, setNewEmailTemplate] = useState({ name: '', content: '' })
  const [emailTemplateError, setEmailTemplateError] = useState('')
  const [newSubjectTemplate, setNewSubjectTemplate] = useState({ name: '', content: '' })
  const [subjectTemplateError, setSubjectTemplateError] = useState('')
  const [customEmailTemplates, setCustomEmailTemplates] = useState(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(CUSTOM_EMAIL_TEMPLATES_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (_) {
      return []
    }
  })
  const [useDefaultEmailTemplates, setUseDefaultEmailTemplates] = useState(() => {
    if (typeof window === 'undefined') return true
    const raw = localStorage.getItem(USE_DEFAULT_EMAIL_TEMPLATES_KEY)
    if (raw === null) return true
    return raw !== 'false'
  })
  const [customSubjectTemplates, setCustomSubjectTemplates] = useState(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(CUSTOM_SUBJECT_TEMPLATES_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (_) {
      return []
    }
  })
  const [useDefaultSubjectTemplates, setUseDefaultSubjectTemplates] = useState(() => {
    if (typeof window === 'undefined') return true
    const raw = localStorage.getItem(USE_DEFAULT_SUBJECT_TEMPLATES_KEY)
    if (raw === null) return true
    return raw !== 'false'
  })
  const [selectedSubjectTemplate, setSelectedSubjectTemplate] = useState(null)
  const missingGeminiConfig = settings.aiEnabled && !settings.geminiApiKey
  const missingSmtpConfig = !settings.senderEmail || !settings.senderPassword

  const placeholders = useMemo(() => ({
    name: emailData.contactName || 'there',
    company: emailData.company || 'your team',
    fullName: profile.fullName || `${profile.firstName} ${profile.lastName}`.trim() || 'Your Name',
    skills: profile.skills || 'software engineering'
  }), [emailData.contactName, emailData.company, profile])

  useEffect(() => {
    if (!aiMenuOpen) return
    const handleClick = (event) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(event.target)) {
        setAiMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [aiMenuOpen])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(CUSTOM_EMAIL_TEMPLATES_KEY, JSON.stringify(customEmailTemplates))
    } catch (_) {
      // ignore write errors
    }
  }, [customEmailTemplates])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(USE_DEFAULT_EMAIL_TEMPLATES_KEY, JSON.stringify(useDefaultEmailTemplates))
    } catch (_) {
      // ignore write errors
    }
  }, [useDefaultEmailTemplates])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(CUSTOM_SUBJECT_TEMPLATES_KEY, JSON.stringify(customSubjectTemplates))
    } catch (_) {
      // ignore write errors
    }
  }, [customSubjectTemplates])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(USE_DEFAULT_SUBJECT_TEMPLATES_KEY, JSON.stringify(useDefaultSubjectTemplates))
    } catch (_) {
      // ignore write errors
    }
  }, [useDefaultSubjectTemplates])

  const emailTemplates = useMemo(() => {
    if (useDefaultEmailTemplates) {
      return customEmailTemplates.length ? [...DEFAULT_EMAIL_TEMPLATES, ...customEmailTemplates] : DEFAULT_EMAIL_TEMPLATES
    }
    return customEmailTemplates.length ? customEmailTemplates : DEFAULT_EMAIL_TEMPLATES
  }, [customEmailTemplates, useDefaultEmailTemplates])

  const subjectTemplates = useMemo(() => {
    if (useDefaultSubjectTemplates) {
      return customSubjectTemplates.length ? [...DEFAULT_SUBJECT_TEMPLATES, ...customSubjectTemplates] : DEFAULT_SUBJECT_TEMPLATES
    }
    return customSubjectTemplates.length ? customSubjectTemplates : DEFAULT_SUBJECT_TEMPLATES
  }, [customSubjectTemplates, useDefaultSubjectTemplates])

  const fillPlaceholders = (text = '') =>
    text
      .replace(/{{name}}/gi, placeholders.name)
      .replace(/{{company}}/gi, placeholders.company)
      .replace(/{{fullName}}/gi, placeholders.fullName)
      .replace(/{{skills}}/gi, placeholders.skills)

  const handleChange = (field, value) => setEmailData((prev) => ({ ...prev, [field]: value }))

  const applyEmailTemplate = (id) => {
    const template = emailTemplates.find((tpl) => tpl.id === id)
    if (!template) return
    setEmailData((prev) => ({ ...prev, message: template.content }))
    setSelectedTemplate(id)
    setStatus({ type: 'info', message: `${template.name} template applied.` })
  }

  const applySubjectTemplate = (id) => {
    const template = subjectTemplates.find((tpl) => tpl.id === id)
    if (!template) return
    setEmailData((prev) => ({ ...prev, subject: template.content }))
    setSelectedSubjectTemplate(id)
    setStatus({ type: 'info', message: `Subject set to “${template.name}”.` })
  }

  const handleAddEmailTemplate = () => {
    if (!newEmailTemplate.name.trim() || !newEmailTemplate.content.trim()) {
      setEmailTemplateError('Template name and content are required.')
      return
    }
    const template = {
      id: `custom-${Date.now()}`,
      name: newEmailTemplate.name.trim(),
      content: newEmailTemplate.content.trim(),
      isCustom: true
    }
    setCustomEmailTemplates((prev) => [...prev, template])
    setNewEmailTemplate({ name: '', content: '' })
    setEmailTemplateError('')
    setStatus({ type: 'success', message: 'Saved your custom template.' })
  }

  const handleDeleteEmailTemplate = (id) => {
    setCustomEmailTemplates((prev) => prev.filter((tpl) => tpl.id !== id))
    if (selectedTemplate === id) {
      setSelectedTemplate(null)
    }
  }

  const handleAddSubjectTemplate = () => {
    if (!newSubjectTemplate.name.trim() || !newSubjectTemplate.content.trim()) {
      setSubjectTemplateError('Subject label and content are required.')
      return
    }
    const template = {
      id: `custom-subject-${Date.now()}`,
      name: newSubjectTemplate.name.trim(),
      content: newSubjectTemplate.content.trim(),
      isCustom: true
    }
    setCustomSubjectTemplates((prev) => [...prev, template])
    setNewSubjectTemplate({ name: '', content: '' })
    setSubjectTemplateError('')
    setStatus({ type: 'success', message: 'Saved your custom subject.' })
  }

  const handleDeleteSubjectTemplate = (id) => {
    setCustomSubjectTemplates((prev) => prev.filter((tpl) => tpl.id !== id))
    if (selectedSubjectTemplate === id) {
      setSelectedSubjectTemplate(null)
    }
  }

  const handleEnhance = async (action = null) => {
    if (!settings.aiEnabled) {
      setStatus({ type: 'error', message: 'Enable AI in Settings to refine with Gemini.' })
      return
    }
    if (!settings.geminiApiKey) {
      setStatus({ type: 'error', message: 'Add your Gemini API key inside Settings first.' })
      return
    }

    const busyMessage = action?.busyMessage || 'Contacting Gemini for the best cold-email structure…'
    setIsEnhancing(true)
    setStatus({ type: 'progress', message: busyMessage })
    try {
      const response = await enhanceEmail({
        subject: emailData.subject,
        message: emailData.message,
        profile,
        settings,
        context: { company: placeholders.company, contactName: placeholders.name, tone: settings.tone },
        action: action?.id
      })
      setEmailData((prev) => ({ ...prev, subject: response.subject, message: response.message }))
      const successMessage = action?.successMessage || 'Gemini refined your cold email.'
      setStatus({ type: 'success', message: successMessage })
    } catch (error) {
      if (error?.fallback) {
        setEmailData((prev) => ({ ...prev, subject: error.fallback.subject, message: error.fallback.message }))
        setStatus({
          type: 'error',
          message: `${error.message || 'Gemini request failed.'} Loaded a simple fallback instead.`
        })
      } else {
        setStatus({ type: 'error', message: error.message || 'Gemini request failed. Keeping original content.' })
      }
    } finally {
      setIsEnhancing(false)
    }
  }

  const buildHtml = async (overrides = {}) => {
    const subject = overrides.subject ?? fillPlaceholders(emailData.subject)
    const message = overrides.message ?? fillPlaceholders(emailData.message)
    return ColdEmail({ subject, message, profile })
  }

  const openPreview = async () => {
    try {
      setIsPreviewing(true)
      const html = await buildHtml()
      setPreviewHtml(html)
      setStatus({ type: 'info', message: 'Preview ready.' })
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to render preview. ' + error.message })
    } finally {
      setIsPreviewing(false)
    }
  }

  const copyHtml = async () => {
    try {
      const html = await buildHtml()
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }) })
      ])
      setStatus({ type: 'success', message: 'Copied rich HTML to clipboard.' })
    } catch (error) {
      setStatus({ type: 'error', message: 'Copy failed. ' + error.message })
    }
  }

  const handleSend = async () => {
    if (!emailData.recipient || !emailData.subject || !emailData.message) {
      setStatus({ type: 'error', message: 'Recipient, subject, and message are required.' })
      return
    }
    if (!settings.senderEmail || !settings.senderPassword) {
      setStatus({ type: 'error', message: 'Add your SMTP email + app password inside Settings first.' })
      return
    }

    setIsSending(true)
    setStatus({ type: 'progress', message: 'Sending securely via SMTP…' })
    try {
      const subject = fillPlaceholders(emailData.subject)
      const message = fillPlaceholders(emailData.message)
      const html = await buildHtml({ subject, message })
      await sendDirectEmail({
        host: settings.smtpHost,
        port: settings.smtpPort,
        username: settings.senderEmail,
        password: settings.senderPassword,
        to: emailData.recipient,
        subject,
        html,
        text: message
      })
      setStatus({ type: 'success', message: 'Email sent directly. Check your Sent folder for a copy.' })
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Failed to send email. Double-check SMTP credentials and internet connection.'
      })
    } finally {
      setIsSending(false)
    }
  }

  const statusStyles = {
    success: 'border-green-200 bg-green-50 text-green-800 dark:border-green-900/40 dark:bg-green-500/10 dark:text-green-200',
    error: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-500/10 dark:text-red-200',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/40 dark:bg-indigo-500/10 dark:text-indigo-100',
    progress: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/40 dark:bg-blue-500/10 dark:text-blue-100',
    idle: 'border-gray-200 bg-gray-50 text-gray-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
  };

  const statusIcons = {
    success: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path d="M16.704 5.29a1 1 0 010 1.415l-7.2 7.2a1 1 0 01-1.414 0l-3-3A1 1 0 016.8 9.49l2.293 2.293 6.493-6.493a1 1 0 011.415 0z" />
      </svg>
    ),
    error: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l6.518 11.594c.75 1.335-.214 2.995-1.743 2.995H3.482c-1.53 0-2.493-1.66-1.743-2.995L8.257 3.1zm1.743 4.401a.75.75 0 00-.75.75v3.5a.75.75 0 001.5 0v-3.5a.75.75 0 00-.75-.75zm0 7a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
    ),
    info: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-9-3a1 1 0 112 0 1 1 0 01-2 0zm0 3a1 1 0 000 2v2a1 1 0 102 0v-2a1 1 0 10-2 0z" clipRule="evenodd" />
      </svg>
    ),
    progress: (
      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
      </svg>
    ),
    idle: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 3a7 7 0 100 14A7 7 0 0010 3zM9 5a1 1 0 012 0v4.382l2.447 2.447a1 1 0 01-1.414 1.414L9 10.618V5z" />
      </svg>
    )
  };

  const aiDisabled = !settings.aiEnabled || missingGeminiConfig || isEnhancing;

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        Send Cold Email
      </h2>

      {status.message && (
        <div
          className={`mb-4 flex items-start gap-2 rounded-xl border px-3 py-2 text-sm ${
            statusStyles[status.type] || statusStyles.info
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="mt-0.5">{statusIcons[status.type] || statusIcons.info}</span>
          <span>{status.message}</span>
        </div>
      )}

      {missingGeminiConfig && settings.aiEnabled && (
        <div
          className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-500/10 dark:text-amber-100"
          role="alert"
        >
          Add your Gemini API key inside Settings to unlock AI rewriting.
        </div>
      )}

      {missingSmtpConfig && (
        <div
          className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900/40 dark:bg-rose-500/10 dark:text-rose-100"
          role="alert"
        >
          Add your SMTP email + app password in Settings to send directly without Gmail.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Recipient *</label>
          <input
            type="email"
            value={emailData.recipient}
            onChange={(e) => handleChange('recipient', e.target.value)}
            placeholder="recruiter@example.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-md dark:bg-slate-800 dark:border-slate-700"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Contact Name</label>
          <input
            value={emailData.contactName}
            onChange={(e) => handleChange('contactName', e.target.value)}
            placeholder="Alex"
            className="w-full px-3 py-2 border border-gray-300 rounded-md dark:bg-slate-800 dark:border-slate-700"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Company</label>
          <input
            value={emailData.company}
            onChange={(e) => handleChange('company', e.target.value)}
            placeholder="Acme Inc"
            className="w-full px-3 py-2 border border-gray-300 rounded-md dark:bg-slate-800 dark:border-slate-700"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Subject *</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={emailData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md dark:bg-slate-800 dark:border-slate-700"
            />
            <button
              onClick={() => handleEnhance()}
              disabled={aiDisabled}
              className="px-3 py-2 rounded-md bg-purple-600 text-white shadow disabled:opacity-60 w-full sm:w-auto flex items-center justify-center gap-2"
            >
              {isEnhancing ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                  </svg>
                  Refining…
                </>
              ) : (
                'Gemini'
              )}
            </button>
          </div>
          <div className="mt-2">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Subject suggestions</p>
            <div className="mt-1 flex flex-wrap gap-2 rounded-md border border-transparent">
              {subjectTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => applySubjectTemplate(tpl.id)}
                  className={`px-2.5 py-1 text-xs rounded-full border transition ${
                    selectedSubjectTemplate === tpl.id
                      ? 'border-purple-500 text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-100'
                      : 'border-gray-200 text-gray-600 dark:border-slate-700 dark:text-gray-300'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Message *</label>
          <div className="flex flex-col sm:flex-row gap-2 mb-2 items-stretch">
            <textarea
              value={emailData.message}
              onChange={(e) => handleChange('message', e.target.value)}
              rows={8}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md dark:bg-slate-900 dark:border-slate-700"
            ></textarea>
            <div className="relative md:self-start" ref={aiMenuRef}>
              <button
                type="button"
                onClick={() => !aiDisabled && setAiMenuOpen((prev) => !prev)}
                disabled={aiDisabled}
                className="w-full md:w-10 h-10 bg-purple-600 text-white rounded-md flex items-center justify-center shadow disabled:opacity-60"
                aria-haspopup="menu"
                aria-expanded={aiMenuOpen}
              >
                {isEnhancing ? (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                  </svg>
                ) : (
                  'AI'
                )}
              </button>
              {aiMenuOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-64 rounded-xl border border-gray-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900 z-10">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-300 border-b border-gray-100 dark:border-slate-800">
                    AI quick actions
                  </div>
                  <div className="py-1">
                    {QUICK_AI_ACTIONS.map((action) => (
                      <button
                        key={action.id}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-500/10"
                        onClick={() => {
                          setAiMenuOpen(false)
                          handleEnhance(action)
                        }}
                      >
                        <div className="font-medium">{action.label}</div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{action.helper}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Use placeholders like <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-slate-800">{'{{name}}'}</code>,{' '}
            <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-slate-800">{'{{company}}'}</code>,{' '}
            <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-slate-800">{'{{fullName}}'}</code>,{' '}
            <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-slate-800">{'{{skills}}'}</code> to personalize automatically.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Body templates</label>
          <div className="flex flex-wrap gap-2 pb-2">
            {emailTemplates.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => applyEmailTemplate(tpl.id)}
                className={`px-3 py-1 text-xs rounded-full border transition ${
                  selectedTemplate === tpl.id
                    ? 'border-indigo-500 text-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 dark:text-indigo-100'
                    : 'border-gray-200 text-gray-600 dark:border-slate-700 dark:text-gray-300'
                }`}
              >
                {tpl.name}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">Manage templates</p>
                <span className="text-xs text-gray-500 dark:text-gray-400">Save your own outreach and toggle defaults off anytime.</span>
              </div>
              <button
                type="button"
                onClick={() => setManageTemplatesOpen((prev) => !prev)}
                className="self-start rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
              >
                {manageTemplatesOpen ? 'Hide manager' : 'Open manager'}
              </button>
            </div>
            {manageTemplatesOpen && (
              <div className="mt-3 space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
                  <div>
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-200">Include built-in body templates</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Turn off to use only your own set.</p>
                  </div>
                  <label className="inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={useDefaultEmailTemplates}
                      onChange={(e) => setUseDefaultEmailTemplates(e.target.checked)}
                    />
                    <span className="peer relative inline-flex h-6 w-11 items-center rounded-full bg-gray-300 transition peer-checked:bg-indigo-500 dark:bg-slate-700">
                      <span className="absolute left-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5"></span>
                    </span>
                  </label>
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Template name</label>
                    <input
                      value={newEmailTemplate.name}
                      onChange={(e) => setNewEmailTemplate((prev) => ({ ...prev, name: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      placeholder="e.g., Loom follow-up"
                    />
                  </div>
                  <textarea
                    value={newEmailTemplate.content}
                    onChange={(e) => setNewEmailTemplate((prev) => ({ ...prev, content: e.target.value }))}
                    rows={4}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    placeholder="Paste the outreach body here. Use {{name}}, {{company}}, {{skills}}, {{fullName}} placeholders."
                  ></textarea>
                  {emailTemplateError && <p className="text-xs text-rose-500">{emailTemplateError}</p>}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleAddEmailTemplate}
                      className="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      Save template
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewEmailTemplate({ name: '', content: '' })
                        setEmailTemplateError('')
                      }}
                      className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:border-gray-400 dark:border-slate-700 dark:text-gray-200"
                    >
                      Reset form
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-300 mb-2">Your templates ({customEmailTemplates.length})</p>
                  {customEmailTemplates.length === 0 ? (
                    <p className="text-xs text-gray-500 dark:text-gray-400">No custom templates yet. Add one above to replace the defaults.</p>
                  ) : (
                    <ul className="space-y-2">
                      {customEmailTemplates.map((tpl) => (
                        <li key={tpl.id} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-800">
                          <span className="font-medium text-gray-700 dark:text-gray-200">{tpl.name}</span>
                          <button
                            type="button"
                            className="text-xs text-rose-500 hover:text-rose-600"
                            onClick={() => handleDeleteEmailTemplate(tpl.id)}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-4 border-t border-dashed border-gray-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">Subject suggestions</p>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Pre-save hooks for the subject line.</span>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={useDefaultSubjectTemplates}
                        onChange={(e) => setUseDefaultSubjectTemplates(e.target.checked)}
                      />
                      <span className="peer relative inline-flex h-6 w-11 items-center rounded-full bg-gray-300 transition peer-checked:bg-purple-500 dark:bg-slate-700">
                        <span className="absolute left-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5"></span>
                      </span>
                    </label>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Subject label</label>
                    <input
                      value={newSubjectTemplate.name}
                      onChange={(e) => setNewSubjectTemplate((prev) => ({ ...prev, name: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      placeholder="e.g., Referral ask"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Subject line</label>
                    <input
                      value={newSubjectTemplate.content}
                      onChange={(e) => setNewSubjectTemplate((prev) => ({ ...prev, content: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      placeholder="e.g., Built {{project}} — curious about {{company}}"
                    />
                  </div>
                  {subjectTemplateError && <p className="text-xs text-rose-500">{subjectTemplateError}</p>}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleAddSubjectTemplate}
                      className="flex-1 rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                    >
                      Save subject
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewSubjectTemplate({ name: '', content: '' })
                        setSubjectTemplateError('')
                      }}
                      className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:border-gray-400 dark:border-slate-700 dark:text-gray-200"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-300 mb-2">Your subjects ({customSubjectTemplates.length})</p>
                    {customSubjectTemplates.length === 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400">No saved subject lines yet.</p>
                    ) : (
                      <ul className="space-y-2">
                        {customSubjectTemplates.map((tpl) => (
                          <li key={tpl.id} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-800">
                            <span className="font-medium text-gray-700 dark:text-gray-200">{tpl.name}</span>
                            <button
                              type="button"
                              className="text-xs text-rose-500 hover:text-rose-600"
                              onClick={() => handleDeleteSubjectTemplate(tpl.id)}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <button
          onClick={openPreview}
          disabled={isPreviewing}
          className="w-full sm:flex-1 py-2 rounded-md border border-gray-300 text-gray-700 dark:border-slate-700 dark:text-gray-100"
        >
          {isPreviewing ? 'Rendering…' : 'Preview HTML'}
        </button>
        <button
          onClick={copyHtml}
          className="w-full sm:w-auto px-4 py-2 rounded-md border border-gray-300 text-gray-700 dark:border-slate-700 dark:text-gray-100"
        >
          Copy HTML
        </button>
      </div>

      <button
        onClick={handleSend}
        disabled={isSending}
        className={`w-full py-2 rounded-md shadow ${
          isSending ? 'bg-gray-400 cursor-not-allowed text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        {isSending ? 'Sending…' : 'Send directly'}
      </button>

      {previewHtml && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 flex items-center justify-center"
          onClick={() => setPreviewHtml('')}
        >
          <div
            className="bg-white dark:bg-slate-900 dark:text-slate-100 max-w-2xl w-full max-h-[80vh] overflow-y-auto rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Preview</h3>
              <button onClick={() => setPreviewHtml('')} className="text-sm text-gray-500 dark:text-gray-300">
                Close
              </button>
            </div>
            <div className="border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900" dangerouslySetInnerHTML={{ __html: previewHtml }}></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmailComposer
