const SMTP_JS_ENDPOINT = 'https://smtpjs.com/v3/smtpjs.aspx?';

const buildPayload = ({ host, port, username, password, to, subject, html, text }) => ({
  Host: host || 'smtp.gmail.com',
  Port: port || 587,
  Username: username,
  Password: password,
  To: to,
  From: username,
  Subject: subject,
  Body: html,
  BodyType: 'html',
  AlternativeBody: text,
});

export async function sendDirectEmail(options) {
  if (!options?.username || !options?.password) {
    throw new Error('Missing SMTP email or app password. Update Settings > Outbound Email.');
  }
  if (!options?.to) {
    throw new Error('Recipient email is required.');
  }

  const payload = buildPayload(options);

  let response;
  try {
    response = await fetch(SMTP_JS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (networkError) {
    throw new Error('Could not reach SMTP service. Check your internet connection or allowlist smtpjs.com.');
  }

  const text = await response.text();
  if (!response.ok || !text.toLowerCase().includes('ok')) {
    throw new Error(text || `SMTP service returned ${response.status}. Verify credentials and try again.`);
  }
  return text;
}
