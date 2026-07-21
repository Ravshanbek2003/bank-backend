import mongoose from 'mongoose'

import { BankModel } from '../models'
import { CONNECT_DB } from '../utils'
import { SEED_BANKS } from './banks.data'

/**
 * 35 ta bankni bazaga yozadi (upsert).
 * - Yangi bank: to'liq yaratiladi (sources bilan).
 * - Mavjud bank: asosiy maydonlar yangilanadi, lekin `sources` ustidan yozilmaydi
 *   (mutaxassis qo'shgan manbalar saqlanib qoladi).
 *
 * Ishga tushirish: yarn seed
 */
const run = async () => {
   // --force-sources: mavjud banklarning manbalarini ham seed ma'lumotidan yangilaydi
   const forceSources = process.argv.includes('--force-sources')

   await CONNECT_DB()
   console.info(
      `🌱[SEED]: ${SEED_BANKS.length} ta bank yozilmoqda...` +
         (forceSources ? ' (manbalar majburiy yangilanadi)' : ''),
   )

   let created = 0
   let updated = 0

   for (const bank of SEED_BANKS) {
      const existing = await BankModel.findOne({ slug: bank.slug })
      if (existing) {
         existing.name = bank.name
         existing.shortName = bank.shortName
         existing.website = bank.website
         existing.ownershipType = bank.ownershipType
         // sources ni bo'sh bo'lsa qo'shamiz; --force-sources bo'lsa seed'dagi bilan
         // to'liq almashtiramiz (faqat seed'da sources ko'rsatilgan banklar uchun)
         const noSources = !existing.sources || existing.sources.length === 0
         if (bank.sources && (noSources || forceSources)) {
            existing.sources = bank.sources as any
         }
         await existing.save()
         updated++
      } else {
         await BankModel.create({
            name: bank.name,
            shortName: bank.shortName,
            slug: bank.slug,
            website: bank.website,
            ownershipType: bank.ownershipType,
            sources: bank.sources || [],
            active: true,
         })
         created++
      }
   }

   console.info(`✅[SEED]: Tugadi. Yangi: ${created}, yangilandi: ${updated}`)
   await mongoose.disconnect()
   process.exit(0)
}

run().catch(err => {
   console.error('❌[SEED]: Xato:', err)
   process.exit(1)
})
