// Capture the displayed layout, including the actual SVG paths and the locally served Next font.
async function inlineAsset(url: string) {
  if (url.startsWith('data:image/png;base64,')) return url
  const resource = new URL(url, location.href)
  if (resource.origin !== location.origin) throw Error('Unexpected asset origin')
  const response = await fetch(resource)
  if (!response.ok) throw Error('Asset unavailable')
  const blob = await response.blob()
  return new Promise<string>((resolve,reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

async function bankFonts(card: HTMLElement) {
  const family = getComputedStyle(card).fontFamily.split(',')[0].replace(/['"]/g,'').trim()
  if (!/catamaran/i.test(family)) throw Error('Missing Catamaran')
  const weights = new Set([card,...card.querySelectorAll('*')].map(el => getComputedStyle(el).fontWeight))
  const text = card.textContent || 'MadrasTrails'
  const loaded = await Promise.all([...weights].map(w => document.fonts.load(w + ' 16px "'+family+'"',text)))
  if (loaded.some(f => !f.length)) throw Error('Font unavailable')
  await document.fonts.ready
  const faces: Promise<string>[] = []
  const files = new Map<string,Promise<string>>()
  for (const sheet of document.styleSheets) {
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) continue
      const name = rule.style.fontFamily.replace(/['"]/g,'')
      if (name !== family || !weights.has(rule.style.fontWeight)) continue
      const match = rule.cssText.match(/url\(["']?([^"')]+)["']?\)/)
      if (!match) continue
      const url = new URL(match[1], sheet.href || document.baseURI).href
      if (!files.has(url)) files.set(url,inlineAsset(url))
      faces.push(files.get(url)!.then(data => rule.cssText.replace(match[0],'url("'+data+'")')))
    }
  }
  if (!faces.length) throw Error('No embeddable fonts')
  return (await Promise.all(faces)).join('\n')
}

export async function exportBank(card: HTMLElement) {
  const fonts = await bankFonts(card)
  await Promise.all([...card.querySelectorAll('img')].map(img=>img.decode()))
  const {width,height} = card.getBoundingClientRect()
  const clone = card.cloneNode(true) as HTMLElement
  const originals = [card,...card.querySelectorAll('*')]
  const elements = [clone,...clone.querySelectorAll('*')]
  elements.forEach((el,i) => {
    const style = getComputedStyle(originals[i])
    const dest = (el as HTMLElement).style
    for (const key of style) {
      if (/^(background|position|isolation|z-index|top|right|bottom|left|opacity|filter|box-shadow|box-sizing|border|padding|margin|display|gap|row-gap|column-gap|grid-template|flex|align-|justify-|width|height|max-width|min-width|color|font|line-height|letter-spacing|text-|white-space|overflow|object-fit|fill|stroke|aspect-ratio|vertical-align)/.test(key))
        dest.setProperty(key,style.getPropertyValue(key))
    }
  })
  await Promise.all([...clone.querySelectorAll('img')].map(async img => {
    img.src = await inlineAsset(img.src)
  }))

  clone.style.margin = '0'
  clone.style.width = width + 'px'
  clone.style.height = height + 'px'
  clone.style.maxWidth = 'none'




  clone.style.margin = '0'
  clone.style.width = width + 'px'
  clone.style.height = height + 'px'
  clone.style.maxWidth = 'none'

  const watermark = document.createElement('img')
  watermark.src = await inlineAsset(
    '/images/experiences/madrastrails-m-icon.png'
  )

  Object.assign(watermark.style, {
    position: 'absolute',
    width: '78%',
    height: '120%',
    left: '-32%',
    top: '-10%',
    objectFit: 'contain',
    filter: 'brightness(0) invert(1)',
    opacity: '0.065',
    zIndex: '-1',
    pointerEvents: 'none'
  })

  clone.prepend(watermark)

  const scale = 4


  const xml = new XMLSerializer().serializeToString(clone)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(width*scale)}" height="${Math.ceil(height*scale)}" viewBox="0 0 ${width} ${height}"><style>${fonts}</style><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`
  const image = new Image()
  image.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d')
  if (!context || !canvas.width) throw Error('Cannot export card')
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.save()
  context.beginPath()
  const radius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 16
  context.roundRect(0, 0, canvas.width, canvas.height, radius * scale)
  context.clip()
  context.drawImage(image,0,0)
  context.restore()
  const png = await new Promise<Blob>((resolve,reject) => canvas.toBlob(b=>b?resolve(b):reject(),'image/png'))
  const link = document.createElement('a')
  link.download = 'MadrasTrails-bank-details.png'
  link.href = URL.createObjectURL(png)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
