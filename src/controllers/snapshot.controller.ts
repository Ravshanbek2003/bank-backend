import { StatusCodes } from 'http-status-codes'

import { Request, Response } from 'express'

import { isCategoryKey } from '../constants'
import { SnapshotModel } from '../models'
import { HttpException } from '../utils'

/** GET /api/snapshots — snapshotlar ro'yxati (filtrlar bilan). Og'ir maydonlarsiz. */
export const getSnapshots = async (req: Request, res: Response) => {
   const { bankSlug, category, latest } = req.query
   const page = Math.max(1, parseInt(String(req.query.page || '1'), 10))
   const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '20'), 10)))

   const query: Record<string, unknown> = {}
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
   if (latest === 'true') query.isLatest = true

   const [items, total] = await Promise.all([
      SnapshotModel.find(query)
         .select('-items -rawText')
         .sort({ fetchedAt: -1 })
         .skip((page - 1) * limit)
         .limit(limit)
         .lean(),
      SnapshotModel.countDocuments(query),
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

/** GET /api/snapshots/:id — bitta snapshot (to'liq yozuvlar bilan) */
export const getSnapshot = async (req: Request, res: Response) => {
   const snapshot = await SnapshotModel.findById(req.params.id).lean()
   if (!snapshot) {
      throw new HttpException(
         StatusCodes.NOT_FOUND,
         'Not Found',
         'Snapshot topilmadi',
      )
   }
   res.status(StatusCodes.OK).json({ success: true, data: snapshot })
}

/** GET /api/snapshots/latest?bankSlug=&category= — oxirgi holat */
export const getLatestSnapshot = async (req: Request, res: Response) => {
   const { bankSlug, category } = req.query
   if (!bankSlug || !category || !isCategoryKey(category)) {
      throw new HttpException(
         StatusCodes.BAD_REQUEST,
         'Bad Request',
         'bankSlug va toʻgʻri category talab qilinadi',
      )
   }
   const snapshot = await SnapshotModel.findOne({
      bankSlug: String(bankSlug),
      category,
      isLatest: true,
   }).lean()

   res.status(StatusCodes.OK).json({ success: true, data: snapshot })
}
