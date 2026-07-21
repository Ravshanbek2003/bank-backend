import { DiffResult, ModifiedField, ScrapedItem } from '../types'

/**
 * Ikki snapshot yozuvlarini taqqoslab, aynan o'zgargan nuqtalarni qaytaradi.
 *
 * - added:    yangi paydo bo'lgan yozuvlar (eskida yo'q, yangida bor)
 * - removed:  olib tashlangan yozuvlar (eskida bor, yangida yo'q)
 * - modified: qiymati o'zgargan yozuvlar (kalit bir xil, value farqli)
 *
 * AI hech qanday xulosa chiqarmaydi — faqat farqni ko'rsatadi.
 */
export const diffItems = (
   oldItems: ScrapedItem[],
   newItems: ScrapedItem[],
): DiffResult => {
   const oldMap = new Map(oldItems.map(i => [i.key, i]))
   const newMap = new Map(newItems.map(i => [i.key, i]))

   const added: ScrapedItem[] = []
   const removed: ScrapedItem[] = []
   const modified: ModifiedField[] = []

   for (const [key, newItem] of newMap) {
      const oldItem = oldMap.get(key)
      if (!oldItem) {
         added.push(newItem)
      } else if (oldItem.value !== newItem.value) {
         modified.push({
            key,
            section: newItem.section || oldItem.section,
            label: newItem.label,
            oldValue: oldItem.value,
            newValue: newItem.value,
         })
      }
   }

   for (const [key, oldItem] of oldMap) {
      if (!newMap.has(key)) removed.push(oldItem)
   }

   return {
      added,
      removed,
      modified,
      hasChanges:
         added.length > 0 || removed.length > 0 || modified.length > 0,
   }
}
