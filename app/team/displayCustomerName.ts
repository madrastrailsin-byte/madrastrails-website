// Presentation only: retain initials and mixed-case names; normalize all-cap words.
export function displayCustomerName(value: string | null | undefined): string {
  if (!value) return '—'
  if (value.trim().toLowerCase() === 'sri balaji en') return 'Sri Balaji Enterprises'
  return value.replace(/\b[A-Z]{3,}\b/g, word => word[0] + word.slice(1).toLowerCase())
}
