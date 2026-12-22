export type Match<T> = { value: T; params: Record<string, string> }

/** Сопоставляет путь с шаблонами в стиле Next.js: /[storeId]/products/[productId]. */
export function matchRoute<T>(routes: [string, T][], path: string): Match<T> | null {
  const parts = path.split('/').filter(Boolean)
  for (const [pattern, value] of routes) {
    const want = pattern.split('/').filter(Boolean)
    if (want.length !== parts.length) continue
    const params: Record<string, string> = {}
    if (want.every((w, i) => (w.startsWith('[') ? ((params[w.slice(1, -1)] = decodeURIComponent(parts[i])), true) : w === parts[i]))) return { value, params }
  }
  return null
}
