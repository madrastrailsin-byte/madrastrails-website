export function parseKeyring(
  active: string | undefined,
  raw: string | undefined
) {
  try {
    if (!active || !raw) throw new Error()
    const parsed: unknown = JSON.parse(raw)

    if (!parsed || typeof parsed !== 'object' ||
        Array.isArray(parsed)) throw new Error()

    const keys = new Map<string, Buffer>()

    for (const [id, value] of Object.entries(parsed)) {
      if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id) ||
          typeof value !== 'string') throw new Error()

      const key = Buffer.from(value, 'base64url')

      if (key.length !== 32 ||
          key.toString('base64url') !== value)
        throw new Error()

      keys.set(id, key)
    }

    const current = keys.get(active)
    if (!current) throw new Error()

    return {
      active,
      current,
      resolve: (id: string) => keys.get(id)
    }
  } catch {
    throw new Error('Invalid CRM encryption configuration')
  }
}
