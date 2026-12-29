// Links product images to a colour without a database migration.
// Stored as reserved entries in Product.tags: "imgcolor:<color>|<imageUrl>".
// These tags are hidden from the admin tags field and never shown in the store.
const PREFIX = 'imgcolor:'

export const isImageColorTag = (t: string) => typeof t === 'string' && t.startsWith(PREFIX)

/** image URL -> colour (lowercase) */
export function readImageColors(tags: string[] = []): Record<string, string> {
  const map: Record<string, string> = {}
  for (const t of tags) {
    if (!isImageColorTag(t)) continue
    const rest = t.slice(PREFIX.length)
    const bar = rest.indexOf('|')
    if (bar <= 0) continue
    map[rest.slice(bar + 1)] = rest.slice(0, bar).toLowerCase()
  }
  return map
}

export function writeImageColors(map: Record<string, string>, images: string[]): string[] {
  return images
    .filter((url) => url && map[url])
    .map((url) => `${PREFIX}${map[url].toLowerCase()}|${url}`)
}

/** Index of the first image for a colour: tagged image first, then a filename that names the colour. */
export function imageIndexForColor(images: string[], tags: string[] = [], color: string): number {
  if (!color) return -1
  const c = color.toLowerCase()
  const map = readImageColors(tags)
  const tagged = images.findIndex((url) => map[url] === c)
  if (tagged >= 0) return tagged
  const re = new RegExp(`(^|[^a-z])${c.replace(/[^a-z0-9]/g, '')}([^a-z]|$)`, 'i')
  return images.findIndex((url) => {
    if (map[url]) return false // tagged for a different colour
    const file = decodeURIComponent(url.split('?')[0].split('/').pop() || '')
    return re.test(file)
  })
}
