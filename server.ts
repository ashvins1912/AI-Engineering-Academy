import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import {
  extractClientIp,
  getPublicVisitorStats,
  recordSiteVisit
} from './server/visitorStore.ts'

const PORT = Number(process.env.PORT) || 3000
const DIST_DIR = path.resolve(process.cwd(), 'dist')
const IS_DEV_SCRIPT = process.env.npm_lifecycle_event === 'dev'
const IS_PROD =
  !IS_DEV_SCRIPT &&
  (process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    (Boolean(process.env.K_SERVICE) && fs.existsSync(DIST_DIR)))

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

async function startServer() {
  const app = express()
  app.set('trust proxy', true)
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  const trackLimiter = createRateLimiter(120, 15 * 60 * 1000)
  const statsLimiter = createRateLimiter(240, 15 * 60 * 1000)

  app.get('/api/health', (_req: Request, res: Response) => {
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
      const outcome = await recordSiteVisit(req, req.body)
      res.setHeader('Cache-Control', 'no-store')
      res.json(outcome)
    } catch (err) {
      const code = err instanceof Error ? err.message : 'unknown_error'
      console.error('[visitors/track] error:', code)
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `AI Engineering Academy server (${IS_PROD ? 'production' : 'development'}) listening on http://0.0.0.0:${PORT}`
    )
  })
}

startServer().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
