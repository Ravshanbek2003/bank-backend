import { StatusCodes } from 'http-status-codes'

import { Request, Response } from 'express'

import { isCategoryKey } from '../constants'
import { ChangeModel, ChangeStatus } from '../models'
import { HttpException } from '../utils'

const VALID_STATUS: ChangeStatus[] = ['pending', 'reviewed', 'dismissed']

/**
 * GET /api/changes — aniqlangan o'zgarishlar feed'i (mutaxassis uchun asosiy ekran).
 * Filtrlar: status, bankSlug, category. Sahifalash bilan.
 */
export const getChanges = async (req: Request, res: Response) => {
   const { status, bankSlug, category } = req.query
   const page = Math.max(1, parseInt(String(req.query.page || '1'), 10))
   const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '20'), 10)))

   const query: Record<string, unknown> = {}
   if (status) {
      if (!VALID_STATUS.includes(status as ChangeStatus)) {
         throw new HttpException(
            StatusCodes.BAD_REQUEST,
            'Bad Request',
            `Notoʻgʻri status. Ruxsat etilgan: ${VALID_STATUS.join(', ')}`,
         )
      }
      query.status = status
   }
   if (bankSlug) query.bankSlug = String(bankSlug)
   if (category) {
      if (!isCategoryKey(category)) {
         throw new HttpException(
            StatusCodes.BAD_REQUEST,
            'Bad Request',
            'Notoʻgʻri kategoriya',
         )
      }
      query.category = category
   }

   const [items, total] = await Promise.all([
      ChangeModel.find(query)
         .sort({ detectedAt: -1 })
         .skip((page - 1) * limit)
         .limit(limit)
         .lean(),
      ChangeModel.countDocuments(query),
   ])

   res.status(StatusCodes.OK).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: items,
   })
}

/** GET /api/changes/:id — bitta o'zgarish (eski/yangi snapshot bilan) */
export const getChange = async (req: Request, res: Response) => {
   const change = await ChangeModel.findById(req.params.id)
      .populate('fromSnapshot')
      .populate('toSnapshot')
      .lean()
   if (!change) {
      throw new HttpException(
         StatusCodes.NOT_FOUND,
         'Not Found',
         'O\'zgarish topilmadi',
      )
   }
   res.status(StatusCodes.OK).json({ success: true, data: change })
}

/**
 * PATCH /api/changes/:id/review — o'zgarishni ko'rib chiqilgan/rad etilgan deb belgilash.
 * body: { status: 'reviewed' | 'dismissed' | 'pending', note?: string }
 */
export const reviewChange = async (req: Request, res: Response) => {
   const { status, note } = req.body as { status?: string; note?: string }
   if (!status || !VALID_STATUS.includes(status as ChangeStatus)) {
      throw new HttpException(
         StatusCodes.BAD_REQUEST,
         'Bad Request',
         `status majburiy. Ruxsat etilgan: ${VALID_STATUS.join(', ')}`,
      )
   }

   const update: Record<string, unknown> = { status }
   if (status === 'pending') {
      update.reviewedAt = null
   } else {
      update.reviewedAt = new Date()
   }
   if (typeof note === 'string') update.reviewNote = note

   const change = await ChangeModel.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true },
   ).lean()

   if (!change) {
      throw new HttpException(
         StatusCodes.NOT_FOUND,
         'Not Found',
         'O\'zgarish topilmadi',
      )
   }

   res.status(StatusCodes.OK).json({ success: true, data: change })
}
