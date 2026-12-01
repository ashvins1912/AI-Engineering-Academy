import { useCallback, useEffect, useState } from 'react'

export interface PublicVisitorStats {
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

// Guard against React StrictMode double-effect while still retrying transient failures
let activeTrackPromise: Promise<TrackResponse | null> | null = null
let lastSuccessfulTrack: TrackResponse | null = null

async function trackWithRetry(): Promise<TrackResponse | null> {
  if (lastSuccessfulTrack) return lastSuccessfulTrack
  if (activeTrackPromise) return activeTrackPromise

  const payload = JSON.stringify(collectNonLoginSignals())
  const retryDelaysMs = [0, 600, 1500]

  activeTrackPromise = (async () => {
    for (let attempt = 0; attempt < retryDelaysMs.length; attempt++) {
      if (retryDelaysMs[attempt] > 0) {
        await sleep(retryDelaysMs[attempt])
      }
      try {
        const res = await fetch('/api/visitors/track', {
          method: 'POST',
          credentials: 'include',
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
            lastSuccessfulTrack = data
            return data
          }
        }
      } catch {
        // Retry on transient cold-start or network error
      }
    }
    return null
  })().finally(() => {
    activeTrackPromise = null
  })

  return activeTrackPromise
}

export function useSiteVisitors() {
  const [stats, setStats] = useState<PublicVisitorStats | null>(
    () => lastSuccessfulTrack?.stats ?? null
  )
  const [isNewVisitor, setIsNewVisitor] = useState<boolean>(
    () => Boolean(lastSuccessfulTrack?.isNewVisitor)
  )
  const [loading, setLoading] = useState<boolean>(() => !lastSuccessfulTrack)

  useEffect(() => {
    let mounted = true
    trackWithRetry().then(result => {
      if (!mounted) return
      if (result?.stats) {
        setStats(result.stats)
        setIsNewVisitor(Boolean(result.isNewVisitor))
      }
      setLoading(false)
    })
    return () => {
      mounted = false
    }
  }, [])

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/visitors/stats', {
        credentials: 'include',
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
