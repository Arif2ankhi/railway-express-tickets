const BASE = "https://railconnect.invalid"

/**
 * Accepts only same-origin absolute paths. Rejects backslashes and encoded
 * backslashes because browsers normalise "/\host" to "//host" (open redirect).
 */
export function safeNextPath(value?: string) {
  if (!value) return undefined
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return undefined
  if (/%5c|%00/i.test(value)) return undefined
  if (!value.startsWith("/") || value.startsWith("//")) return undefined

  try {
    const url = new URL(value, BASE)
    if (url.origin !== BASE) return undefined
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return undefined
  }
}
