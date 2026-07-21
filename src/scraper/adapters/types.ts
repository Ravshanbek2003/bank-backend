import { BankSourceI } from '../../models/bank.model'
import { ScrapeResult } from '../../types'

/**
 * Har bir bank sahifasini o'qish uchun adapter interfeysi.
 * Yangi bank uchun maxsus mantiq kerak bo'lsa — shu interfeysni amalga oshiramiz.
 */
export interface ScrapeAdapter {
   name: string
   scrape(source: BankSourceI): Promise<ScrapeResult>
}
