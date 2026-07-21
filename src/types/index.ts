import { CategoryKey } from '../constants'

/**
 * Bank sahifasidan/PDFdan olingan bitta normallashtirilgan yozuv.
 * Masalan: { section: "Kartani chiqarish", label: "Ish haqi loyihalari...", value: "Komissiya undirilmaydi" }
 */
export interface ScrapedItem {
   /** Barqaror kalit (section + label asosida normallashtirilgan) — taqqoslash uchun */
   key: string
   /** Guruh / akkordeon sarlavhasi (bo'lishi shart emas) */
   section?: string
   /** Xizmat / band nomi */
   label: string
   /** Tarif / stavka / komissiya qiymati (matn ko'rinishida) */
   value: string
}

export type SourceType = 'html' | 'pdf'

/**
 * Bitta bank + bitta kategoriya bo'yicha skanerlash natijasi.
 */
export interface ScrapeResult {
   ok: boolean
   category: CategoryKey
   sourceUrl: string
   sourceType: SourceType
   /** Normallashtirilgan yozuvlar */
   items: ScrapedItem[]
   /** To'liq matn (hash va zaxira taqqoslash uchun) */
   rawText: string
   fetchedAt: Date
   /** Skanerlash muvaffaqiyatsiz bo'lsa sabab */
   error?: string
   /** Qaysi adapter/parser ishlatilgani */
   adapter: string
}

/** Bitta o'zgargan yozuv (eski va yangi qiymat bilan) */
export interface ModifiedField {
   key: string
   section?: string
   label: string
   oldValue: string
   newValue: string
}

/**
 * Ikki snapshot orasidagi farq (aynan o'zgargan nuqtalar).
 */
export interface DiffResult {
   added: ScrapedItem[]
   removed: ScrapedItem[]
   modified: ModifiedField[]
   hasChanges: boolean
}
