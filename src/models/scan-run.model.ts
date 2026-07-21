import { Document, Schema, Types, model } from 'mongoose'

import { CategoryKey } from '../constants'

export type ScanTrigger = 'cron' | 'manual' | 'startup'

/** Bitta bank+kategoriya bo'yicha skaner natijasi (audit) */
export interface ScanTargetResultI {
   bankSlug: string
   bankName: string
   category: CategoryKey
   ok: boolean
   changed: boolean
   itemsCount: number
   changeId?: Types.ObjectId
   error?: string
}

export interface ScanRunI {
   trigger: ScanTrigger
   startedAt: Date
   finishedAt?: Date
   durationMs?: number
   totalTargets: number
   succeeded: number
   failed: number
   changed: number
   results: ScanTargetResultI[]
}

export interface ScanRunDocumentI extends ScanRunI, Document {
   _id: Types.ObjectId
}

const ScanTargetResultSchema = new Schema<ScanTargetResultI>(
   {
      bankSlug: { type: String, required: true },
      bankName: { type: String, default: '' },
      category: { type: String, enum: Object.values(CategoryKey), required: true },
      ok: { type: Boolean, default: false },
      changed: { type: Boolean, default: false },
      itemsCount: { type: Number, default: 0 },
      changeId: { type: Schema.Types.ObjectId, ref: 'Change' },
      error: { type: String },
   },
   { _id: false },
)

const ScanRunSchema = new Schema<ScanRunDocumentI>(
   {
      trigger: {
         type: String,
         enum: ['cron', 'manual', 'startup'],
         default: 'manual',
      },
      startedAt: { type: Date, default: Date.now },
      finishedAt: { type: Date },
      durationMs: { type: Number },
      totalTargets: { type: Number, default: 0 },
      succeeded: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      changed: { type: Number, default: 0 },
      results: { type: [ScanTargetResultSchema], default: [] },
   },
   { timestamps: true },
)

ScanRunSchema.index({ startedAt: -1 })

export const ScanRunModel = model<ScanRunDocumentI>('ScanRun', ScanRunSchema)
