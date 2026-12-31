export async function downloadPrivateDocument(bucket: string, path: string) {
  const response = await fetch('/api/team/document', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucket, path }), cache: 'no-store',
  })
  if (!response.ok || response.headers.get('content-type') !== 'application/pdf') throw Error('Document unavailable')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(await response.blob())
  link.download = 'MadrasTrails-document.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
