/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script; require finds the preinstalled Playwright and import does not */
// Dev only. Screenshots pages in light and dark at phone and desktop width.
// Needs a running dev server and Playwright (preinstalled in Claude Code cloud sessions).
// Usage: node scripts/ui/shots.cjs <baseUrl> <outDir> [path ...]
// Signed-in views come from dev-only preview routes, for example /?preview_auth=1,
// /preview/today?auth=1 and /preview/dashboard.
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const [base = 'http://localhost:3100', out = 'ui-shots', ...paths] = process.argv.slice(2)
const pages = paths.length ? paths : ['/', '/?preview_auth=1', '/today', '/preview/today?auth=1', '/sample', '/preview/dashboard']
const slug = p => (p.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home')

;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  for (const theme of ['light', 'dark']) {
    for (const width of [390, 1280]) {
      const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 800 }, colorScheme: theme })
      // Light is the site default, so dark must be chosen the way a visitor would.
      await ctx.addInitScript(t => { try { localStorage.setItem('datiz-theme', t) } catch {} }, theme)
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      for (const p of pages) {
        const res = await page.goto(base + p, { waitUntil: 'networkidle' })
        await page.waitForTimeout(300)
        const file = path.join(out, `${slug(p)}-${width}-${theme}.png`)
        await page.screenshot({ path: file, fullPage: true })
        console.log(`${res ? res.status() : '???'} ${file}${errors.length ? '  JS errors: ' + errors.splice(0).join(' | ') : ''}`)
      }
      await ctx.close()
    }
  }
  await browser.close()
})()
