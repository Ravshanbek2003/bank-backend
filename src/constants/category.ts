/**
 * Kuzatiladigan bo'limlar (kategoriyalar).
 * Hozircha 4 tasi ishlaydi: kreditlar, omonatlar, tariflar, pul o'tkazmalari.
 */
export enum CategoryKey {
   CREDITS = 'credits',
   DEPOSITS = 'deposits',
   TARIFFS = 'tariffs',
   TRANSFERS = 'transfers',
}

export const CATEGORY_KEYS: CategoryKey[] = [
   CategoryKey.CREDITS,
   CategoryKey.DEPOSITS,
   CategoryKey.TARIFFS,
   CategoryKey.TRANSFERS,
]

export interface CategoryMeta {
   key: CategoryKey
   label_uz: string
   label_ru: string
   description_uz: string
}

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
   [CategoryKey.CREDITS]: {
      key: CategoryKey.CREDITS,
      label_uz: 'Kreditlar',
      label_ru: 'Кредиты',
      description_uz: 'Jismoniy shaxslar uchun kredit stavkalari va shartlari',
   },
   [CategoryKey.DEPOSITS]: {
      key: CategoryKey.DEPOSITS,
      label_uz: 'Omonatlar',
      label_ru: 'Депозиты',
      description_uz: 'Omonat (depozit) foiz stavkalari va shartlari',
   },
   [CategoryKey.TARIFFS]: {
      key: CategoryKey.TARIFFS,
      label_uz: 'Tariflar',
      label_ru: 'Тарифы',
      description_uz: 'Xizmatlar va komissiyalar bo\'yicha tariflar',
   },
   [CategoryKey.TRANSFERS]: {
      key: CategoryKey.TRANSFERS,
      label_uz: "Pul o'tkazmalari",
      label_ru: 'Денежные переводы',
      description_uz: "Pul o'tkazmalari komissiyalari va shartlari",
   },
}

export const isCategoryKey = (v: unknown): v is CategoryKey =>
   typeof v === 'string' && CATEGORY_KEYS.includes(v as CategoryKey)
