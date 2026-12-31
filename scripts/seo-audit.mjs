#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const urlArg = args.find(a => a.startsWith('--url='))
const ORIGIN = urlArg ? urlArg.slice(6).replace(/\/$/, '') : 'https://www.madrastrails.in'
const localMode = args.includes('--local')

const ROUTES = [
  '/',
  '/destinations',
  '/journeys',
  '/holidays',
  '/experiences',
  '/services',
  '/seasons',
  '/travel-desk',
  '/plan',
  '/our-story',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cancellation-and-refund-policy',
  '/destinations?country=japan',
  '/journeys?journey=CAT-0',
  '/holidays?style=family',
  '/experiences?experience=wild',
  '/services?service=visas',
  '/seasons?quarter=2',
  '/travel-desk?tool=forex',
]

function extract(html, re) {
  const m = html.match(re)
  return m ? m[1].trim() : null
}

function validateSitemapXml(xml, robotsTxt) {
  const errors = []
  if (!xml.includes('<?xml version="1.0" encoding="UTF-8"?>')) errors.push('Missing XML declaration')
  if (!xml.includes('<urlset')) errors.push('Missing <urlset>')
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  const images = [...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m => m[1])
  const videos = [...xml.matchAll(/<video:content_loc>([^<]+)<\/video:content_loc>/g)].map(m => m[1])
  const seen = new Set()
  for (const u of urls) {
    if (seen.has(u)) errors.push(`Duplicate sitemap URL: ${u}`)
    seen.add(u)
    if (/[&<>"']/.test(u)) errors.push(`Unescaped XML character in URL: ${u}`)
    if (/\/(?:team|api|itinerary|candy-preview|our-story\/preview|plan\/atelier)(?:\/|\?|$)/.test(u)) {
      errors.push(`Private URL leaked in sitemap: ${u}`)
    }
  }
  for (const asset of new Set([...images, ...videos])) {
    const rel = asset.replace(/^https?:\/\/[^/]+/, '')
    if (/\/images\/(?:team|archive)\/|bank-qr|invoice-logo|itinerary-watermark|itinerary-default-cover|\/placeholder/.test(rel)) {
      errors.push(`Internal asset leaked in sitemap: ${rel}`)
    }
    if (fs.existsSync('public') && !fs.existsSync(path.join('public', rel))) {
      errors.push(`Missing sitemap media file: ${rel}`)
    }
  }
  if (!robotsTxt.includes('Sitemap: https://www.madrastrails.in/sitemap.xml')) {
    errors.push('robots.txt missing production Sitemap directive')
  }
  if (!robotsTxt.includes('Disallow: /team')) errors.push('robots.txt missing /team disallow')
  if (!robotsTxt.includes('Disallow: /api/')) errors.push('robots.txt missing /api/ disallow')
  return { errors, urlCount: urls.length, imageCount: images.length, videoCount: videos.length }
}

if (localMode) {
  const xml = fs.readFileSync('.next/server/app/sitemap.xml.body', 'utf8')
  const robots = fs.readFileSync('.next/server/app/robots.txt.body', 'utf8')
  const report = validateSitemapXml(xml, robots)
  console.log('LOCAL SEO BUILD CHECK:', report)
  if (report.errors.length > 0) process.exit(1)
  process.exit(0)
}

const errors = []
const warnings = []
const titles = new Map()
const descs = new Map()
const internalLinks = new Set()

const [smRes, rbRes] = await Promise.all([
  fetch(`${ORIGIN}/sitemap.xml`),
  fetch(`${ORIGIN}/robots.txt`),
])
if (smRes.status !== 200) errors.push(`sitemap.xml returned HTTP ${smRes.status}`)
if (rbRes.status !== 200) errors.push(`robots.txt returned HTTP ${rbRes.status}`)
const smCheck = validateSitemapXml(await smRes.text(), await rbRes.text())
errors.push(...smCheck.errors)

for (const route of ROUTES) {
  const res = await fetch(`${ORIGIN}${route}`, { redirect: 'manual' })
  if (res.status !== 200) {
    errors.push(`${route}: expected HTTP 200, got ${res.status}`)
    continue
  }
  const csp = res.headers.get('content-security-policy') || ''
  if (!csp.includes('googletagmanager.com')) {
    errors.push(`${route}: CSP blocks googletagmanager.com (GA4 broken)`)
  }
  const html = await res.text()
  const title = extract(html, /<title[^>]*>([^<]*)<\/title>/i)
  const desc = extract(html, /<meta\s+name="description"\s+content="([^"]*)"/i)
  const canonical = extract(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i)
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
  const imgs = [...html.matchAll(/<img\b([^>]*)>/gi)]
  const ldBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]

  if (!title) errors.push(`${route}: missing <title>`)
  else {
    if (titles.has(title)) errors.push(`${route}: duplicate title with ${titles.get(title)}: "${title}"`)
    titles.set(title, route)
    if (title.length > 70) warnings.push(`${route}: long title (${title.length} chars)`)
  }

  if (!desc) errors.push(`${route}: missing meta description`)
  else {
    if (descs.has(desc)) errors.push(`${route}: duplicate description with ${descs.get(desc)}`)
    descs.set(desc, route)
    if (desc.length > 165) warnings.push(`${route}: long description (${desc.length} chars)`)
  }

  const expectedCanonical = route === '/' ? 'https://www.madrastrails.in' : `https://www.madrastrails.in${route}`
  if (!canonical) errors.push(`${route}: missing canonical tag`)
  else if (canonical !== expectedCanonical && canonical !== `${expectedCanonical}/`) {
    errors.push(`${route}: canonical mismatch (${canonical} vs ${expectedCanonical})`)
  }

  if (h1s.length !== 1) errors.push(`${route}: expected 1 <h1>, found ${h1s.length}`)

  for (const img of imgs) {
    if (!/\balt=/i.test(img[1])) errors.push(`${route}: <img> missing alt attribute`)
  }

  if (ldBlocks.length === 0) errors.push(`${route}: missing JSON-LD structured data`)
  for (const block of ldBlocks) {
    try { JSON.parse(block[1]) }
    catch (err) { errors.push(`${route}: invalid JSON-LD (${err.message})`) }
  }

  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const href = match[1]
    if (href.startsWith('/') && !href.startsWith('//')) internalLinks.add(href.split('#')[0])
  }
}

// Verify genuine 404 handling
const nfRes = await fetch(`${ORIGIN}/seo-audit-nonexistent-route-check`, { redirect: 'manual' })
if (nfRes.status !== 404) errors.push(`Expected HTTP 404 on unknown route, got ${nfRes.status}`)

// Verify internal links
const broken = []
for (const link of internalLinks) {
  const res = await fetch(`${ORIGIN}${link}`, { redirect: 'manual' })
  if (res.status >= 400) broken.push(`${link} (${res.status})`)
}
if (broken.length > 0) errors.push(`Broken internal links: ${broken.join(', ')}`)

console.log(JSON.stringify({
  origin: ORIGIN,
  sitemap: { urls: smCheck.urlCount, images: smCheck.imageCount, videos: smCheck.videoCount },
  routesChecked: ROUTES.length,
  internalLinksChecked: internalLinks.size,
  errorsCount: errors.length,
  warningsCount: warnings.length,
  errors,
  warnings,
}, null, 2))

if (errors.length > 0) process.exit(1)
