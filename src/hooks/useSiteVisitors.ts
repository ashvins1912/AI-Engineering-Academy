import { useCallback, useEffect, useState } from 'react'

export interface PublicVisitorStats {
  localOnly?: boolean
  uniqueVisitors: number
  totalVisits: number
  activeLast24h: number
  topRegions: { label: string; count: number }[]
  deviceBreakdown: { label: string; count: number }[]
  protection: {
    cipher: 'AES-256-GCM'
    hash: 'HMAC-SHA256'
    storage: 'Encrypted Backend JSON'
    persistentKeyConfigured: boolean
  }
  lastUpdatedAt: string
}

interface TrackResponse {
  isNewVisitor: boolean
  stats: PublicVisitorStats
}

interface NavigatorWithExtras extends Navigator {
  deviceMemory?: number
  connection?: {
    effectiveType?: string
  }
}

function collectNonLoginSignals() {
  const nav = navigator as NavigatorWithExtras
  let referrerHost: string | undefined
  try {
    if (document.referrer) {
      referrerHost = new URL(document.referrer).hostname
    }
  } catch {
    referrerHost = undefined
  }

  let timezone: string | undefined
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    timezone = undefined
  }

  return {
    path: window.location.pathname || '/',
    referrerHost,
    timezone,
    language: nav.language || undefined,
    languages: Array.isArray(nav.languages) ? nav.languages.slice(0, 6) : undefined,
    screen: `${window.screen.width}x${window.screen.height}`,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    colorDepth: window.screen.colorDepth,
    pixelRatio: window.devicePixelRatio,
    platform: nav.platform || undefined,
    hardwareConcurrency: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined,
    deviceMemory: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined,
    touchPoints: typeof nav.maxTouchPoints === 'number' ? nav.maxTouchPoints : undefined,
    connectionType: nav.connection?.effectiveType || undefined
  }
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || ''
  return ct.toLowerCase().includes('application/json')
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms))
}

function resolveApiBase(): string {
  const raw = (import.meta.env.VITE_VISITOR_API_BASE as string | undefined)?.trim()
  if (raw) {
    try {
      const parsed = new URL(raw)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin + parsed.pathname.replace(/\/+$/, '')
      }
    } catch {
      // Ignore invalid env URL and fall back to same-origin
    }
  }
  return ''
}

const API_BASE = resolveApiBase()
const IS_CROSS_ORIGIN = Boolean(API_BASE)
const LOCAL_FALLBACK_KEY = 'ai_academy_local_visits_v1'
const LOCAL_BURST_MS = 30_000

function recordStaticFallbackVisit(): TrackResponse {
  const now = Date.now()
  const nowIso = new Date(now).toISOString()
  let totalVisits = 1
  let lastVisitAt = 0
  let isNewVisitor = true

  try {
    const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as {
        totalVisits?: number
        lastVisitAt?: number
      }
      if (typeof parsed.totalVisits === 'number' && parsed.totalVisits >= 1) {
        isNewVisitor = false
        lastVisitAt = typeof parsed.lastVisitAt === 'number' ? parsed.lastVisitAt : 0
        totalVisits =
          now - lastVisitAt >= LOCAL_BURST_MS ? parsed.totalVisits + 1 : parsed.totalVisits
      }
    }
    window.localStorage.setItem(
      LOCAL_FALLBACK_KEY,
      JSON.stringify({ totalVisits, lastVisitAt: now })
    )
  } catch {
    // Storage unavailable (private mode); return current session count of 1
  }

  return {
    isNewVisitor,
    stats: {
      localOnly: true,
      uniqueVisitors: 1,
      totalVisits,
      activeLast24h: 1,
      topRegions: [],
      deviceBreakdown: [],
      protection: {
        cipher: 'AES-256-GCM',
        hash: 'HMAC-SHA256',
        storage: 'Encrypted Backend JSON',
        persistentKeyConfigured: false
      },
      lastUpdatedAt: nowIso
    }
  }
}

// Guard against React StrictMode double-effect while still retrying transient failures
let activeTrackPromise: Promise<{ result: TrackResponse; fromBackend: boolean } | null> | null =
  null
let lastBackendTrack: TrackResponse | null = null
let lastFallbackTrack: TrackResponse | null = null
let backendConfirmedAbsent = false

type BackendAttemptOutcome =
  | { status: 'ok'; data: TrackResponse }
  | { status: 'absent' }
  | { status: 'transient' }

async function tryBackendTrack(
  signals: ReturnType<typeof collectNonLoginSignals>,
  payload: string
): Promise<BackendAttemptOutcome> {
  const credentials: RequestCredentials = IS_CROSS_ORIGIN ? 'omit' : 'include'
  let postWasAbsent = false

  // 1. Primary: POST /api/visitors/track with full non-login signals
  try {
    const res = await fetch(`${API_BASE}/api/visitors/track`, {
      method: 'POST',
      credentials,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: payload
    })
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as TrackResponse
      if (data?.stats && typeof data.stats.uniqueVisitors === 'number') {
        return { status: 'ok', data }
      }
    } else if (res.status === 404 || (res.ok && !isJsonResponse(res))) {
      // Static-only host returned 404 or SPA index.html
      postWasAbsent = true
    }
  } catch {
    // Fall through to GET fallback
  }

  // If POST itself returned 404 or SPA HTML, skip redundant retries (no API backend mounted)
  if (postWasAbsent) {
    return { status: 'absent' }
  }

  // 2. Fallback: GET /api/visitors/hit (survives strict proxies that return 405/403 on POST JSON)
  try {
    const params = new URLSearchParams()
    if (signals.path) params.set('path', signals.path)
    if (signals.timezone) params.set('tz', signals.timezone)
    if (signals.language) params.set('lang', signals.language)
    if (signals.screen) params.set('screen', signals.screen)
    if (signals.platform) params.set('platform', signals.platform)

    const res = await fetch(`${API_BASE}/api/visitors/hit?${params.toString()}`, {
      method: 'GET',
      credentials,
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    })
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as TrackResponse
      if (data?.stats && typeof data.stats.uniqueVisitors === 'number') {
        return { status: 'ok', data }
      }
    } else if (res.status === 404 || (res.ok && !isJsonResponse(res))) {
      return { status: 'absent' }
    }
  } catch {
    // Handled by retry loop
  }

  return { status: 'transient' }
}

async function trackWithRetry(): Promise<{ result: TrackResponse; fromBackend: boolean } | null> {
  if (lastBackendTrack) return { result: lastBackendTrack, fromBackend: true }
  if (backendConfirmedAbsent && lastFallbackTrack) {
    return { result: lastFallbackTrack, fromBackend: false }
  }
  if (activeTrackPromise) return activeTrackPromise

  const signals = collectNonLoginSignals()
  const payload = JSON.stringify(signals)
  const retryDelaysMs = [0, 800, 2000, 3500]

  activeTrackPromise = (async () => {
    for (let attempt = 0; attempt < retryDelaysMs.length; attempt++) {
      if (retryDelaysMs[attempt] > 0) {
        await sleep(retryDelaysMs[attempt])
      }
      const outcome = await tryBackendTrack(signals, payload)
      if (outcome.status === 'ok') {
        lastBackendTrack = outcome.data
        return { result: outcome.data, fromBackend: true }
      }
      if (outcome.status === 'absent') {
        backendConfirmedAbsent = true
        break
      }
    }

    // Only used when deployed as a purely static site with no /api/visitors backend
    if (!lastFallbackTrack) {
      lastFallbackTrack = recordStaticFallbackVisit()
    }
    return { result: lastFallbackTrack, fromBackend: false }
  })().finally(() => {
    activeTrackPromise = null
  })

  return activeTrackPromise
}

export function useSiteVisitors() {
  const [stats, setStats] = useState<PublicVisitorStats | null>(
    () => lastBackendTrack?.stats ?? lastFallbackTrack?.stats ?? null
  )
  const [isNewVisitor, setIsNewVisitor] = useState<boolean>(
    () => Boolean(lastBackendTrack?.isNewVisitor ?? lastFallbackTrack?.isNewVisitor)
  )
  const [loading, setLoading] = useState<boolean>(() => !lastBackendTrack && !lastFallbackTrack)

  useEffect(() => {
    let mounted = true
    const runTrack = () => {
      trackWithRetry().then(outcome => {
        if (!mounted) return
        if (outcome?.result?.stats) {
          setStats(outcome.result.stats)
          setIsNewVisitor(Boolean(outcome.result.isNewVisitor))
        }
        setLoading(false)
      })
    }

    runTrack()

    const retryIfNoBackend = () => {
      if (!lastBackendTrack && !backendConfirmedAbsent && document.visibilityState === 'visible') {
        runTrack()
      }
    }
    window.addEventListener('online', retryIfNoBackend)
    document.addEventListener('visibilitychange', retryIfNoBackend)

    return () => {
      mounted = false
      window.removeEventListener('online', retryIfNoBackend)
      document.removeEventListener('visibilitychange', retryIfNoBackend)
    }
  }, [])

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/visitors/stats`, {
        credentials: IS_CROSS_ORIGIN ? 'omit' : 'include',
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      })
      if (!res.ok || !isJsonResponse(res)) return
      const data = (await res.json()) as PublicVisitorStats
      if (typeof data.uniqueVisitors === 'number') {
        setStats(data)
      }
    } catch {
      // Keep last known stats when offline
    }
  }, [])

  return { stats, isNewVisitor, loading, refreshStats }
}
