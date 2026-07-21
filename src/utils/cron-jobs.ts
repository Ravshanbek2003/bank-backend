import cron from 'node-cron'

import { runScan } from '../scraper/scan.service'
import { SCAN_CRON, SCAN_ON_STARTUP } from './secrets'

/**
 * Davriy avtomatik skaner. Har SCAN_CRON jadvali bo'yicha barcha banklarni
 * tekshiradi va o'zgarishlarni (Change) yozib boradi.
 */
export function CronJobs(): void {
   if (!cron.validate(SCAN_CRON)) {
      console.error(`❌[CRON]: SCAN_CRON noto'g'ri: "${SCAN_CRON}"`)
      return
   }

   
   cron.schedule(SCAN_CRON, () => {
      console.info(`🔎[SCAN]: Cron skaner boshlandi — ${new Date().toISOString()}`)
      runScan('cron')
         .then(run => {
            console.info(
               `✅[SCAN]: Tugadi. Jami: ${run.totalTargets}, ` +
                  `muvaffaqiyatli: ${run.succeeded}, xato: ${run.failed}, ` +
                  `o'zgargan: ${run.changed}`,
            )
         })
         .catch(err => console.error('❌[SCAN]: Cron skaner xatosi:', err))
   })

   console.info(`⏱️[CRON]: Skaner jadvali o'rnatildi: "${SCAN_CRON}"`)

   if (SCAN_ON_STARTUP) {
      console.info('🔎[SCAN]: Startup skaner boshlandi...')
      runScan('startup')
         .then(run =>
            console.info(
               `✅[SCAN]: Startup tugadi. o'zgargan: ${run.changed}/${run.totalTargets}`,
            ),
         )
         .catch(err => console.error('❌[SCAN]: Startup skaner xatosi:', err))
   }
}
