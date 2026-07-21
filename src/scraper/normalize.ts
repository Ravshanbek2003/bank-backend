import crypto from 'crypto'

import { ScrapedItem } from '../types'

/**
 * Matnni normallashtirish: ortiqcha bo'shliqlar, ko'rinmas belgilar olib tashlanadi.
 * Taqqoslash barqaror bo'lishi uchun ishlatiladi.
 */
export const normalizeText = (input: string | null | undefined): string => {
   if (!input) return ''
   return input
      .replace(/ /g, ' ') // no-break space
      .replace(/[​-‍﻿]/g, '') // zero-width belgilar
      .replace(/\r/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .join('\n')
      .trim()
}

/** Bitta qatorni normallashtirish (kalit hosil qilish uchun) */
export const normalizeLine = (input: string): string =>
   normalizeText(input).replace(/\n/g, ' ').replace(/\s+/g, ' ').trim()

/**
 * Yozuv uchun barqaror kalit: section + label asosida.
 * Kichik harf, tinish belgilarisiz — matn biroz o'zgarsa ham bir xil qoladi.
 */
export const makeKey = (section: string | undefined, label: string): string => {
   const base = `${section || ''}::${label}`
   return base
      .toLowerCase()
      .replace(/[’'`"“”]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
}

/**
 * Xom yozuvlarni normallashtirilgan ScrapedItem ro'yxatiga aylantirish.
 * Bo'sh label'lar tashlab yuboriladi, dublikat kalitlar birlashtiriladi.
 */
export const normalizeItems = (
   raw: Array<{ section?: string; label: string; value?: string }>,
): ScrapedItem[] => {
   const map = new Map<string, ScrapedItem>()
   for (const r of raw) {
      const label = normalizeLine(r.label)
      if (!label) continue
      const section = r.section ? normalizeLine(r.section) : undefined
      const value = normalizeLine(r.value || '')
      const key = makeKey(section, label)
      if (!key) continue
      // Bir xil kalit uchrasa — qiymati bor bo'lganini afzal ko'ramiz
      const existing = map.get(key)
      if (existing) {
         if (!existing.value && value) existing.value = value
         continue
      }
      map.set(key, { key, section, label, value })
   }
   return [...map.values()]
}

/**
 * Yozuvlar to'plamining barqaror hashi (tartibdan qat'i nazar bir xil).
 */
export const hashItems = (items: ScrapedItem[]): string => {
   const stable = [...items]
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(i => `${i.key}=${i.value}`)
      .join('\n')
   return crypto.createHash('sha256').update(stable).digest('hex')
}

/** Xom matnning hashi (zaxira taqqoslash uchun) */
export const hashText = (text: string): string =>
   crypto.createHash('sha256').update(normalizeText(text)).digest('hex')
