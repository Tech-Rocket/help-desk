import { createDb } from '@help-desk/db'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set (see server/.env.example)')

export const db = createDb(url)
