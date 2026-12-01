import mongoose, { Schema, model, models } from 'mongoose'

export interface IUser {
  _id: mongoose.Types.ObjectId
  email: string
  name: string
  passwordHash: string
  plan: 'free' | 'pro' | 'business'
  createdAt: Date
}
const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, default: '', trim: true, maxlength: 80 },
  passwordHash: { type: String, required: true, select: false },
  plan: { type: String, default: 'free' },
}, { timestamps: true })

/**
 * A seller's connected eBay account (OAuth user tokens, encrypted). Removed when the
 * seller disconnects, deletes their Selllix account, or eBay sends a Marketplace
 * Account Deletion notification for that eBay user.
 */
export interface IEbayConnection {
  userId: string
  env: 'sandbox' | 'production'
  ebayUserId: string
  ebayUsername: string
  accessToken: string
  refreshToken: string
  accessExpiresAt: Date
  refreshExpiresAt: Date | null
  scopes: string[]
}
const EbayConnectionSchema = new Schema<IEbayConnection>({
  userId: { type: String, required: true, index: true },
  env: { type: String, required: true },
  ebayUserId: { type: String, default: '', index: true },
  ebayUsername: { type: String, default: '', index: true },
  accessToken: { type: String, required: true, select: false },
  refreshToken: { type: String, required: true, select: false },
  accessExpiresAt: { type: Date, required: true },
  refreshExpiresAt: { type: Date, default: null },
  scopes: { type: [String], default: [] },
}, { timestamps: true })
EbayConnectionSchema.index({ userId: 1, env: 1 }, { unique: true })

/** Every Marketplace Account Deletion notification received. eBay ids are stored as SHA-256 hashes only. */
export interface IDeletionNotice {
  notificationId: string
  ebayUserId: string
  ebayUsername: string
  verified: boolean
  removed: number
  receivedAt: Date
}
const DeletionNoticeSchema = new Schema<IDeletionNotice>({
  notificationId: { type: String, default: '' },
  ebayUserId: { type: String, default: '' },
  ebayUsername: { type: String, default: '' },
  verified: { type: Boolean, default: false },
  removed: { type: Number, default: 0 },
  receivedAt: { type: Date, default: Date.now },
})
DeletionNoticeSchema.index({ receivedAt: 1 }, { expireAfterSeconds: 365 * 86_400 })

export interface IContactMessage { name: string; email: string; subject: string; message: string; createdAt: Date }
const ContactMessageSchema = new Schema<IContactMessage>({
  name: { type: String, maxlength: 120 },
  email: { type: String, maxlength: 200 },
  subject: { type: String, maxlength: 200 },
  message: { type: String, maxlength: 5000 },
}, { timestamps: true })

/** One row per research search, for daily plan limits and the recent searches list. */
export interface ISearchLog { userId: string; tool: string; query: string; createdAt: Date }
const SearchLogSchema = new Schema<ISearchLog>({
  userId: { type: String, required: true },
  tool: { type: String, required: true },
  query: { type: String, maxlength: 200 },
}, { timestamps: { createdAt: true, updatedAt: false } })
SearchLogSchema.index({ userId: 1, createdAt: -1 })
SearchLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 86_400 })

/** Short-lived cache of eBay API responses (public marketplace data only). */
export interface IApiCache { key: string; data: unknown; expiresAt: Date }
const ApiCacheSchema = new Schema<IApiCache>({
  key: { type: String, required: true, unique: true },
  data: { type: Schema.Types.Mixed },
  expiresAt: { type: Date, required: true },
})
ApiCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const SearchLog = (models.SearchLog as mongoose.Model<ISearchLog>) ?? model<ISearchLog>('SearchLog', SearchLogSchema)
export const ApiCache = (models.ApiCache as mongoose.Model<IApiCache>) ?? model<IApiCache>('ApiCache', ApiCacheSchema)
export const User = (models.User as mongoose.Model<IUser>) ?? model<IUser>('User', UserSchema)
export const EbayConnection = (models.EbayConnection as mongoose.Model<IEbayConnection>) ?? model<IEbayConnection>('EbayConnection', EbayConnectionSchema)
export const DeletionNotice = (models.DeletionNotice as mongoose.Model<IDeletionNotice>) ?? model<IDeletionNotice>('DeletionNotice', DeletionNoticeSchema)
export const ContactMessage = (models.ContactMessage as mongoose.Model<IContactMessage>) ?? model<IContactMessage>('ContactMessage', ContactMessageSchema)
