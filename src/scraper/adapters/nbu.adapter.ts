import { BankSourceI } from '../../models/bank.model'
import { ScrapeResult } from '../../types'
import { runScrape } from './generic.adapter'
import { ScrapeAdapter } from './types'

/**
 * NBU (nbu.uz) uchun adapter.
 * Tariflar sahifasi akkordeon ko'rinishida: chapda xizmat nomi, o'ngda qalin (bold) qiymat.
 * Umumiy "bold qiymat" strategiyasi bu shaklni qamrab oladi; kontentni asosiy
 * qismga cheklab, menyu/futer shovqinini kamaytiramiz.
 */
export const nbuAdapter: ScrapeAdapter = {
   name: 'nbu',
   scrape: (source: BankSourceI): Promise<ScrapeResult> =>
      runScrape(source, 'nbu', {
         htmlOptions: {
            contentSelector: 'main, .content, .container, #content',
         },
      }),
}
