// Local test database only (never used in production): an in-memory MongoDB on port 27030.
import { MongoMemoryServer } from 'mongodb-memory-server'
const m = await MongoMemoryServer.create({ instance: { port: 27030, dbName: 'selllix' } })
console.log('dev db ready', m.getUri())
setInterval(() => {}, 1 << 30)
