import { StatusCodes } from 'http-status-codes'

import { Request, Response } from 'express'

import { CATEGORIES, CATEGORY_KEYS } from '../constants'
import {
   BankModel,
   ChangeModel,
   ScanRunModel,
   SnapshotModel,
} from '../models'

/**
 * GET /api/dashboard — umumiy ko'rsatkichlar (barcha maʼlumot bir joyda).
 */
export const getDashboard = async (_req: Request, res: Response) => {
   const [
      banksTotal,
      banksActive,
      snapshotsTotal,
      changesTotal,
      pendingChanges,
      changesByCategoryAgg,
      changesByStatusAgg,
      recentChanges,
      topBanksAgg,
      lastScan,
      monitoredAgg,
   ] = await Promise.all([
      BankModel.countDocuments({}),
      BankModel.countDocuments({ active: true }),
      SnapshotModel.countDocuments({}),
      ChangeModel.countDocuments({}),
      ChangeModel.countDocuments({ status: 'pending' }),
      ChangeModel.aggregate([
         { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      ChangeModel.aggregate([
         { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      ChangeModel.find({})
         .sort({ detectedAt: -1 })
         .limit(10)
         .select('-added -removed -modified')
         .lean(),
      ChangeModel.aggregate([
         {
            $group: {
               _id: { bankSlug: '$bankSlug', bankName: '$bankName' },
               count: { $sum: 1 },
               pending: {
                  $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
               },
            },
         },
         { $sort: { count: -1 } },
         { $limit: 10 },
      ]),
      ScanRunModel.findOne({}).sort({ startedAt: -1 }).lean(),
      BankModel.aggregate([
         { $unwind: '$sources' },
         { $match: { 'sources.enabled': true } },
         { $count: 'total' },
      ]),
   ])

   // Kategoriya bo'yicha o'zgarishlar (barcha 4 kategoriya ko'rsatiladi)
   const catMap = new Map<string, number>(
      changesByCategoryAgg.map((c: any) => [c._id, c.count]),
   )
   const changesByCategory = CATEGORY_KEYS.map(key => ({
      category: key,
      label_uz: CATEGORIES[key].label_uz,
      count: catMap.get(key) || 0,
   }))

   const changesByStatus = changesByStatusAgg.reduce(
      (acc: Record<string, number>, s: any) => {
         acc[s._id] = s.count
         return acc
      },
      { pending: 0, reviewed: 0, dismissed: 0 },
   )

   res.status(StatusCodes.OK).json({
      success: true,
      data: {
         totals: {
            banksTotal,
            banksActive,
            categories: CATEGORY_KEYS.length,
            monitoredSources: monitoredAgg[0]?.total || 0,
            snapshots: snapshotsTotal,
            changes: changesTotal,
            pendingChanges,
         },
         changesByCategory,
         changesByStatus,
         topBanksByChanges: topBanksAgg.map((b: any) => ({
            bankSlug: b._id.bankSlug,
            bankName: b._id.bankName,
            count: b.count,
            pending: b.pending,
         })),
         recentChanges,
         lastScan: lastScan
            ? {
                 _id: lastScan._id,
                 trigger: lastScan.trigger,
                 startedAt: lastScan.startedAt,
                 finishedAt: lastScan.finishedAt,
                 totalTargets: lastScan.totalTargets,
                 succeeded: lastScan.succeeded,
                 failed: lastScan.failed,
                 changed: lastScan.changed,
              }
            : null,
      },
   })
}
