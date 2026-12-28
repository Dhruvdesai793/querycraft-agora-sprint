import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const executablePath = process.env.CHROME_PATH || (existsSync('/opt/google/chrome/chrome') ? '/opt/google/chrome/chrome' : undefined)
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const captureDir = process.env.CAPTURE_DIR
if (captureDir) mkdirSync(captureDir, { recursive: true })
const capture = async name => { if (captureDir) await page.screenshot({ path: join(captureDir, name + '.png'), fullPage: false }) }
const check = page.getByRole('button', { name: 'Check answer' })
const editor = page.getByRole('textbox', { name: 'SQL query' })
const ready = async () => { await check.waitFor(); await page.waitForFunction(() => ![...document.querySelectorAll('button')].find(b => b.textContent.includes('Check answer'))?.disabled) }
const errors = []
page.on('pageerror', error => errors.push(error.message))

try {
  await page.goto(process.env.APP_URL || 'http://127.0.0.1:5173')
  await ready()
  await page.getByText('5 rows', { exact: true }).waitFor()
  assert.equal(await page.getByRole('button', { name: /Aggregation Locked/ }).isDisabled(), true)
  await capture('01-workspace')
  await page.getByRole('button', { name: 'Reveal hint' }).click()
  await page.getByText('Use WHERE stock < 10 to filter rows, then ORDER BY stock to sort them.').waitFor()
  await capture('02-hint')
  await check.click()
  await page.getByText('The result does not match the objective yet.').waitFor()
  await capture('03-feedback')
  await editor.fill('SELECT name, stock FROM products WHERE stock < 10 ORDER BY stock')
  await check.click()
  await page.getByText('Mission complete. Your result matches the objective.').waitFor()
  await capture('04-success')
  await page.getByRole('button', { name: 'Next mission' }).click()
  await ready()
  await capture('05-aggregation')
  await editor.fill('SELECT product_id, SUM(quantity) FROM sales GROUP BY product_id ORDER BY SUM(quantity) DESC, product_id LIMIT 3')
  await check.click()
  await page.getByText('Mission complete. Your result matches the objective.').waitFor()
  await page.getByRole('button', { name: 'Next mission' }).click()
  await ready()
  await editor.fill('SELECT p.category, SUM(s.quantity * p.price) FROM sales s JOIN products p ON s.product_id = p.id GROUP BY p.category ORDER BY SUM(s.quantity * p.price) DESC')
  await check.click()
  await page.getByText('Mission complete. Your result matches the objective.').waitFor()
  await page.getByRole('button', { name: 'Instructor view' }).click()
  await page.getByText('Learning overview').waitFor()
  assert.match(await page.locator('.stat-grid').innerText(), /3 \/ 3/)
  await capture('06-instructor')
  await page.reload()
  await ready()
  await page.getByRole('button', { name: 'Instructor view' }).click()
  assert.match(await page.locator('.stat-grid').innerText(), /3 \/ 3/)
  await page.getByRole('button', { name: 'Learning lab' }).click()
  await ready()
  await editor.fill('SELECT missing FROM products')
  await page.getByRole('button', { name: 'Run query' }).click()
  await page.getByText('no such column: missing').waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'mobile viewport should not overflow')
  assert.deepEqual(errors, [])
  console.log('Browser checks passed: SQL execution, hints, feedback, three missions, persistence, instructor view, errors and mobile width.')
} finally {
  await browser.close()
}
