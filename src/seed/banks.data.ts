import { CategoryKey } from '../constants'
import { BankSourceI } from '../models'

export interface SeedBank {
   name: string
   shortName: string
   slug: string
   website: string
   ownershipType: string
   sources?: BankSourceI[]
}

/**
 * O'zbekiston Respublikasidagi 35 ta tijorat banki.
 * Manba: Markaziy bank — cbu.uz/oz/credit-organizations/banks/head-offices/
 *
 * `sources` — kuzatiladigan sahifalar. Hozircha NBU tariflar sahifasi namuna
 * sifatida ulangan; qolgan URL'lar mutaxassis tomonidan (PUT /api/banks/:slug/sources)
 * yoki shu faylni to'ldirish orqali qo'shiladi.
 */
export const SEED_BANKS: SeedBank[] = [
   {
      name: "O'zbekiston Respublikasi Tashqi iqtisodiy faoliyat milliy banki",
      shortName: 'NBU',
      slug: 'nbu',
      website: 'https://nbu.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://nbu.uz/jismoniy-shaxslarga-tariflar',
            sourceType: 'html',
            adapter: 'nbu',
            enabled: true,
         },
      ],
   },
   {
      name: "O'zbekiston Respublikasi aksiyadorlik tijorat Xalq banki",
      shortName: 'Xalq Bank',
      slug: 'xalq',
      website: 'https://xb.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://xb.uz/page/bank-tarifi',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: '"Asakabank" aksiyadorlik jamiyati',
      shortName: 'Asaka Bank',
      slug: 'asaka',
      website: 'https://asakabank.uz',
      ownershipType: 'state',
   },
   {
      name: "\"O'zbekiston sanoat-qurilish banki\"",
      shortName: 'SQB (UZPSB)',
      slug: 'uzpsb',
      website: 'https://sqb.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://sqb.uz/uz/individuals/tarify-banka/',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: '"Agrobank" aksiyadorlik tijorat banki',
      shortName: 'Agrobank',
      slug: 'agrobank',
      website: 'https://agrobank.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://agrobank.uz/uz/bank-tarifi',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: '"Biznesni rivojlantirish banki"',
      shortName: 'BRB',
      slug: 'brb',
      website: 'https://brb.uz',
      ownershipType: 'state',
   },
   {
      name: '"Turonbank" aksiyadorlik tijorat banki',
      shortName: 'Turonbank',
      slug: 'turonbank',
      website: 'https://turonbank.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://turonbank.uz/uz/private/tariffs/',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: '"Mikrokreditbank" aksiyadorlik-tijorat banki',
      shortName: 'Mikrokreditbank',
      slug: 'mikrokreditbank',
      website: 'https://mikrokreditbank.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://mkbank.uz/uz/private/tariffs/',
            sourceType: 'html',
            adapter: 'pdf-link',
            enabled: true,
         },
      ],
   },
   {
      name: 'Aksiyadorlik tijorat "Aloqabank"',
      shortName: 'Aloqabank',
      slug: 'aloqabank',
      website: 'https://aloqabank.uz',
      ownershipType: 'state',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://aloqabank.uz/uz/private/tariffs/',
            sourceType: 'html',
            adapter: 'pdf-link',
            enabled: true,
         },
      ],
   },
   {
      name: '"Poytaxt bank" aksiyadorlik jamiyati',
      shortName: 'Poytaxt Bank',
      slug: 'poytaxt',
      website: 'https://poytaxtbank.uz',
      ownershipType: 'joint-stock',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://poytaxtbank.uz/uz/private/tariffs/',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: '"Madad Invest Bank" aksiyadorlik tijorat banki',
      shortName: 'Madad Invest Bank',
      slug: 'madad-invest',
      website: 'https://madadinvestbank.uz',
      ownershipType: 'joint-stock',
   },
   {
      name: '"Invest Finance Bank" aksiyadorlik jamiyati',
      shortName: 'InFinBank',
      slug: 'infinbank',
      website: 'https://infinbank.com',
      ownershipType: 'joint-stock',
   },
   {
      name: '"AVO BANK" aksiyadorlik jamiyati',
      shortName: 'AVO Bank',
      slug: 'avo',
      website: 'https://avobank.uz',
      ownershipType: 'joint-stock',
   },
   {
      name: '"TBC Bank" aksiyadorlik tijorat banki',
      shortName: 'TBC Bank',
      slug: 'tbc',
      website: 'https://tbcbank.uz',
      ownershipType: 'joint-stock',
   },
   {
      name: '"ANOR BANK" aksiyadorlik jamiyati',
      shortName: 'Anor Bank',
      slug: 'anor',
      website: 'https://anorbank.uz',
      ownershipType: 'joint-stock',
   },
   {
      name: 'Tayanch mikromoliya banki aksiyadorlik jamiyati',
      shortName: 'Tayanch Bank',
      slug: 'tayanch',
      website: 'https://tayanchbank.uz',
      ownershipType: 'joint-stock',
   },
   {
      name: '"ASIA ALLIANCE BANK" aksiyadorlik tijorat banki',
      shortName: 'Asia Alliance Bank',
      slug: 'asia-alliance',
      website: 'https://aab.uz',
      ownershipType: 'private',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://aab.uz/uz/private/tariffs/',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: "\"Ipak Yo'li\" aksiyadorlik innovatsiya tijorat banki",
      shortName: 'Ipak Yuli Bank',
      slug: 'ipak-yuli',
      website: 'https://ipakyulibank.uz',
      ownershipType: 'private',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://ipakyulibank.uz/tariffs',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: '"Kapitalbank" aksiyadorlik tijorat banki',
      shortName: 'Kapitalbank',
      slug: 'kapitalbank',
      website: 'https://kapitalbank.uz',
      ownershipType: 'private',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://www.kapital24.uz/uz/tariffs/',
            sourceType: 'html',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
   {
      name: 'Aksiyadorlik-tijorat banki "Universal bank"',
      shortName: 'Universal Bank',
      slug: 'universal',
      website: 'https://universalbank.uz',
      ownershipType: 'private',
   },
   {
      name: '"Trastbank" xususiy aksiyadorlik banki',
      shortName: 'Trustbank',
      slug: 'trustbank',
      website: 'https://trastbank.uz',
      ownershipType: 'private',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://trustbank.uz/uz/private/tariffs/individuals/',
            sourceType: 'html',
            adapter: 'pdf-link',
            enabled: true,
         },
      ],
   },
   {
      name: '"Davr-bank" xususiy aksiyadorlik tijorat banki',
      shortName: 'Davr Bank',
      slug: 'davr',
      website: 'https://davrbank.uz',
      ownershipType: 'private',
   },
   {
      name: '"Octobank" aksiyadorlik jamiyati',
      shortName: 'Octobank',
      slug: 'octobank',
      website: 'https://octobank.uz',
      ownershipType: 'private',
   },
   {
      name: '"Orient Finans" xususiy aksiyadorlik tijorat banki',
      shortName: 'Orient Finance Bank',
      slug: 'orient-finance',
      website: 'https://ofb.uz',
      ownershipType: 'private',
   },
   {
      name: '"Garant bank" aksiyadorlik jamiyati',
      shortName: 'Garant Bank',
      slug: 'garant',
      website: 'https://garantbank.uz',
      ownershipType: 'private',
   },
   {
      name: 'Chet el kapitali ishtirokidagi "Hamkorbank" aksiyadorlik tijorat banki',
      shortName: 'Hamkorbank',
      slug: 'hamkorbank',
      website: 'https://hamkorbank.uz',
      ownershipType: 'private',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://hamkorbank.uz/uz/physical/tariffs/',
            sourceType: 'html',
            adapter: 'pdf-link',
            enabled: true,
         },
      ],
   },
   {
      name: '"UZUM BANK" aksiyadorlik jamiyati',
      shortName: 'Uzum Bank',
      slug: 'uzum',
      website: 'https://uzumbank.uz',
      ownershipType: 'private',
   },
   {
      name: '"Open bank" aksiyadorlik jamiyati',
      shortName: 'Open Bank',
      slug: 'open',
      website: 'https://openbank.uz',
      ownershipType: 'private',
   },
   {
      name: '"HAYOT BANK" aksiyadorlik jamiyati',
      shortName: 'Hayot Bank',
      slug: 'hayot',
      website: 'https://hayotbank.uz',
      ownershipType: 'private',
   },
   {
      name: '"APEX BANK" aksiyadorlik jamiyati',
      shortName: 'Apex Bank',
      slug: 'apex',
      website: 'https://apexbank.uz',
      ownershipType: 'private',
   },
   {
      name: '"Tenge Bank" aksiyadorlik tijorat banki',
      shortName: 'Tenge Bank',
      slug: 'tenge',
      website: 'https://tengebank.uz',
      ownershipType: 'foreign',
   },
   {
      name: "\"KDB Bank O'zbekiston\" aksiyadorlik jamiyati",
      shortName: 'KDB Bank',
      slug: 'kdb',
      website: 'https://kdb.uz',
      ownershipType: 'foreign',
   },
   {
      name: 'Ziraat Bank Uzbekistan aksiyadorlik jamiyati',
      shortName: 'Ziraat Bank',
      slug: 'ziraat',
      website: 'https://ziraatbank.uz',
      ownershipType: 'foreign',
   },
   {
      name: '"SODEROT" Bank aksiyadorlik jamiyati',
      shortName: 'Saderat Bank',
      slug: 'saderat',
      website: 'https://saderatbank.uz',
      ownershipType: 'foreign',
   },
   {
      name: '"Ipoteka-bank" aksiyadorlik tijorat ipoteka banki',
      shortName: 'Ipoteka Bank',
      slug: 'ipoteka',
      website: 'https://ipotekabank.uz',
      ownershipType: 'foreign',
      sources: [
         {
            category: CategoryKey.TARIFFS,
            url: 'https://www.ipotekabank.uz/upload/tarrifs/tariffUz.pdf',
            sourceType: 'pdf',
            adapter: 'generic',
            enabled: true,
         },
      ],
   },
]
