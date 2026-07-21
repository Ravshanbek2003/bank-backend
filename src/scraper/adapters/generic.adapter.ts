import { BankSourceI } from '../../models/bank.model'
import { ScrapeResult } from '../../types'
import { HtmlParseOptions, parseHtml } from '../html-parser'
import { fetchResource } from '../http-client'
import { normalizeItems } from '../normalize'
import { parsePdf } from '../pdf-parser'
import { renderHtml } from '../render'
import { ScrapeAdapter } from './types'

export interface ScrapeOptions {
   htmlOptions?: HtmlParseOptions
   /** JS bilan yuklanadigan (SPA) saytlar uchun headless brauzerda render qilish */
   render?: boolean
}

/**
 * Umumiy skanerlash mantig'i. Barcha adapterlar shu funksiyani qayta ishlatadi.
 * HTML uchun ixtiyoriy selektorlar va render (SPA) rejimi berilishi mumkin.
 */
export const runScrape = async (
   source: BankSourceI,
   adapterName: string,
   opts: ScrapeOptions = {},
): Promise<ScrapeResult> => {
   const fetchedAt = new Date()
   const { htmlOptions = {}, render = false } = opts

   const base = {
      category: source.category,
      sourceUrl: source.url,
      sourceType: source.sourceType,
      adapter: adapterName,
      fetchedAt,
   }

   // PDF bo'lmagan HTML sahifalar uchun render rejimi (SPA)
   if (render && source.sourceType !== 'pdf') {
      try {
         const html = await renderHtml(source.url)
         const parsed = parseHtml(html, htmlOptions)
         return {
            ...base,
            sourceType: 'html',
            ok: true,
            items: normalizeItems(parsed.items),
            rawText: parsed.rawText,
         }
      } catch (err: any) {
         return {
            ...base,
            ok: false,
            items: [],
            rawText: '',
            error: err?.message || 'Render (brauzer) xatosi',
         }
      }
   }

   const res = await fetchResource(source.url)

   if (!res.ok || res.error) {
      return {
         ...base,
         ok: false,
         items: [],
         rawText: '',
         error: res.error || `HTTP ${res.status}`,
      }
   }

   try {
      if (source.sourceType === 'pdf' || res.buffer) {
         if (!res.buffer) throw new Error('PDF buffer bo\'sh')
         const parsed = await parsePdf(res.buffer)
         return {
            ...base,
            sourceType: 'pdf',
            ok: true,
            items: normalizeItems(parsed.items),
            rawText: parsed.rawText,
         }
      }

      const parsed = parseHtml(res.text || '', htmlOptions)
      return {
         ...base,
         sourceType: 'html',
         ok: true,
         items: normalizeItems(parsed.items),
         rawText: parsed.rawText,
      }
   } catch (err: any) {
      return {
         ...base,
         ok: false,
         items: [],
         rawText: '',
         error: err?.message || 'Parsing xatosi',
      }
   }
}

export const genericAdapter: ScrapeAdapter = {
   name: 'generic',
   scrape: (source: BankSourceI) => runScrape(source, 'generic'),
}

/** SPA (JavaScript) saytlar uchun — headless brauzerda render qiladi */
export const renderedAdapter: ScrapeAdapter = {
   name: 'rendered',
   scrape: (source: BankSourceI) => runScrape(source, 'rendered', { render: true }),
}
