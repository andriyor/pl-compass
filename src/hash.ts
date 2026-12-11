// "Separate terminal or the IDE’s?" -> "separate-terminal-or-the-ides"
export const slug = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Links are #tab/section: the tab picks the page, the section is scrolled to.
export const parseHash = (h = location.hash) => {
  const [tab = '', section = ''] = h.slice(1).split('/')
  return { tab, section }
}
