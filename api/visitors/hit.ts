import type { IncomingMessage, ServerResponse } from 'node:http'
import { extractClientIp, recordSiteVisit } from '../../server/visitorStore.ts'

const RATE_WINDOW_MS = 15 * 60 * 1000
const MAX_HITS = 120
const hits = new Map<string, { count: number; resetAt: number }>()

const ALLOWED_ORIGINS = new Set(
  (process.env.VISITOR_ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(origin => /^https?:\/\/[^/\s]+$/i.test(origin))
)

type ServerlessRequest = IncomingMessage & {
  ip?: string
}

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const bucket = hits.get(ip)
  if (!bucket || bucket.resetAt <= now) {
    if (hits.size > 5000) {
      for (const [k, v] of hits.entries()) {
        if (v.resetAt <= now) hits.delete(k)
      }
    }
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  if (bucket.count >= MAX_HITS) return true
  bucket.count += 1
  return false
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  const origin = req.headers.origin
  if (typeof origin === 'string' && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept')
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  if (isRateLimited(extractClientIp(req))) {
    sendJson(res, 429, { error: 'Too many requests, please retry shortly.' })
    return
  }

  try {
    const parsedUrl = new URL(req.url || '/', 'http://localhost')
    const querySignals = {
      path: parsedUrl.searchParams.get('path') || undefined,
      timezone: parsedUrl.searchParams.get('tz') || undefined,
      language: parsedUrl.searchParams.get('lang') || undefined,
      screen: parsedUrl.searchParams.get('screen') || undefined,
      platform: parsedUrl.searchParams.get('platform') || undefined
    }
    const outcome = await recordSiteVisit(req, querySignals)
    sendJson(res, 200, outcome)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown_error'
    console.error('[api/visitors/hit] error:', msg)
    sendJson(res, 500, { error: 'Unable to record site visit.' })
  }
}
