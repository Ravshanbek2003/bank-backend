import * as cheerio from 'cheerio'
import type { Cheerio } from 'cheerio'
import type { AnyNode } from 'domhandler'

import { normalizeText } from './normalize'

export interface RawItem {
   section?: string
   label: string
   value?: string
}

export interface HtmlParseOptions {
   /** Faqat shu selektor ichida qidiriladi (masalan '.tariffs') */
   contentSelector?: string
   /** Bitta yozuv qatori (label + value) */
   rowSelector?: string
   /** Qator ichida nom */
   labelSelector?: string
   /** Qator ichida qiymat */
   valueSelector?: string
   /** Bo'lim (guruh) sarlavhasi selektori */
   sectionSelector?: string
}

export interface HtmlParseResult {
   items: RawItem[]
   rawText: string
}

const NOISE = 'script, style, noscript, svg, iframe, header, footer, nav, form'

/**
 * HTML sahifadan label/value juftliklarini ajratib oladi.
 *
 * - Agar `rowSelector` berilsa — aynan shu selektorlar bilan ishlaydi (aniq adapterlar uchun).
 * - Aks holda umumiy strategiya: <table> qatorlari va <dl> ro'yxatlaridan foydalanadi.
 */
export const parseHtml = (
   html: string,
   opts: HtmlParseOptions = {},
): HtmlParseResult => {
   const $ = cheerio.load(html)
   $(NOISE).remove()

   const scope = opts.contentSelector ? $(opts.contentSelector) : $('body')
   const root = scope.length ? scope : $.root()

   const rawText = normalizeText(root.text())

   let items: RawItem[]
   if (opts.rowSelector) {
      items = parseWithSelectors($, root, opts)
   } else {
      items = parseGeneric($, root)
   }

   return { items, rawText }
}

/** Aniq selektorlar bilan ajratish */
const parseWithSelectors = (
   $: cheerio.CheerioAPI,
   root: Cheerio<AnyNode>,
   opts: HtmlParseOptions,
): RawItem[] => {
   const items: RawItem[] = []
   root.find(opts.rowSelector as string).each((_i, el) => {
      const row = $(el)
      const label = opts.labelSelector
         ? row.find(opts.labelSelector).first().text()
         : row.text()
      const value = opts.valueSelector
         ? row.find(opts.valueSelector).first().text()
         : ''
      let section: string | undefined
      if (opts.sectionSelector) {
         const sec = row
            .closest(opts.sectionSelector)
            .find(opts.sectionSelector)
            .first()
         section = sec.text() || undefined
      }
      if (normalizeText(label)) {
         items.push({ section, label, value })
      }
   })
   return items
}

/** Umumiy strategiya: jadvallar + ta'rif ro'yxatlari */
const parseGeneric = (
   $: cheerio.CheerioAPI,
   root: Cheerio<AnyNode>,
): RawItem[] => {
   const items: RawItem[] = []

   // 1) Jadvallar
   root.find('table').each((_i, table) => {
      const $table = $(table)
      const section = nearestHeading($table)
      $table.find('tr').each((_j, tr) => {
         const cells = $(tr).children('td, th')
         if (cells.length < 2) return
         const label = $(cells.get(0) as AnyNode).text()
         const value = $(cells.get(cells.length - 1) as AnyNode).text()
         if (normalizeText(label)) items.push({ section, label, value })
      })
   })

   // 2) Ta'rif ro'yxatlari <dl><dt/><dd/>
   root.find('dl').each((_i, dl) => {
      const section = nearestHeading($(dl))
      const dts = $(dl).find('dt')
      dts.each((_j, dt) => {
         const label = $(dt).text()
         const value = $(dt).next('dd').text()
         if (normalizeText(label)) items.push({ section, label, value })
      })
   })

   // 3) Zaxira: "label + bold qiymat" qatorlari (akkordeon/ro'yxat ko'rinishidagi
   //    tarif sahifalari uchun). Faqat jadval/dl kam natija berg_anda ishlaydi.
   if (items.length < 3) {
      items.push(...parseBoldRows($, root))
   }

   return items
}

/**
 * Qiymati qalin (bold) shaklda ajratilgan qatorlarni ajratish.
 * Masalan NBU tariflar sahifasi: chapda xizmat nomi, o'ngda bold qiymat.
 */
const parseBoldRows = (
   $: cheerio.CheerioAPI,
   root: Cheerio<AnyNode>,
): RawItem[] => {
   const items: RawItem[] = []
   const seen = new Set<string>()

   root
      .find(
         '[class*="row"], [class*="item"], [class*="tarif"], [class*="accordion"], [class*="list"], li',
      )
      .each((_i, el) => {
         const $el = $(el)
         // Ichida yana shunday qator bo'lsa — tashlab ketamiz (faqat barg elementlar)
         if (
            $el.find(
               '[class*="row"], [class*="item"], [class*="tarif"], [class*="accordion"], li',
            ).length > 0
         ) {
            return
         }
         const $val = $el.find('b, strong').first()
         const value = normalizeText($val.text())
         if (!value || value.length > 160) return

         const label = normalizeText($el.clone().find('b, strong').remove().end().text())
         if (!label || label.length < 3) return

         const section = nearestHeading($el)
         const dedupKey = `${label}=${value}`
         if (seen.has(dedupKey)) return
         seen.add(dedupKey)
         items.push({ section, label, value })
      })

   return items
}

/** Elementdan oldingi eng yaqin sarlavhani (h1-h4/strong) topadi */
const nearestHeading = (el: Cheerio<AnyNode>): string | undefined => {
   const heading = el
      .prevAll('h1, h2, h3, h4, h5')
      .first()
      .text()
   if (normalizeText(heading)) return heading
   // Ota elementlar orasidan qidiramiz
   const parentHeading = el
      .parents()
      .first()
      .prevAll('h1, h2, h3, h4, h5')
      .first()
      .text()
   return normalizeText(parentHeading) || undefined
}
