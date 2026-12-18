import { enableTranslation } from './server/translator/index.mjs'
import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import {
  extractClientIp,
  getPublicVisitorStats,
  recordSiteVisit
} from './server/visitorStore.ts'

function parseCliArg(names: string[]): string | undefined {
  const args = process.argv.slice(2)
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    for (const name of names) {
      if (arg === name && i + 1 < args.length) return args[i + 1]
      if (arg.startsWith(`${name}=`)) return arg.slice(name.length + 1)
    }
  }
  return undefined
}

const cliPortRaw = parseCliArg(['--port', '-p'])
const cliPort = cliPortRaw ? Number(cliPortRaw) : NaN
const envPort = process.env.PORT ? Number(process.env.PORT) : NaN
const PORT =
  Number.isInteger(cliPort) && cliPort > 0 && cliPort < 65536
    ? cliPort
    : Number.isInteger(envPort) && envPort > 0 && envPort < 65536
      ? envPort
      : 3000
const HOST = parseCliArg(['--host']) || '0.0.0.0'

const DIST_DIR = path.resolve(process.cwd(), 'dist')
const IS_PROD =
  process.env.npm_lifecycle_event === 'start' ||
  process.env.npm_lifecycle_event === 'preview' ||
  process.env.NODE_ENV === 'production' ||
  (process.env.npm_lifecycle_event !== 'dev' &&
    process.env.NODE_ENV !== 'development' &&
    fs.existsSync(DIST_DIR))

const ALLOWED_ORIGINS = new Set(
  (process.env.VISITOR_ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(origin => /^https?:\/\/[^/\s]+$/i.test(origin))
)

function createRateLimiter(maxHits: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>()
  return (req: Request, res: Response, next: NextFunction) => {
    const key = extractClientIp(req)
    const now = Date.now()
    const bucket = hits.get(key)
    if (!bucket || bucket.resetAt <= now) {
      if (hits.size > 5000) {
        for (const [k, v] of hits.entries()) {
          if (v.resetAt <= now) hits.delete(k)
        }
      }
      hits.set(key, { count: 1, resetAt: now + windowMs })
      next()
      return
    }
    if (bucket.count >= maxHits) {
      res.status(429).json({ error: 'Too many requests, please retry shortly.' })
      return
    }
    bucket.count += 1
    next()
  }
}

function applyVisitorCors(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin
  if (typeof origin === 'string' && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept')
    if (req.method === 'OPTIONS') {
      res.status(204).end()
      return
    }
  }
  next()
}

async function startServer() {
  const app = express()
  app.set('trust proxy', true)
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))
  app.use(express.text({ type: 'text/plain', limit: '16kb' }))

  const trackLimiter = createRateLimiter(120, 15 * 60 * 1000)
  const statsLimiter = createRateLimiter(240, 15 * 60 * 1000)
  enableTranslation(app, HOST, createRateLimiter(40, 60000))

  app.use('/api/visitors', applyVisitorCors)

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store')
    res.json({ ok: true, mode: IS_PROD ? 'production' : 'development' })
  })

  app.get('/api/visitors/stats', statsLimiter, async (_req: Request, res: Response) => {
    try {
      const stats = await getPublicVisitorStats()
      res.setHeader('Cache-Control', 'no-store')
      res.json(stats)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'unknown_error'
      console.error('[visitors/stats] error:', code)
      res.status(500).json({ error: 'Unable to load visitor statistics.' })
    }
  })

  app.post('/api/visitors/track', trackLimiter, async (req: Request, res: Response) => {
    try {
      let body: unknown = req.body
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body)
        } catch {
          body = {}
        }
      }
      const outcome = await recordSiteVisit(req, body)
      res.setHeader('Cache-Control', 'no-store')
      res.json(outcome)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'unknown_error'
      console.error('[visitors/track] error:', code)
      res.status(500).json({ error: 'Unable to record site visit.' })
    }
  })

  // Lightweight GET fallback for proxies/environments that restrict POST JSON requests
  app.get('/api/visitors/hit', trackLimiter, async (req: Request, res: Response) => {
    try {
      const querySignals = {
        path: typeof req.query.path === 'string' ? req.query.path : undefined,
        timezone: typeof req.query.tz === 'string' ? req.query.tz : undefined,
        language: typeof req.query.lang === 'string' ? req.query.lang : undefined,
        screen: typeof req.query.screen === 'string' ? req.query.screen : undefined,
        platform: typeof req.query.platform === 'string' ? req.query.platform : undefined
      }
      const outcome = await recordSiteVisit(req, querySignals)
      res.setHeader('Cache-Control', 'no-store')
      res.json(outcome)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'unknown_error'
      console.error('[visitors/hit] error:', code)
      res.status(500).json({ error: 'Unable to record site visit.' })
    }
  })

  app.all('/api/{*splat}', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' })
  })

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa'
    })
    app.use(vite.middlewares)
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR))
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'))
    })
  }

  app.listen(PORT, HOST, () => {
    console.log(
      `AI Engineering Academy server (${IS_PROD ? 'production' : 'development'}) listening on http://${HOST}:${PORT}`
    )
  })
}

startServer().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
