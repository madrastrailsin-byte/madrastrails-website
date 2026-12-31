export default function StructuredData({ data }: { data: Record<string, unknown> }) {
  // Escape `<` so JSON payloads can never break out of the enclosing <script> tag.
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}
