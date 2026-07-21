import type { Browser } from 'puppeteer'

import { HTTP_TIMEOUT } from '../utils/secrets'

/**
 * Headless brauzer (Puppeteer) yordamida JavaScript bilan yuklanadigan (SPA)
 * sahifalarni render qilib, to'liq HTML qaytaradi.
 * Oddiy HTTP so'rov bunday saytlarda bo'sh "qobiq" olardi — bu qatlam JS'ni ishga tushiradi.
 */

let browserPromise: Promise<Browser> | null = null

const getBrowser = async (): Promise<Browser> => {
   if (!browserPromise) {
      // puppeteer'ni faqat kerak bo'lganda yuklaymiz (og'ir kutubxona)
      const puppeteer = (await import('puppeteer')).default
      browserPromise = puppeteer.launch({
         headless: true,
         args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
         ],
      })
   }
   return browserPromise
}

export const renderHtml = async (url: string): Promise<string> => {
   const browser = await getBrowser()
   const page = await browser.newPage()
   try {
      await page.setUserAgent(
         'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
            '(KHTML, like Gecko) Chrome/124.0 Safari/537.36 CBU-FCP-Monitor/1.0',
      )
      // Rasm/shrift/media yuklashni bloklaymiz — tezroq bo'ladi
      await page.setRequestInterception(true)
      page.on('request', req => {
         const type = req.resourceType()
         if (type === 'image' || type === 'font' || type === 'media') {
            req.abort().catch(() => {})
         } else {
            req.continue().catch(() => {})
         }
      })

      await page.goto(url, {
         waitUntil: 'networkidle2',
         timeout: HTTP_TIMEOUT,
      })
      // Kontent chizilishiga biroz vaqt beramiz
      await new Promise(r => setTimeout(r, 1200))

      return await page.content()
   } finally {
      await page.close().catch(() => {})
   }
}

/** Brauzerni yopadi (skanerlash tugagach chaqiriladi) */
export const closeBrowser = async (): Promise<void> => {
   if (browserPromise) {
      try {
         const browser = await browserPromise
         await browser.close()
      } catch {
         /* ignore */
      } finally {
         browserPromise = null
      }
   }
}
