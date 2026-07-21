import pdfParse from 'pdf-parse'

import { normalizeText } from './normalize'
import { RawItem } from './html-parser'

/** Qiymatga o'xshash tokenlar (foiz, pul, BHM va h.k.) */
const VALUE_HINT =
   /(\d[\d\s.,]*\s*(%|so['ʼʻ]?m|foiz|uzs|usd|eur|rub|bhm)|komissiya|tekin|bepul)/i

export interface PdfParseResult {
   items: RawItem[]
   rawText: string
}

/**
 * PDF buffer'dan matn va tarifga o'xshash qatorlarni ajratib oladi.
 * PDF strukturasi turlicha bo'lgani uchun bu — eng yaxshi imkoniyat (best-effort).
 */
export const parsePdf = async (buffer: Buffer): Promise<PdfParseResult> => {
   const data = await pdfParse(buffer)
   const rawText = normalizeText(data.text || '')
   const lines = rawText.split('\n')

   const items: RawItem[] = []
   let section: string | undefined

   for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.length < 3) continue

      const hasValue = VALUE_HINT.test(trimmed)
      // Qisqa, qiymatsiz, katta harfli qatorlarni bo'lim sarlavhasi deb qaraymiz
      const looksLikeHeading =
         !hasValue && trimmed.length < 80 && !/\d/.test(trimmed)

      if (looksLikeHeading) {
         section = trimmed
         continue
      }

      if (!hasValue) continue

      // Qiymatni qatordan ajratishga urinamiz (oxiridagi son/foiz)
      const match = trimmed.match(
         /^(.*?)[\s.:–—-]*((?:\d[\d\s.,]*\s*(?:%|so['ʼʻ]?m|foiz|uzs|usd|eur|rub|bhm).*)|komissiya[^.]*|tekin|bepul)$/i,
      )
      if (match && match[1].trim().length > 2) {
         items.push({ section, label: match[1].trim(), value: match[2].trim() })
      } else {
         items.push({ section, label: trimmed, value: '' })
      }
   }

   return { items, rawText }
}
