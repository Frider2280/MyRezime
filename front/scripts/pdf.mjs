import { readFile, writeFile } from 'node:fs/promises'
import { withPreview } from './browser.mjs'
import { profile } from '../src/profile.js'

await withPreview(async (browser, origin) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.emulateMedia({ media: 'print' })
  await page.goto(origin)
  // Static faces keep the PDF searchable in readers that struggle with variable fonts.
  const faces = []
  for (const weight of [500, 700, 800]) {
    for (const set of ['latin', 'cyrillic']) {
      const file = 'node_modules/@fontsource/manrope/files/manrope-' + set + '-' + weight + '-normal.woff2'
      const font = await readFile(file, 'base64')
      const range = set === 'latin' ? 'U+0000-00FF,U+2000-206F' : 'U+0400-04FF'
      faces.push(`@font-face{font-family:Resume;src:url(data:font/woff2;base64,${font});font-weight:${weight};unicode-range:${range}}`)
    }
  }
  await page.evaluate(css => {
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
  }, faces.join('') + 'html:root {font-family:Resume,Arial,sans-serif}')
  await page.evaluate(() => document.fonts.ready)
  const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true })
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
  if (pages !== 1) throw Error('Проверьте вёрстку PDF. Ожидалась одна страница, получено ' + pages)
  for (const dir of ['public', 'dist']) {
    await writeFile(dir + '/' + profile.pdf, pdf)
  }
  console.log('Резюме сохранено в public и dist.')
})
