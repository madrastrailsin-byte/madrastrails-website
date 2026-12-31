export function itineraryBullets(value: string | string[]) {
  return (Array.isArray(value) ? value.join('\n') : value)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(line => line.trim()
      .replace(/^(?:(?:[•●▪◦‣✓✔–—*]|\d+[.)]|-)\s+)+/, '')
      .trim())
    .filter(Boolean)
}
