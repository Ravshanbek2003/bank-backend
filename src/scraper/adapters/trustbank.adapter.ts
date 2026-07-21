import { BankSourceI } from '../../models/bank.model'
import { ScrapeResult } from '../../types'
import { fetchResource } from '../http-client'
import { parsePdf } from '../pdf-parser'
import { parseHtml } from '../html-parser'
import { normalizeItems } from '../normalize'
import { ScrapeAdapter } from './types'

/**
 * Trustbank adapter — HTML sayfasidan PDF linkini topib, PDF'dan tariflarni chiqaradi
 */
const trustbankAdapter: ScrapeAdapter = {
   name: 'trustbank',
   scrape: async (source: BankSourceI): Promise<ScrapeResult> => {
      const fetchedAt = new Date()
      const base = {
         category: source.category,
         sourceUrl: source.url,
         sourceType: source.sourceType,
         adapter: 'trustbank',
         fetchedAt,
      }

      // 1. HTML saytasini tekshir, PDF linkini top
      const htmlRes = await fetchResource(source.url)
      if (!htmlRes.ok || !htmlRes.text) {
         console.warn(`⚠️ Trustbank: HTML yuklab olib bo'lmadi`)
         return { ...base, ok: false, items: [], rawText: '', error: 'HTML fetch failed' }
      }

      const pdfUrl = extractPdfUrl(htmlRes.text)
      if (!pdfUrl) {
         console.warn(`⚠️ Trustbank: PDF link topilmadi`)
         return { ...base, ok: false, items: [], rawText: '', error: 'PDF URL not found' }
      }

      // 2. PDF'ni yuklab ol
      console.info(`📄 Trustbank: PDF yuklanmoqda — ${pdfUrl}`)
      const pdfRes = await fetchResource(pdfUrl)
      if (!pdfRes.ok || !pdfRes.buffer) {
         console.warn(`⚠️ Trustbank: PDF yuklab olib bo'lmadi`)
         return { ...base, ok: false, items: [], rawText: '', error: 'PDF download failed' }
      }

      // 3. PDF'ni parslash
      try {
         const pdfResult = await parsePdf(pdfRes.buffer)
         const items = normalizeItems(pdfResult.items)

         return {
            ...base,
            ok: true,
            items,
            rawText: pdfResult.rawText,
         }
      } catch (err: any) {
         console.error(`❌ Trustbank PDF parslash xatosi:`, err.message)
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
 * HTML'dan PDF download linkini chiqar
 * Misal: <a href="/path/to/file.pdf">Tariflar</a>
 */
function extractPdfUrl(html: string): string | null {
   // Pattern 1: href="/uz/static/..." PDF links
   const pdfMatch = html.match(/href="([^"]*\.pdf[^"]*)"/i)
   if (pdfMatch) {
      const path = pdfMatch[1]
      if (path.startsWith('http')) return path
      if (path.startsWith('/')) return `https://trustbank.uz${path}`
      return `https://trustbank.uz/${path}`
   }

   // Pattern 2: src="/...pdf" (agar PDF iframeда bo'lsa)
   const srcMatch = html.match(/src="([^"]*\.pdf[^"]*)"/i)
   if (srcMatch) {
      const path = srcMatch[1]
      if (path.startsWith('http')) return path
      if (path.startsWith('/')) return `https://trustbank.uz${path}`
      return `https://trustbank.uz/${path}`
   }

   return null
}

export { trustbankAdapter }
