export function safeNextPath(value?: string) {
  if (!value) return undefined
  if (!value.startsWith("/") || value.startsWith("//")) return undefined
  return value
}
