import mongoose from 'mongoose'

const g = globalThis as typeof globalThis & { __sxMongo?: Promise<typeof mongoose> }

/** One shared MongoDB connection per server process. */
export function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  g.__sxMongo ??= mongoose.connect(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 }).catch(e => { g.__sxMongo = undefined; throw e })
  return g.__sxMongo
}
