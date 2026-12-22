export const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
] as const

export type SectionId = (typeof sections)[number]['id']

export function sectionFromHash() {
  return sections.find(({ id }) => window.location.hash === `#${id}`)?.id
}
