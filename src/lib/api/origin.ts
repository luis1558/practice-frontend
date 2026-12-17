/** Origin of a URL (for `<link rel="preconnect">`), or `undefined` when it is not a valid URL. */
export function originOf(url: string | undefined): string | undefined {
  if (!url) return undefined
  try {
    return new URL(url).origin
  } catch {
    return undefined
  }
}
