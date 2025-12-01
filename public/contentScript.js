const PROFILE_FIELD_PATTERNS = [
  { key: 'fullName', patterns: ['full name', 'applicant name', 'name'] },
  { key: 'firstName', patterns: ['first name', 'given name'] },
  { key: 'lastName', patterns: ['last name', 'surname', 'family name'] },
  { key: 'email', patterns: ['email', 'e-mail'] },
  { key: 'phone', patterns: ['phone', 'mobile', 'telephone'] },
  { key: 'address', patterns: ['address', 'street'] },
  { key: 'city', patterns: ['city', 'town'] },
  { key: 'state', patterns: ['state', 'province', 'region'] },
  { key: 'zipCode', patterns: ['zip', 'postal'] },
  { key: 'country', patterns: ['country'] },
  { key: 'linkedInUrl', patterns: ['linkedin'] },
  { key: 'portfolioUrl', patterns: ['website', 'portfolio', 'github'] },
  { key: 'skills', patterns: ['skills', 'summary', 'about you'] }
]

const getFieldDescriptor = (element) => {
  const descriptors = []
  if (element.id) descriptors.push(element.id)
  if (element.name) descriptors.push(element.name)
  if (element.placeholder) descriptors.push(element.placeholder)
  if (element.getAttribute('aria-label')) descriptors.push(element.getAttribute('aria-label'))
  if (element.labels && element.labels.length) {
    element.labels.forEach((label) => {
      if (label?.innerText) descriptors.push(label.innerText)
    })
  }
  const parentLabel = element.closest('label')
  if (parentLabel?.innerText) descriptors.push(parentLabel.innerText)
  return descriptors.join(' ').toLowerCase()
}

const pickProfileValue = (profile, key) => {
  const safeProfile = profile || {}
  switch (key) {
    case 'fullName':
      return safeProfile.fullName || `${safeProfile.firstName || ''} ${safeProfile.lastName || ''}`.trim()
    case 'firstName':
    case 'lastName':
    case 'email':
    case 'phone':
    case 'address':
    case 'city':
    case 'state':
    case 'zipCode':
    case 'country':
    case 'linkedInUrl':
    case 'portfolioUrl':
    case 'skills':
      return safeProfile[key] || ''
    default:
      return ''
  }
}

const fillElementValue = (element, value) => {
  if (!value) return false
  if (element.tagName === 'SELECT') {
    const options = Array.from(element.options)
    const match = options.find((option) => option.textContent?.toLowerCase().includes(value.toLowerCase()) || option.value?.toLowerCase().includes(value.toLowerCase()))
    if (match) {
      element.value = match.value
      element.dispatchEvent(new Event('change', { bubbles: true }))
      return true
    }
    return false
  }
  element.value = value
  element.dispatchEvent(new Event('input', { bubbles: true }))
  element.dispatchEvent(new Event('change', { bubbles: true }))
  return true
}

const attemptAutofill = (profile = {}) => {
  let filledCount = 0
  const inputs = document.querySelectorAll('input, textarea, select')

  inputs.forEach((element) => {
    const type = element.getAttribute('type')?.toLowerCase()
    if (type === 'hidden' || element.disabled) return

    const descriptor = getFieldDescriptor(element)
    if (!descriptor) return

    for (const mapping of PROFILE_FIELD_PATTERNS) {
      if (!mapping.patterns.some((pattern) => descriptor.includes(pattern))) continue
      const value = pickProfileValue(profile, mapping.key)
      if (value && fillElementValue(element, value)) {
        filledCount += 1
        break
      }
    }
  })

  return filledCount
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'JOBCONNECT_AUTOFILL') return

  const filled = attemptAutofill(message.payload?.profile)
  sendResponse({ success: filled > 0, filled })
})
