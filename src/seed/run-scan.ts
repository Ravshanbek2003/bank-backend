import mongoose from 'mongoose'

import { runScan } from '../scraper/scan.service'
import { CONNECT_DB } from '../utils'

/**
 * Barcha banklarni bir marta skanerlaydi (cron kutmasdan).
 * Ishga tushirish:
 *   yarn scan                       — barcha banklar
 *   yarn scan -- --bank=nbu         — faqat NBU
 *   yarn scan -- --category=tariffs — faqat tariflar
 */
const run = async () => {
   const args = process.argv.slice(2)
   const getArg = (name: string) =>
      args
         .find(a => a.startsWith(`--${name}=`))
         ?.split('=')[1]

   const bankSlug = getArg('bank')
   const category = getArg('category')

   await CONNECT_DB()
   console.info('🔎[SCAN]: Boshlandi...', { bankSlug, category })

   const runDoc = await runScan('manual', { bankSlug, category })

   console.info('✅[SCAN]: Tugadi.')
   console.info(
      `   Jami: ${runDoc.totalTargets}, muvaffaqiyatli: ${runDoc.succeeded}, ` +
         `xato: ${runDoc.failed}, o'zgargan: ${runDoc.changed}`,
   )
   for (const r of runDoc.results) {
      const status = r.ok ? (r.changed ? 'O\'ZGARDI' : 'ok') : 'XATO'
      console.info(
         `   - ${r.bankSlug}/${r.category}: ${status} ` +
            `(items: ${r.itemsCount}${r.error ? ', ' + r.error : ''})`,
      )
   }

   await mongoose.disconnect()
   process.exit(0)
}

run().catch(err => {
   console.error('❌[SCAN]: Xato:', err)
   process.exit(1)
})
