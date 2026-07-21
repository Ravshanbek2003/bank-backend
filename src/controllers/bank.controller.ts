import { StatusCodes } from 'http-status-codes'

import { Request, Response } from 'express'

import { CATEGORIES, CATEGORY_KEYS, isCategoryKey } from '../constants'
import { BankModel } from '../models'
import { HttpException } from '../utils'

/** GET /api/banks — barcha banklar ro'yxati */
export const getBanks = async (req: Request, res: Response) => {
   const { active, q } = req.query
   const query: Record<string, unknown> = {}
   if (active === 'true') query.active = true
   if (active === 'false') query.active = false
   if (q) {
      query.$or = [
         { name: { $regex: String(q), $options: 'i' } },
         { shortName: { $regex: String(q), $options: 'i' } },
         { slug: { $regex: String(q), $options: 'i' } },
      ]
   }

   const banks = await BankModel.find(query).sort({ shortName: 1 }).lean()
   res.status(StatusCodes.OK).json({
      success: true,
      count: banks.length,
      data: banks,
   })
}

/** GET /api/banks/:slug — bitta bank */
export const getBank = async (req: Request, res: Response) => {
   const bank = await BankModel.findOne({ slug: req.params.slug }).lean()
   if (!bank) {
      throw new HttpException(StatusCodes.NOT_FOUND, 'Not Found', 'Bank topilmadi')
   }
   res.status(StatusCodes.OK).json({ success: true, data: bank })
}

/**
 * PUT /api/banks/:slug/sources — bankning kuzatiladigan manbalarini yangilash.
 * Mutaxassis qaysi URL/PDF va qaysi kategoriya kuzatilishini shu yerda sozlaydi.
 */
export const updateBankSources = async (req: Request, res: Response) => {
   const { sources } = req.body as {
      sources?: Array<{
         category: string
         url: string
         sourceType?: 'html' | 'pdf'
         adapter?: string
         enabled?: boolean
      }>
   }

   if (!Array.isArray(sources)) {
      throw new HttpException(
         StatusCodes.BAD_REQUEST,
         'Bad Request',
         'sources massiv bo\'lishi kerak',
      )
   }

   for (const s of sources) {
      if (!isCategoryKey(s.category)) {
         throw new HttpException(
            StatusCodes.BAD_REQUEST,
            'Bad Request',
            `Notoʻgʻri kategoriya: ${s.category}. Ruxsat etilgan: ${CATEGORY_KEYS.join(', ')}`,
         )
      }
      if (!s.url || typeof s.url !== 'string') {
         throw new HttpException(
            StatusCodes.BAD_REQUEST,
            'Bad Request',
            'Har bir manbada url bo\'lishi shart',
         )
      }
   }

   const bank = await BankModel.findOneAndUpdate(
      { slug: req.params.slug },
      {
         $set: {
            sources: sources.map(s => ({
               category: s.category,
               url: s.url,
               sourceType: s.sourceType || 'html',
               adapter: s.adapter || 'generic',
               enabled: s.enabled !== false,
            })),
         },
      },
      { new: true },
   )

   if (!bank) {
      throw new HttpException(StatusCodes.NOT_FOUND, 'Not Found', 'Bank topilmadi')
   }

   res.status(StatusCodes.OK).json({ success: true, data: bank })
}

/** GET /api/categories — kuzatiladigan bo'limlar */
export const getCategories = async (_req: Request, res: Response) => {
   res.status(StatusCodes.OK).json({
      success: true,
      data: CATEGORY_KEYS.map(k => CATEGORIES[k]),
   })
}
