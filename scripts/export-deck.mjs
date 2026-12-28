import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const executablePath = process.env.CHROME_PATH || (existsSync('/opt/google/chrome/chrome') ? '/opt/google/chrome/chrome' : undefined)
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(resolve('media/pitch.html')).href)
  await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  await page.pdf({ path: 'media/querycraft-pitch.pdf', printBackground: true, preferCSSPageSize: true })
  console.log('Exported media/querycraft-pitch.pdf')
} finally { await browser.close() }
