import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { existsSync } from 'node:fs'

export async function withPreview(callback) {
  const server = await preview({
    preview: { host: '127.0.0.1', port: 0 },
    logLevel: 'error',
  })
  let browser
  try {
    const executablePath = process.env.CHROME_PATH ||
      ['/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
          .filter(Boolean).map(folder => folder + '/Google/Chrome/Application/chrome.exe')
      ].find(path => existsSync(path))
    browser = await chromium.launch({ executablePath })
    const origin = 'http://127.0.0.1:' + server.httpServer.address().port
    await callback(browser, origin)
  } finally {
    await browser?.close()
    await server.close()
  }
}
