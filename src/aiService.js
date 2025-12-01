const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const GEMINI_EMAIL_SYSTEM_PROMPT = `You are JobConnect Pro's AI recruiter copywriter. Improve cold outreach by making it concise, confident, metric-driven, and tailored to the provided company/contact context while keeping placeholders intact. Return JSON or clear text exactly as requested.`;
const GEMINI_RESUME_SYSTEM_PROMPT = `You are JobConnect Pro's resume parsing analyst. Extract structured candidate data faithfully, avoid inventing facts, and always return strict JSON with the requested fields.`;

const AI_ACTION_PROMPTS = {
  rewrite: ({ tone }) => `Rewrite the cold email so it feels ${tone} yet confident, highlighting value and keeping the CTA clear.`,
  tighten: ({ tone }) =>
    `Condense the cold email to roughly 120 words or fewer, strip filler, keep the CTA strong, and maintain a ${tone} tone.`,
  personalize: ({ tone, context }) =>
    `Personalize the first 1-2 paragraphs around ${context.company || 'the company'} and ${context.contactName || 'the contact'}, referencing their current needs when possible. Keep it ${tone}.`,
  metrics: ({ tone, profile }) =>
    `Infuse the outreach with quantified wins pulled from the candidate profile (${profile?.skills || 'their skills'}), weaving at least two specific metrics while staying ${tone}.`,
  followup: ({ tone }) =>
    `Rewrite the email as a light follow-up referencing a previous note, sounding ${tone} but friendly, and include a soft CTA.`
};

const fallbackRewrite = (subject, message, profile) => ({
  subject: subject ? `Refined: ${subject}` : "Let's Discuss Potential Opportunities",
  message: message || `Hi {{name}},\n\nI'd love to connect regarding opportunities at {{company}}.\n\nBest,\n${profile.fullName || `${profile.firstName} ${profile.lastName}`}`,
});

const PROFILE_FIELDS = [
  'firstName',
  'lastName',
  'fullName',
  'email',
  'phone',
  'address',
  'city',
  'state',
  'zipCode',
  'country',
  'linkedInUrl',
  'portfolioUrl',
  'skills'
];

async function callGemini({ prompt, settings, generationConfig = {}, systemPrompt }) {
  if (!settings?.geminiApiKey) {
    throw new Error('Missing Gemini API key.');
  }

  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-goog-api-key': settings.geminiApiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        role: 'system',
        parts: [{ text: systemPrompt || GEMINI_EMAIL_SYSTEM_PROMPT }],
      },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 512,
        ...(generationConfig || {}),
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    let detail = '';
    try {
      const parsed = JSON.parse(errorText);
      detail = parsed?.error?.message || '';
    } catch (_) {
      detail = errorText;
    }
    throw new Error(detail || `Gemini request failed (${response.status})`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('\n').trim();
  if (!text) {
    throw new Error('Empty Gemini response');
  }
  return text;
}

function coerceProfileFields(parsed = {}) {
  const cleaned = {};
  PROFILE_FIELDS.forEach((field) => {
    const value = parsed[field];
    if (value === undefined || value === null) return;
    if (Array.isArray(value) && field === 'skills') {
      const flattened = value.filter(Boolean).join(', ');
      if (flattened) cleaned[field] = flattened;
      return;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) cleaned[field] = trimmed;
    }
  });
  if (!cleaned.fullName && cleaned.firstName && cleaned.lastName) {
    cleaned.fullName = `${cleaned.firstName} ${cleaned.lastName}`.trim();
  }
  return cleaned;
}

export async function enhanceEmail({ subject, message, profile, settings, context = {}, action = 'rewrite' }) {
  if (!settings?.aiEnabled) {
    return { subject, message };
  }

  if (!settings?.geminiApiKey) {
    return fallbackRewrite(subject, message, profile);
  }

  const tone = settings.tone || 'professional';
  const promptBuilder = AI_ACTION_PROMPTS[action] || AI_ACTION_PROMPTS.rewrite;
  const goal = promptBuilder({ tone, context, profile });
  const contextBlock = `Company: ${context.company || 'Unknown'}
Contact: ${context.contactName || 'Prospect'}
Tone: ${tone}`;

  const prompt = `You are an expert recruiter outreach assistant. ${goal}
Return ONLY JSON with keys "subject" and "body".
${contextBlock}
Subject: ${subject}
Body: ${message}
Candidate: ${profile.fullName || profile.firstName || 'Applicant'} (${profile.skills || 'skills not provided'}).`;

  try {
    const text = await callGemini({ prompt, settings, systemPrompt: GEMINI_EMAIL_SYSTEM_PROMPT });

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (_) {
      // try to extract JSON chunk
      const match = text.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    }

    if (parsed?.subject || parsed?.body) {
      return {
        subject: parsed.subject || subject,
        message: parsed.body || message,
      };
    }

    return {
      subject: text.split('\n')[0] || subject,
      message: text,
    };
  } catch (err) {
    console.warn('Gemini enhancement failed', err);
    const fallback = fallbackRewrite(subject, message, profile);
    const enhancedError = err instanceof Error ? err : new Error('Gemini request failed.');
    enhancedError.fallback = fallback;
    throw enhancedError;
  }
}

export async function parseResumeWithAI({ resumeText, settings }) {
  if (!settings?.aiEnabled) {
    throw new Error('Enable AI enhancements in Settings to parse resumes automatically.');
  }
  if (!settings?.geminiApiKey) {
    throw new Error('Add your Gemini API key inside Settings before parsing resumes.');
  }
  if (!resumeText?.trim()) {
    throw new Error('Resume file appears to be empty.');
  }

  const truncated = resumeText.slice(0, 6000);
  const prompt = `You are an ATS resume parsing assistant. Read the resume text between triple quotes and return ONLY JSON with these fields:
{
  "firstName": string | null,
  "lastName": string | null,
  "fullName": string | null,
  "email": string | null,
  "phone": string | null,
  "address": string | null,
  "city": string | null,
  "state": string | null,
  "zipCode": string | null,
  "country": string | null,
  "linkedInUrl": string | null,
  "portfolioUrl": string | null,
  "skills": string | string[] | null
}
If a field is missing, use null. Never include commentary. Resume:\n"""\n${truncated}\n"""`;

  const text = await callGemini({
    prompt,
    settings,
    generationConfig: { temperature: 0.2, maxOutputTokens: 768 },
    systemPrompt: GEMINI_RESUME_SYSTEM_PROMPT,
  });

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (_) {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]);
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Gemini returned an unexpected format.');
  }

  const cleaned = coerceProfileFields(parsed);
  if (Object.keys(cleaned).length === 0) {
    throw new Error('Gemini could not extract structured fields from this resume.');
  }
  return cleaned;
}
