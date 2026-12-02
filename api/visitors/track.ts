import type { IncomingMessage, ServerResponse } from 'node:http'
import { extractClientIp, recordSiteVisit } from '../../server/visitorStore.ts'

const MAX_BODY_BYTES = 16 * 1024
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
  body?: unknown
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

async function readBody(req: ServerlessRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body)
      } catch {
        return {}
      }
    }
    return req.body
  }

  return new Promise((resolve, reject) => {
    let bytes = 0
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => {
      bytes += chunk.length
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('payload_too_large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        resolve({})
      }
    })
    req.on('error', () => resolve({}))
  })
}

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  const origin = req.headers.origin
  if (typeof origin === 'string' && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept')
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  if (isRateLimited(extractClientIp(req))) {
    sendJson(res, 429, { error: 'Too many requests, please retry shortly.' })
    return
  }

  try {
    const body = await readBody(req)
    const outcome = await recordSiteVisit(req, body)
    sendJson(res, 200, outcome)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown_error'
    if (msg === 'payload_too_large') {
      sendJson(res, 413, { error: 'Payload too large.' })
      return
    }
    console.error('[api/visitors/track] error:', msg)
    sendJson(res, 500, { error: 'Unable to record site visit.' })
  }
}
