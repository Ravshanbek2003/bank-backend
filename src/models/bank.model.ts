import { Document, Schema, Types, model } from 'mongoose'

import { CategoryKey } from '../constants'
import { SourceType } from '../types'

/**
 * Bank uchun bitta kategoriya manbasi (URL + qanday o'qilishi).
 */
export interface BankSourceI {
   category: CategoryKey
   url: string
   /** 'html' yoki 'pdf' */
   sourceType: SourceType
   /** Qaysi parser ishlatiladi (masalan 'nbu' yoki 'generic') */
   adapter: string
   enabled: boolean
}

export interface BankI {
   name: string
   shortName: string
   slug: string
   website: string
   logo?: string
   /** davlat / xususiy / chet-el-kapitali */
   ownershipType?: string
   sources: BankSourceI[]
   active: boolean
}

export interface BankDocumentI extends BankI, Document {
   _id: Types.ObjectId
   createdAt: Date
   updatedAt: Date
}

const BankSourceSchema = new Schema<BankSourceI>(
   {
      category: {
         type: String,
         enum: Object.values(CategoryKey),
         required: true,
      },
      url: { type: String, required: true, trim: true },
      sourceType: {
         type: String,
         enum: ['html', 'pdf'],
         default: 'html',
      },
      adapter: { type: String, default: 'generic', trim: true },
      enabled: { type: Boolean, default: true },
   },
   { _id: false },
)

const BankSchema = new Schema<BankDocumentI>(
   {
      name: { type: String, required: true, trim: true },
      shortName: { type: String, required: true, trim: true },
      slug: { type: String, required: true, unique: true, trim: true },
      website: { type: String, required: true, trim: true },
      logo: { type: String, trim: true },
      ownershipType: { type: String, trim: true },
      sources: { type: [BankSourceSchema], default: [] },
      active: { type: Boolean, default: true },
   },
   { timestamps: true },
)

export const BankModel = model<BankDocumentI>('Bank', BankSchema)
