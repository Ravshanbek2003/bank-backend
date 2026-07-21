import { Document, Schema, Types, model } from 'mongoose'

import { CategoryKey } from '../constants'
import { ModifiedField, ScrapedItem } from '../types'

export type ChangeStatus = 'pending' | 'reviewed' | 'dismissed'

/**
 * Change — ikki ketma-ket snapshot orasidagi aniqlangan farq.
 * Bu — mutaxassisga ko'rsatiladigan asosiy obyekt: aynan o'zgargan nuqtalar.
 */
export interface ChangeI {
   bank: Types.ObjectId
   bankSlug: string
   bankName: string
   category: CategoryKey
   fromSnapshot: Types.ObjectId | null
   toSnapshot: Types.ObjectId
   added: ScrapedItem[]
   removed: ScrapedItem[]
   modified: ModifiedField[]
   counts: {
      added: number
      removed: number
      modified: number
      total: number
   }
   sourceUrl: string
   status: ChangeStatus
   reviewedAt?: Date
   reviewNote?: string
   detectedAt: Date
}

export interface ChangeDocumentI extends ChangeI, Document {
   _id: Types.ObjectId
   createdAt: Date
   updatedAt: Date
}

const ScrapedItemSchema = new Schema<ScrapedItem>(
   {
      key: { type: String, required: true },
      section: { type: String },
      label: { type: String, required: true },
      value: { type: String, default: '' },
   },
   { _id: false },
)

const ModifiedFieldSchema = new Schema<ModifiedField>(
   {
      key: { type: String, required: true },
      section: { type: String },
      label: { type: String, required: true },
      oldValue: { type: String, default: '' },
      newValue: { type: String, default: '' },
   },
   { _id: false },
)

const ChangeSchema = new Schema<ChangeDocumentI>(
   {
      bank: { type: Schema.Types.ObjectId, ref: 'Bank', required: true },
      bankSlug: { type: String, required: true },
      bankName: { type: String, required: true },
      category: {
         type: String,
         enum: Object.values(CategoryKey),
         required: true,
      },
      fromSnapshot: {
         type: Schema.Types.ObjectId,
         ref: 'Snapshot',
         default: null,
      },
      toSnapshot: {
         type: Schema.Types.ObjectId,
         ref: 'Snapshot',
         required: true,
      },
      added: { type: [ScrapedItemSchema], default: [] },
      removed: { type: [ScrapedItemSchema], default: [] },
      modified: { type: [ModifiedFieldSchema], default: [] },
      counts: {
         added: { type: Number, default: 0 },
         removed: { type: Number, default: 0 },
         modified: { type: Number, default: 0 },
         total: { type: Number, default: 0 },
      },
      sourceUrl: { type: String, default: '' },
      status: {
         type: String,
         enum: ['pending', 'reviewed', 'dismissed'],
         default: 'pending',
      },
      reviewedAt: { type: Date },
      reviewNote: { type: String },
      detectedAt: { type: Date, default: Date.now },
   },
   { timestamps: true },
)

ChangeSchema.index({ status: 1, detectedAt: -1 })
ChangeSchema.index({ bank: 1, category: 1, detectedAt: -1 })

export const ChangeModel = model<ChangeDocumentI>('Change', ChangeSchema)
