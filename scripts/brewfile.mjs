// Parses a Brewfile into sections ("# ---- Title ----" banners) and groups ("# group" lines).
// Comments are only read to drop work-only tools ("for work"); they never reach the site.
// Commented-out entries, taps and VS Code extensions are skipped.
export function parseBrewfile(text) {
  const sections = []
  let section = null
  let group = null
  let banner = false
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (/^# -{10,}$/.test(line)) { banner = !banner; continue }
    if (banner && line.startsWith('# ')) {
      section = { title: line.slice(2).trim(), groups: [] }
      sections.push(section)
      group = null
      continue
    }
    if (!section) continue
    if (/^# [a-z][a-z ,&-]*$/.test(line)) { group = { title: line.slice(2), items: [] }; section.groups.push(group); continue }
    const m = line.match(/^(brew|cask|mas) "([^"]+)"(?:,\s*id:\s*(\d+))?[^#]*(?:#\s*(.*))?$/)
    if (!m) continue
    const [, kind, value, masId, comment = ''] = m
    if (/\bfor work\b/i.test(comment)) continue
    if (!group) { group = { title: '', items: [] }; section.groups.push(group) }
    group.items.push(kind === 'mas' ? { kind, id: `mas-${masId}`, name: value } : { kind, id: value.split('/').pop() })
  }
  for (const s of sections) s.groups = s.groups.filter((g) => g.items.length)
  return sections.filter((s) => s.groups.length)
}
