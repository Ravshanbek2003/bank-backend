import { BankSourceI } from '../../models/bank.model'
import { ScrapeResult } from '../../types'
import { fetchResource } from '../http-client'
import { parsePdf } from '../pdf-parser'
import { normalizeItems } from '../normalize'
import { ScrapeAdapter } from './types'

/**
 * Umumiy PDF-link adapter — HTML sayfasidan PDF linkni topib, PDF'dan tariflarni chiqaradi
 * Hamkorbank, Aloqabank, Mikrokreditbank kabi banklarda ishlatiladi
 */
const pdfLinkAdapter: ScrapeAdapter = {
   name: 'pdf-link',
   scrape: async (source: BankSourceI): Promise<ScrapeResult> => {
      const fetchedAt = new Date()
      const base = {
         category: source.category,
         sourceUrl: source.url,
         sourceType: source.sourceType,
         adapter: 'pdf-link',
         fetchedAt,
      }

      // 1. HTML saytasini tekshir, PDF linkini top
      const htmlRes = await fetchResource(source.url)
      if (!htmlRes.ok || !htmlRes.text) {
         console.warn(`⚠️ PDF-link: HTML yuklab olib bo'lmadi — ${source.url}`)
         return { ...base, ok: false, items: [], rawText: '', error: 'HTML fetch failed' }
      }

      const pdfUrl = extractPdfUrl(htmlRes.text, source.url)
      if (!pdfUrl) {
         console.warn(`⚠️ PDF-link: PDF link topilmadi — ${source.url}`)
         return { ...base, ok: false, items: [], rawText: '', error: 'PDF URL not found' }
      }

      // 2. PDF'ni yuklab ol
      console.info(`📄 PDF-link: PDF yuklanmoqda — ${pdfUrl}`)
      const pdfRes = await fetchResource(pdfUrl)
      if (!pdfRes.ok || !pdfRes.buffer) {
         console.warn(`⚠️ PDF-link: PDF yuklab olib bo'lmadi — ${pdfUrl}`)
         return { ...base, ok: false, items: [], rawText: '', error: 'PDF download failed' }
      }

      // 3. PDF'ni parslash
      try {
         const pdfResult = await parsePdf(pdfRes.buffer)
         const items = normalizeItems(pdfResult.items)

         return {
            ...base,
            sourceType: 'pdf',
            ok: true,
            items,
            rawText: pdfResult.rawText,
         }
      } catch (err: any) {
         console.error(`❌ PDF-link parslash xatosi (${source.url}):`, err.message)
         return {
            ...base,
            ok: false,
            items: [],
            rawText: '',
            error: `PDF parse failed: ${err.message}`,
         }
      }
   },
}

/**
 * HTML'dan PDF linkni chiqar
 * href="/path/to/file.pdf" yoki src="/path/to/file.pdf" qidiradi
 */
function extractPdfUrl(html: string, baseUrl: string): string | null {
   // Pattern 1: href="/path/to/...pdf" o'qish
   const hrefMatch = html.match(/href="([^"]*\.pdf[^"]*)"/i)
   if (hrefMatch) {
      return makeAbsoluteUrl(hrefMatch[1], baseUrl)
   }

   // Pattern 2: src="/path/to/...pdf" o'qish
   const srcMatch = html.match(/src="([^"]*\.pdf[^"]*)"/i)
   if (srcMatch) {
      return makeAbsoluteUrl(srcMatch[1], baseUrl)
   }

   // Pattern 3: data-href, download link, va h.k.
   const dataHrefMatch = html.match(/data-href="([^"]*\.pdf[^"]*)"/i)
   if (dataHrefMatch) {
      return makeAbsoluteUrl(dataHrefMatch[1], baseUrl)
   }

   return null
}

/**
 * Relative URL'ni absolute'ga aylantir
 */
function makeAbsoluteUrl(path: string, baseUrl: string): string {
   if (path.startsWith('http')) return path
   if (path.startsWith('//')) return `https:${path}`

   // baseUrl'dan domain chiqar
   const baseUrlObj = new URL(baseUrl)
   const domain = baseUrlObj.origin

   if (path.startsWith('/')) return `${domain}${path}`
   return `${domain}/${path}`
}

export { pdfLinkAdapter }
