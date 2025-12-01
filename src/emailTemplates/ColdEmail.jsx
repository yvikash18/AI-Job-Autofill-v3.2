const escapeHtml = (value = '') =>
  value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;'
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '"':
        return '&quot;'
      case "'":
        return '&#39;'
      default:
        return char
    }
  })

const buildContactLine = (profile = {}) => {
  const parts = [profile.fullName, profile.email, profile.phone].filter(Boolean)
  return parts.length ? escapeHtml(parts.join(' · ')) : ''
}

const ColdEmail = ({ subject = 'Opportunity Discussion', message = '', profile = {} }) => {
  const safeSubject = escapeHtml(subject)
  const safeMessage = escapeHtml(message)
  const contactLine = buildContactLine(profile)
  const linkedInLine = profile.linkedInUrl ? `<p style="color:#6b7280;font-size:13px;margin:4px 0 0 0;">LinkedIn: ${escapeHtml(profile.linkedInUrl)}</p>` : ''

  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
      <title>${safeSubject}</title>
    </head>
    <body style="margin:0;padding:24px;background-color:#f5f7fb;font-family:Inter,Arial,sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tbody>
          <tr>
            <td>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background-color:#ffffff;border-radius:16px;padding:32px;box-shadow:0 20px 40px rgba(15,23,42,0.08);">
                <tbody>
                  <tr>
                    <td>
                      <h1 style="margin:0 0 12px 0;color:#111827;font-size:22px;font-weight:600;">${safeSubject}</h1>
                      <p style="margin:0;color:#374151;font-size:15px;line-height:24px;white-space:pre-line;">${safeMessage}</p>
                      <div style="margin-top:28px;">
                        ${contactLine ? `<p style="margin:0;color:#6b7280;font-size:13px;line-height:20px;">${contactLine}</p>` : ''}
                        ${linkedInLine}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </body>
  </html>`
}

export default ColdEmail
