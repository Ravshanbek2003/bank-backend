import {
   BankDocumentI,
   BankModel,
   BankSourceI,
   ChangeModel,
   ScanRunModel,
   ScanTargetResultI,
   ScanTrigger,
   SnapshotModel,
} from '../models'
import { SCAN_CONCURRENCY } from '../utils/secrets'
import { getAdapter } from './adapters/registry'
import { diffItems } from './diff'
import { hashItems } from './normalize'
import { closeBrowser } from './render'

export interface ScanTargetOutcome extends ScanTargetResultI {}

/**
 * Bitta bank + bitta manba (kategoriya) ni skanerlaydi:
 *  - sahifani o'qiydi,
 *  - oldingi snapshot bilan taqqoslaydi,
 *  - o'zgarish bo'lsa yangi snapshot va Change yozadi.
 */
export const scanTarget = async (
   bank: BankDocumentI,
   source: BankSourceI,
): Promise<ScanTargetOutcome> => {
   const outcome: ScanTargetOutcome = {
      bankSlug: bank.slug,
      bankName: bank.shortName || bank.name,
      category: source.category,
      ok: false,
      changed: false,
      itemsCount: 0,
   }

   const adapter = getAdapter(source.adapter)
   const result = await adapter.scrape(source)

   if (!result.ok) {
      outcome.error = result.error || 'Nomaʼlum xato'
      return outcome
   }

   outcome.ok = true
   outcome.itemsCount = result.items.length

   // Parser hech narsa topmasa — noto'g'ri "hammasi o'chdi" degan xulosaning oldini
   // olish uchun snapshot/Change yaratmaymiz (bu ko'pincha sahifa strukturasi
   // o'zgargani yoki bloklanganini bildiradi).
   if (result.items.length === 0) {
      outcome.error = 'Yozuvlar topilmadi (parser bo\'sh natija qaytardi)'
      return outcome
   }

   const contentHash = hashItems(result.items)

   const previous = await SnapshotModel.findOne({
      bank: bank._id,
      category: source.category,
      isLatest: true,
   })

   // O'zgarish yo'q — eski snapshot o'z holicha qoladi
   if (previous && previous.contentHash === contentHash) {
      return outcome
   }

   // Yangi snapshot yaratamiz
   const snapshot = await SnapshotModel.create({
      bank: bank._id,
      bankSlug: bank.slug,
      category: source.category,
      sourceUrl: result.sourceUrl,
      sourceType: result.sourceType,
      adapter: result.adapter,
      items: result.items,
      rawText: result.rawText,
      contentHash,
      itemsCount: result.items.length,
      ok: true,
      fetchedAt: result.fetchedAt,
      isLatest: true,
   })

   if (previous) {
      previous.isLatest = false
      await previous.save()

      // Aynan o'zgargan nuqtalar
      const diff = diffItems(previous.items, result.items)
      if (diff.hasChanges) {
         const change = await ChangeModel.create({
            bank: bank._id,
            bankSlug: bank.slug,
            bankName: bank.shortName || bank.name,
            category: source.category,
            fromSnapshot: previous._id,
            toSnapshot: snapshot._id,
            added: diff.added,
            removed: diff.removed,
            modified: diff.modified,
            counts: {
               added: diff.added.length,
               removed: diff.removed.length,
               modified: diff.modified.length,
               total:
                  diff.added.length +
                  diff.removed.length +
                  diff.modified.length,
            },
            sourceUrl: result.sourceUrl,
            status: 'pending',
            detectedAt: new Date(),
         })
         outcome.changed = true
         outcome.changeId = change._id
      }
   }
   // previous yo'q bo'lsa — bu birinchi (bazaviy) snapshot, o'zgarish deb hisoblanmaydi

   return outcome
}

/** Cheklangan parallellik bilan bajarish */
const mapWithConcurrency = async <T, R>(
   items: T[],
   limit: number,
   fn: (item: T) => Promise<R>,
): Promise<R[]> => {
   const results: R[] = new Array(items.length)
   let index = 0
   const workers = new Array(Math.max(1, Math.min(limit, items.length)))
      .fill(0)
      .map(async () => {
         while (index < items.length) {
            const current = index++
            results[current] = await fn(items[current])
         }
      })
   await Promise.all(workers)
   return results
}

export interface ScanFilter {
   bankSlug?: string
   category?: string
}

/**
 * Barcha (yoki filtrlangan) bank manbalarini skanerlaydi va natijani ScanRun
 * sifatida saqlaydi.
 */
export const runScan = async (
   trigger: ScanTrigger = 'manual',
   filter: ScanFilter = {},
) => {
   const startedAt = new Date()

   const bankQuery: Record<string, unknown> = { active: true }
   if (filter.bankSlug) bankQuery.slug = filter.bankSlug
   const banks = await BankModel.find(bankQuery)

   // (bank, source) juftliklarini yig'amiz
   const targets: Array<{ bank: BankDocumentI; source: BankSourceI }> = []
   for (const bank of banks) {
      for (const source of bank.sources) {
         if (!source.enabled) continue
         if (filter.category && source.category !== filter.category) continue
         targets.push({ bank, source })
      }
   }

   const results = await mapWithConcurrency(
      targets,
      SCAN_CONCURRENCY,
      ({ bank, source }) => scanTarget(bank, source),
   )

   // Render (SPA) uchun ochilgan brauzerni yopamiz (ochilmagan bo'lsa — no-op)
   await closeBrowser()

   const finishedAt = new Date()
   const succeeded = results.filter(r => r.ok).length
   const failed = results.length - succeeded
   const changed = results.filter(r => r.changed).length

   const scanRun = await ScanRunModel.create({
      trigger,
      startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      totalTargets: results.length,
      succeeded,
      failed,
      changed,
      results,
   })

   return scanRun
}
