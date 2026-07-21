import { StatusCodes } from 'http-status-codes'

import { Request, Response } from 'express'

import { isCategoryKey } from '../constants'
import { ScanRunModel } from '../models'
import { runScan } from '../scraper/scan.service'
import { HttpException } from '../utils'

/**
 * POST /api/scan — qo'lda skanerlashni ishga tushirish.
 * body (ixtiyoriy): { bankSlug?, category? } — faqat tanlangan bank/kategoriya.
 */
export const triggerScan = async (req: Request, res: Response) => {
   const { bankSlug, category } = req.body as {
      bankSlug?: string
      category?: string
   }

   if (category && !isCategoryKey(category)) {
      throw new HttpException(
         StatusCodes.BAD_REQUEST,
         'Bad Request',
         'Notoʻgʻri kategoriya',
      )
   }

   const run = await runScan('manual', { bankSlug, category })

   res.status(StatusCodes.OK).json({
      success: true,
      message: 'Skanerlash yakunlandi',
      data: run,
   })
}

/** GET /api/scan/runs — skanerlash tarixi */
export const getScanRuns = async (req: Request, res: Response) => {
   const page = Math.max(1, parseInt(String(req.query.page || '1'), 10))
   const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'), 10)))

   const [items, total] = await Promise.all([
      ScanRunModel.find({})
         .select('-results')
         .sort({ startedAt: -1 })
         .skip((page - 1) * limit)
         .limit(limit)
         .lean(),
      ScanRunModel.countDocuments({}),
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

/** GET /api/scan/runs/:id — bitta skanerlash tafsiloti (har bir target natijasi) */
export const getScanRun = async (req: Request, res: Response) => {
   const run = await ScanRunModel.findById(req.params.id).lean()
   if (!run) {
      throw new HttpException(
         StatusCodes.NOT_FOUND,
         'Not Found',
         'Skanerlash topilmadi',
      )
   }
   res.status(StatusCodes.OK).json({ success: true, data: run })
}
