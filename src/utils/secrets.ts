import dotenv from 'dotenv'
import fs from 'fs'

if (fs.existsSync('.env')) {
   dotenv.config({ path: '.env' })
} else {
   console.error('.env file not found!')
}

// Mongo ulanish manzili — ikkala nomlanishni ham qo'llab-quvvatlaymiz
const MONGO_URI = (process.env.MONGODB_URI ||
   process.env.MONGO_URI ||
   '') as string

const IP = (process.env.IP as string) || ''
const PORT = parseInt(process.env.PORT as string, 10) || 8091
const NODE_ENV = (process.env.NODE_ENV as string) || 'development'
const BASE_URL = (process.env.BASE_URL as string) || `http://localhost:${PORT}`
const DNS_SERVERS = (process.env.DNS_SERVERS as string) || ''

// Skaner (kuzatuv) sozlamalari
const SCAN_CRON = (process.env.SCAN_CRON as string) || '0 */6 * * *'
const SCAN_ON_STARTUP =
   String(process.env.SCAN_ON_STARTUP || 'false').toLowerCase() === 'true'
const SCAN_CONCURRENCY =
   parseInt(process.env.SCAN_CONCURRENCY as string, 10) || 4
const HTTP_TIMEOUT = parseInt(process.env.HTTP_TIMEOUT as string, 10) || 30000

// AI (ixtiyoriy — hozircha xulosa uchun ishlatilmaydi)
const OPENAI_API_KEY = (process.env.OPENAI_API_KEY as string) || ''
const OPENAI_MODEL = (process.env.OPENAI_MODEL as string) || 'gpt-4o-mini'

export {
   MONGO_URI,
   IP,
   PORT,
   NODE_ENV,
   BASE_URL,
   DNS_SERVERS,
   SCAN_CRON,
   SCAN_ON_STARTUP,
   SCAN_CONCURRENCY,
   HTTP_TIMEOUT,
   OPENAI_API_KEY,
   OPENAI_MODEL,
}
