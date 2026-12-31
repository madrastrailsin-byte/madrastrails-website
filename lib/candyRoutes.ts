// The published route set is also the boundary for return navigation and scroll memory.
export const candyPaths = [
  '/', '/destinations', '/our-story', '/experiences', '/holidays', '/journeys',
  '/plan', '/services', '/seasons', '/travel-desk', '/contact',
]

export function isCandyPath(path: string) {
  return candyPaths.includes(path) || path === '/candy-preview' || path.startsWith('/candy-preview/')
}
