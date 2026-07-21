import { Document, Schema, Types, model } from 'mongoose'

import { CategoryKey } from '../constants'
import { ScrapedItem, SourceType } from '../types'

/**
 * Snapshot — bitta bank + bitta kategoriya maʼlumotining muayyan vaqtdagi holati.
 * O'zgarishlar shu snapshotlar ketma-ketligini taqqoslash orqali aniqlanadi.
 */
export interface SnapshotI {
   bank: Types.ObjectId
   bankSlug: string
   category: CategoryKey
   sourceUrl: string
   sourceType: SourceType
   adapter: string
   items: ScrapedItem[]
   rawText: string
   /** items asosidagi barqaror hash — o'zgarganini tez aniqlash uchun */
   contentHash: string
   itemsCount: number
   ok: boolean
   error?: string
   fetchedAt: Date
   /** Shu bank+kategoriya bo'yicha eng oxirgi snapshotmi */
   isLatest: boolean
}

export interface SnapshotDocumentI extends SnapshotI, Document {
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

const SnapshotSchema = new Schema<SnapshotDocumentI>(
   {
      bank: { type: Schema.Types.ObjectId, ref: 'Bank', required: true },
      bankSlug: { type: String, required: true },
      category: {
         type: String,
         enum: Object.values(CategoryKey),
         required: true,
      },
      sourceUrl: { type: String, default: '' },
      sourceType: { type: String, enum: ['html', 'pdf'], default: 'html' },
      adapter: { type: String, default: 'generic' },
      items: { type: [ScrapedItemSchema], default: [] },
      rawText: { type: String, default: '' },
      contentHash: { type: String, required: true, index: true },
      itemsCount: { type: Number, default: 0 },
      ok: { type: Boolean, default: true },
      error: { type: String },
      fetchedAt: { type: Date, default: Date.now },
      isLatest: { type: Boolean, default: true },
   },
   { timestamps: true },
)

SnapshotSchema.index({ bank: 1, category: 1, fetchedAt: -1 })
SnapshotSchema.index({ bankSlug: 1, category: 1, isLatest: 1 })

export const SnapshotModel = model<SnapshotDocumentI>('Snapshot', SnapshotSchema)
