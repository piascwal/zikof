import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '..', 'public')

// Classic guitar-pick silhouette, symmetric, viewBox 0 0 32 32.
const PICK_PATH =
  'M16 3.5c7 0 12.5 6.8 12.5 13.2 0 4.6-3 8.4-6.4 11-2.1 1.6-4.2 2.8-6.1 2.8s-4-1.2-6.1-2.8c-3.4-2.6-6.4-6.4-6.4-11 0-6.4 5.5-13.2 12.5-13.2Z'

// Le Z de Zikof, taillé en éclair.
const BOLT_PATH = 'M9.6 8.6H23.2L16.6 15.2H22.4L10 26.2 13.9 18H8.8L14.6 12.2H9.6Z'

function icon({ size, padding, bg, radius }) {
  const vb = 32 + padding * 2
  return `<!doctype html><html><head><style>
    html,body{margin:0;padding:0;background:transparent;}
    svg{display:block}
  </style></head><body>
  <svg width="${size}" height="${size}" viewBox="0 0 ${vb} ${vb}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${vb}" height="${vb}" rx="${radius}" fill="${bg}"/>
    <g transform="translate(${padding},${padding})">
      <path d="${PICK_PATH}" fill="#ff4b2e"/>
      <path d="${BOLT_PATH}" fill="#1c0603"/>
    </g>
  </svg>
  </body></html>`
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })

async function render(name, size, html) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  await page.setContent(html)
  await page.waitForTimeout(50)
  const buf = await page.screenshot({ omitBackground: false })
  writeFileSync(path.join(outDir, name), buf)
  await page.close()
  console.log('wrote', name, size)
}

// "any" icons: minimal padding, rounded square, transparent-safe (solid bg anyway)
await render('pwa-192.png', 192, icon({ size: 192, padding: 3, bg: '#1b1513', radius: 7 }))
await render('pwa-512.png', 512, icon({ size: 512, padding: 3, bg: '#1b1513', radius: 7 }))

// maskable: generous padding so the shape stays inside the safe-zone circle after OS masking
await render('pwa-maskable-512.png', 512, icon({ size: 512, padding: 10, bg: '#1b1513', radius: 0 }))

// apple touch icon: solid background, no transparency, slight padding, no rounding (iOS rounds itself)
await render('apple-touch-icon.png', 180, icon({ size: 180, padding: 3, bg: '#1b1513', radius: 0 }))

await browser.close()
