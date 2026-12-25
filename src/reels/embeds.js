// The same choice the cookie bar on the home page stores: allowed, refused, or not asked yet.
const KEY = 'tsg_consent_v1'
export function embeds() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    return typeof v?.media === 'boolean' ? v.media : undefined
  } catch {
    return undefined
  }
}
export function allowEmbeds() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ media: true, at: new Date().toISOString() }))
  } catch {
    // private mode: it plays this once and asks again next time
  }
}
