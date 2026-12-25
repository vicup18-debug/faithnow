const VIDEO_ID = /^[\w-]{11}$/

/**
 * YouTube refuses to load its normal share/watch pages inside an iframe.
 * Convert any YouTube link to its /embed/ form; leave other URLs alone.
 */
export function toEmbedUrl(url: string): string {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return url
  }

  const host = parsed.hostname.replace(/^(www|m)\./, '')
  const parts = parsed.pathname.split('/').filter(Boolean)
  let id: string | null | undefined

  if (host === 'youtu.be') {
    id = parts[0]
  } else if (host === 'youtube.com') {
    if (parts[0] === 'watch') id = parsed.searchParams.get('v')
    else if (['live', 'shorts', 'embed'].includes(parts[0] ?? '')) id = parts[1]
  }

  return id && VIDEO_ID.test(id) ? `https://www.youtube.com/embed/${id}` : url
}
