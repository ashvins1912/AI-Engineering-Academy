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

// Guard against React StrictMode double-effect sending two POSTs on initial mount
let initialTrackPromise: Promise<TrackResponse | null> | null = null

async function trackOnce(): Promise<TrackResponse | null> {
  if (!initialTrackPromise) {
    initialTrackPromise = fetch('/api/visitors/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(collectNonLoginSignals())
    })
      .then(async res => {
        if (!res.ok) return null
        return (await res.json()) as TrackResponse
      })
      .catch(() => null)
  }
  return initialTrackPromise
}

export function useSiteVisitors() {
  const [stats, setStats] = useState<PublicVisitorStats | null>(null)
  const [isNewVisitor, setIsNewVisitor] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    trackOnce().then(result => {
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
      const res = await fetch('/api/visitors/stats', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as PublicVisitorStats
      setStats(data)
    } catch {
      // Keep last known stats when offline
    }
  }, [])

  return { stats, isNewVisitor, loading, refreshStats }
}
