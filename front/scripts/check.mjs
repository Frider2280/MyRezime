import assert from 'node:assert/strict'
import { withPreview } from './browser.mjs'
import { profile, directions, projects } from '../src/profile.js'

await withPreview(async (browser, origin) => {
  const errors = []
  for (const width of [320, 390, 701, 768, 861, 1024, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(3500)
    page.on('pageerror', err => errors.push(String(err)))
    page.on('response', r => { if (!r.ok()) errors.push(String(r.status()) + ' ' + r.url()) })
    await page.goto(origin)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.locator('#projects article').count(), projects.length)
    assert.deepEqual(await page.locator('#directions h3').allTextContents(), directions.map(direction => direction.title))
    assert.ok(await page.locator('#directions .direction-card').count() === directions.length)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.ok(await page.evaluate(() => [...document.images].filter(img=>img.loading!=='lazy').every(img => img.naturalWidth > 0)))
    assert.ok(await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].every(a => document.querySelector(a.hash))))
    assert.ok(await page.evaluate(() => [...document.querySelectorAll('a,button,summary,h1,h2,h3,.tags,.tech ul')].every(el => {
      const box = el.getBoundingClientRect()
      return box.left >= -1 && box.right <= innerWidth + 1
    })), 'Переполнение при ширине ' + width)
    if (width <= 860) {
      await page.click('.menu')
      assert.equal(await page.getAttribute('.menu', 'aria-expanded'), 'true')
      await page.keyboard.press('Escape')
      await page.click('.menu')
    }
    await page.click('nav a[href="#directions"]')
    assert.ok(page.url().endsWith('#directions'))
    if (width <= 860) await page.click('.menu')
    await page.click('nav a[href="#projects"]')
    assert.ok(page.url().endsWith('#projects'))
    assert.ok(await page.evaluate(() => document.querySelector('#project-title').getBoundingClientRect().top > 60))
    for (const [i, project] of projects.entries()) {
      await page.locator('summary').nth(i).click()
      assert.equal(await page.textContent('dialog h3'), project.title)
      assert.ok(await page.isVisible('dialog'))
      if (i === 0) await page.keyboard.press('Escape')
      else await page.click('.close')
      assert.ok(await page.isHidden('dialog'))
    }
    await page.click('.contact-link')
    assert.equal(await page.getAttribute('.email a', 'href'), 'mailto:' + profile.email)
    assert.equal(await page.getAttribute('.channels>a:first-child', 'href'), 'https://t.me/' + profile.telegram)
    assert.equal(await page.getAttribute('.channels>a:last-child', 'href'), profile.hh)
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.click('.copy')
    await page.waitForSelector('.done')
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), profile.email)
    await page.click('footer a')
    const downloaded = page.waitForEvent('download')
    await page.click('a[download]')
    const download = await downloaded
    assert.equal(await download.failure(), null)
    assert.equal(download.suggestedFilename(), profile.pdf.slice(2))
    await page.close()
    console.log(width + ' px OK')
  }
  const offline = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 850 } })
  await offline.goto(origin)
  assert.ok(await offline.isVisible('nav'))
  await offline.locator('summary').first().click()
  assert.ok(await offline.isVisible('details[open] .case'))
  assert.deepEqual(errors, [])
  console.log('Без JavaScript OK')
})
