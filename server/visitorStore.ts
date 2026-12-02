import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
export interface VisitorHttpRequest {
  headers: Record<string, string | string[] | undefined>
  ip?: string
  socket?: {
    remoteAddress?: string
  } | null
}

export interface EncryptedEnvelope {
  alg: 'aes-256-gcm'
  iv: string
  tag: string
  ciphertext: string
}

export interface ClientVisitorSignals {
  path?: string
  referrerHost?: string
  timezone?: string
  language?: string
  languages?: string[]
  screen?: string
  viewport?: string
  colorDepth?: number
  pixelRatio?: number
  platform?: string
  hardwareConcurrency?: number
  deviceMemory?: number
  touchPoints?: number
  connectionType?: string
}

export interface GeoSnapshot {
  country: string
  countryCode: string
  region: string
  city: string
  timezone: string
  coordinates: string | null
  source: 'proxy-header' | 'ip-geo' | 'browser-timezone' | 'unknown'
}

export interface VisitorSensitiveProfile {
  capturedAt: string
  ipAddress: string
  macAddressNote: string
  location: GeoSnapshot
  userAgent: string
  acceptLanguage: string
  browserFamily: string
  osFamily: string
  deviceType: 'desktop' | 'tablet' | 'mobile' | 'bot'
  clientSignals: ClientVisitorSignals
}

export interface StoredVisitorRecord {
  visitorHash: string
  ipHash: string
  firstSeenAt: string
  lastSeenAt: string
  visitCount: number
  encryptedProfile: EncryptedEnvelope
}

interface PersistedVisitorStore {
  schemaVersion: 1
  protection: {
    cipher: 'AES-256-GCM'
    hash: 'HMAC-SHA256'
  }
  counters: {
    uniqueVisitors: number
    totalVisits: number
    lastUpdatedAt: string
  }
  aggregates: {
    regions: Record<string, number>
    devices: Record<string, number>
  }
  records: StoredVisitorRecord[]
}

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

const PRIMARY_DATA_DIR = path.resolve(process.cwd(), 'backend', 'data')
const FALLBACK_DATA_DIR = path.resolve(os.tmpdir(), 'ai-academy-visitors')
const STORE_FILENAME = 'visitors.encrypted.json'
const MAX_STORED_RECORDS = 50000
const VISIT_BURST_WINDOW_MS = 30_000

let activeDataDir: string = PRIMARY_DATA_DIR
let activeStorePath: string = path.resolve(PRIMARY_DATA_DIR, STORE_FILENAME)
let storeDirResolved = false
let memoryStore: PersistedVisitorStore | null = null

function assertConfinedPath(baseDir: string, targetPath: string): void {
  if (!targetPath.startsWith(baseDir + path.sep)) {
    throw new Error('Visitor store path escapes confined data directory')
  }
}

assertConfinedPath(PRIMARY_DATA_DIR, path.resolve(PRIMARY_DATA_DIR, STORE_FILENAME))
assertConfinedPath(FALLBACK_DATA_DIR, path.resolve(FALLBACK_DATA_DIR, STORE_FILENAME))

async function canWriteToDir(dir: string): Promise<boolean> {
  try {
    await fs.mkdir(dir, { recursive: true })
    const probe = path.resolve(dir, `.probe.${process.pid}.${Date.now()}`)
    assertConfinedPath(dir, probe)
    await fs.writeFile(probe, 'ok', 'utf8')
    await fs.unlink(probe)
    const candidateFile = path.resolve(dir, STORE_FILENAME)
    assertConfinedPath(dir, candidateFile)
    try {
      await fs.access(candidateFile, fs.constants.R_OK | fs.constants.W_OK)
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code
      if (code && code !== 'ENOENT') return false
    }
    return true
  } catch {
    return false
  }
}

async function ensureWritableLocation(): Promise<{ dataDir: string; storePath: string }> {
  if (storeDirResolved) {
    return { dataDir: activeDataDir, storePath: activeStorePath }
  }
  if (await canWriteToDir(PRIMARY_DATA_DIR)) {
    activeDataDir = PRIMARY_DATA_DIR
    activeStorePath = path.resolve(PRIMARY_DATA_DIR, STORE_FILENAME)
  } else {
    await fs.mkdir(FALLBACK_DATA_DIR, { recursive: true }).catch(() => {})
    activeDataDir = FALLBACK_DATA_DIR
    activeStorePath = path.resolve(FALLBACK_DATA_DIR, STORE_FILENAME)
  }
  assertConfinedPath(activeDataDir, activeStorePath)
  storeDirResolved = true
  return { dataDir: activeDataDir, storePath: activeStorePath }
}

const envEncryptionKey = process.env.VISITOR_ENCRYPTION_KEY?.trim() || ''
const envHashPepper = process.env.VISITOR_HASH_PEPPER?.trim() || ''

const persistentKeyConfigured = Boolean(envEncryptionKey && envHashPepper)

const ENCRYPTION_KEY: Buffer = envEncryptionKey
  ? crypto.createHash('sha256').update(envEncryptionKey, 'utf8').digest()
  : crypto.randomBytes(32)

const HASH_PEPPER: Buffer = envHashPepper
  ? crypto.createHash('sha256').update(envHashPepper, 'utf8').digest()
  : crypto.randomBytes(32)

// In-process serialized write queue to prevent concurrent JSON file corruption
let writeChain: Promise<void> = Promise.resolve()

// Bounded in-memory cache for coarse public IP geolocation (6h TTL)
const geoCache = new Map<string, { value: GeoSnapshot; expiresAt: number }>()
const GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000
const GEO_CACHE_MAX = 500

function createEmptyStore(): PersistedVisitorStore {
  return {
    schemaVersion: 1,
    protection: {
      cipher: 'AES-256-GCM',
      hash: 'HMAC-SHA256'
    },
    counters: {
      uniqueVisitors: 0,
      totalVisits: 0,
      lastUpdatedAt: new Date().toISOString()
    },
    aggregates: {
      regions: {},
      devices: {}
    },
    records: []
  }
}

export function hashIdentifier(namespace: string, value: string): string {
  return crypto
    .createHmac('sha256', HASH_PEPPER)
    .update(`${namespace}:${value}`, 'utf8')
    .digest('hex')
}

export function encryptPayload(payload: unknown): EncryptedEnvelope {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv)
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8')
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()

  return {
    alg: 'aes-256-gcm',
    iv: iv.toString('base64url'),
    tag: tag.toString('base64url'),
    ciphertext: encrypted.toString('base64url')
  }
}

export function decryptPayload<T>(envelope: EncryptedEnvelope): T {
  const iv = Buffer.from(envelope.iv, 'base64url')
  const tag = Buffer.from(envelope.tag, 'base64url')
  const ciphertext = Buffer.from(envelope.ciphertext, 'base64url')
  const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv)
  decipher.setAuthTag(tag)
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()])
  return JSON.parse(decrypted.toString('utf8')) as T
}

function sanitizeText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  if (!cleaned) return undefined
  return cleaned.slice(0, maxLen)
}

function sanitizeNumber(value: unknown, min: number, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  if (value < min || value > max) return undefined
  return Math.round(value * 100) / 100
}

export function sanitizeClientSignals(raw: unknown): ClientVisitorSignals {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {}
  }
  const obj = raw as Record<string, unknown>
  const languages = Array.isArray(obj.languages)
    ? obj.languages
        .map(item => sanitizeText(item, 24))
        .filter((item): item is string => Boolean(item))
        .slice(0, 6)
    : undefined

  return {
    path: sanitizeText(obj.path, 160),
    referrerHost: sanitizeText(obj.referrerHost, 120),
    timezone: sanitizeText(obj.timezone, 64),
    language: sanitizeText(obj.language, 24),
    languages: languages && languages.length > 0 ? languages : undefined,
    screen: sanitizeText(obj.screen, 24),
    viewport: sanitizeText(obj.viewport, 24),
    colorDepth: sanitizeNumber(obj.colorDepth, 1, 64),
    pixelRatio: sanitizeNumber(obj.pixelRatio, 0.25, 10),
    platform: sanitizeText(obj.platform, 64),
    hardwareConcurrency: sanitizeNumber(obj.hardwareConcurrency, 1, 256),
    deviceMemory: sanitizeNumber(obj.deviceMemory, 0.25, 1024),
    touchPoints: sanitizeNumber(obj.touchPoints, 0, 32),
    connectionType: sanitizeText(obj.connectionType, 24)
  }
}

function normalizeIpCandidate(raw: string | undefined): string | null {
  if (!raw) return null
  let trimmed = raw.trim()
  if (!trimmed) return null
  // Handle IPv6 with port like [2001:db8::1]:443 or IPv4:port
  if (trimmed.startsWith('[')) {
    const closeIdx = trimmed.indexOf(']')
    if (closeIdx > 1) trimmed = trimmed.slice(1, closeIdx)
  } else if (trimmed.includes('.') && trimmed.includes(':') && !trimmed.startsWith('::ffff:')) {
    trimmed = trimmed.split(':')[0]
  }
  if (trimmed.startsWith('::ffff:')) {
    const v4 = trimmed.slice(7)
    if (net.isIPv4(v4)) trimmed = v4
  }
  return net.isIP(trimmed) !== 0 ? trimmed : null
}

export function extractClientIp(req: VisitorHttpRequest): string {
  const headerCandidates: (string | undefined)[] = [
    typeof req.headers['cf-connecting-ip'] === 'string' ? req.headers['cf-connecting-ip'] : undefined,
    typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0]
      : undefined,
    typeof req.headers['x-real-ip'] === 'string' ? req.headers['x-real-ip'] : undefined,
    req.ip,
    req.socket?.remoteAddress
  ]

  for (const candidate of headerCandidates) {
    const normalized = normalizeIpCandidate(candidate)
    if (normalized) return normalized
  }
  return '0.0.0.0'
}

export function isPublicIp(ip: string): boolean {
  const version = net.isIP(ip)
  if (version === 4) {
    const parts = ip.split('.').map(Number)
    if (parts.length !== 4 || parts.some(n => Number.isNaN(n) || n < 0 || n > 255)) return false
    const [a, b] = parts
    if (a === 0 || a === 10 || a === 127) return false
    if (a === 100 && b >= 64 && b <= 127) return false // CGNAT
    if (a === 169 && b === 254) return false // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return false // RFC1918
    if (a === 192 && b === 168) return false // RFC1918
    if (a >= 224) return false // multicast/reserved
    return true
  }
  if (version === 6) {
    const lower = ip.toLowerCase()
    if (lower.startsWith('::ffff:')) {
      return isPublicIp(lower.slice(7))
    }
    if (lower === '::' || lower === '::1') return false
    if (lower.startsWith('fc') || lower.startsWith('fd')) return false // ULA
    if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) {
      return false // link-local
    }
    if (lower.startsWith('ff')) return false // multicast
    return true
  }
  return false
}

function parseUserAgent(ua: string): {
  browserFamily: string
  osFamily: string
  deviceType: 'desktop' | 'tablet' | 'mobile' | 'bot'
} {
  const lower = ua.toLowerCase()
  let browserFamily = 'Other'
  if (lower.includes('edg/')) browserFamily = 'Edge'
  else if (lower.includes('opr/') || lower.includes('opera')) browserFamily = 'Opera'
  else if (lower.includes('chrome/') && !lower.includes('chromium')) browserFamily = 'Chrome'
  else if (lower.includes('firefox/')) browserFamily = 'Firefox'
  else if (lower.includes('safari/') && !lower.includes('chrome/')) browserFamily = 'Safari'

  let osFamily = 'Other'
  if (lower.includes('windows')) osFamily = 'Windows'
  else if (lower.includes('iphone') || lower.includes('ipad') || lower.includes('ios')) osFamily = 'iOS'
  else if (lower.includes('android')) osFamily = 'Android'
  else if (lower.includes('mac os') || lower.includes('macintosh')) osFamily = 'macOS'
  else if (lower.includes('linux')) osFamily = 'Linux'

  let deviceType: 'desktop' | 'tablet' | 'mobile' | 'bot' = 'desktop'
  if (/bot|crawl|spider|headless|curl|wget/i.test(ua)) deviceType = 'bot'
  else if (/ipad|tablet|playbook|silk/i.test(ua)) deviceType = 'tablet'
  else if (/mobile|iphone|ipod|android.*mobile/i.test(ua)) deviceType = 'mobile'

  return { browserFamily, osFamily, deviceType }
}

function getHeaderString(req: VisitorHttpRequest, name: string): string | undefined {
  const val = req.headers[name]
  if (typeof val === 'string') return sanitizeText(val, 96)
  return undefined
}

async function resolveVisitorLocation(
  req: VisitorHttpRequest,
  ip: string,
  signals: ClientVisitorSignals
): Promise<GeoSnapshot> {
  // 1. Check trusted reverse-proxy geo headers first (Cloudflare / Cloud Run / AppEngine / Vercel)
  const proxyCountry =
    getHeaderString(req, 'x-appengine-country') ||
    getHeaderString(req, 'cf-ipcountry') ||
    getHeaderString(req, 'x-vercel-ip-country') ||
    getHeaderString(req, 'x-geo-country')
  const proxyRegion =
    getHeaderString(req, 'x-appengine-region') ||
    getHeaderString(req, 'x-vercel-ip-country-region') ||
    getHeaderString(req, 'x-geo-region')
  const proxyCity =
    getHeaderString(req, 'x-appengine-city') ||
    getHeaderString(req, 'x-vercel-ip-city') ||
    getHeaderString(req, 'x-geo-city')
  const proxyLatLng = getHeaderString(req, 'x-appengine-citylatlong')

  if (proxyCountry && proxyCountry.toUpperCase() !== 'ZZ' && proxyCountry.toUpperCase() !== 'XX') {
    return {
      country: proxyCountry,
      countryCode: proxyCountry.length === 2 ? proxyCountry.toUpperCase() : 'UN',
      region: proxyRegion || 'Unknown',
      city: proxyCity || 'Unknown',
      timezone: signals.timezone || 'UTC',
      coordinates: proxyLatLng || null,
      source: 'proxy-header'
    }
  }

  // 2. For strictly verified public IP literals, check in-memory cache or fixed allowlisted HTTPS geo API
  if (isPublicIp(ip)) {
    const cached = geoCache.get(ip)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value
    }

    try {
      const url = new URL(`https://ipwho.is/${encodeURIComponent(ip)}`)
      const resp = await fetch(url.toString(), {
        method: 'GET',
        redirect: 'error',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(600)
      })
      if (resp.ok) {
        const data = (await resp.json()) as Record<string, unknown>
        if (data.success === true) {
          const snapshot: GeoSnapshot = {
            country: sanitizeText(data.country, 64) || 'Unknown',
            countryCode: sanitizeText(data.country_code, 8) || 'UN',
            region: sanitizeText(data.region, 64) || 'Unknown',
            city: sanitizeText(data.city, 64) || 'Unknown',
            timezone:
              (data.timezone && typeof data.timezone === 'object'
                ? sanitizeText((data.timezone as Record<string, unknown>).id, 64)
                : undefined) ||
              signals.timezone ||
              'UTC',
            coordinates:
              typeof data.latitude === 'number' && typeof data.longitude === 'number'
                ? `${data.latitude.toFixed(2)},${data.longitude.toFixed(2)}`
                : null,
            source: 'ip-geo'
          }
          if (geoCache.size >= GEO_CACHE_MAX) {
            const oldestKey = geoCache.keys().next().value
            if (oldestKey) geoCache.delete(oldestKey)
          }
          geoCache.set(ip, { value: snapshot, expiresAt: Date.now() + GEO_CACHE_TTL_MS })
          return snapshot
        }
      }
    } catch {
      // Non-fatal: fall through to browser timezone/locale inference
    }
  }

  // 3. Fallback: derive coarse region from browser IANA timezone (e.g. "Asia/Kolkata" -> "Asia · Kolkata")
  if (signals.timezone) {
    const [continent, locality] = signals.timezone.split('/')
    return {
      country: continent || 'Unknown',
      countryCode: 'TZ',
      region: continent || 'Unknown',
      city: (locality || 'Unknown').replace(/_/g, ' '),
      timezone: signals.timezone,
      coordinates: null,
      source: 'browser-timezone'
    }
  }

  return {
    country: 'Unknown',
    countryCode: 'UN',
    region: 'Unknown',
    city: 'Unknown',
    timezone: 'UTC',
    coordinates: null,
    source: 'unknown'
  }
}

async function readStoreFromPath(filePath: string): Promise<PersistedVisitorStore | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<PersistedVisitorStore>
    if (
      parsed &&
      parsed.schemaVersion === 1 &&
      parsed.counters &&
      Array.isArray(parsed.records)
    ) {
      return {
        schemaVersion: 1,
        protection: {
          cipher: 'AES-256-GCM',
          hash: 'HMAC-SHA256'
        },
        counters: {
          uniqueVisitors: Number(parsed.counters.uniqueVisitors) || 0,
          totalVisits: Number(parsed.counters.totalVisits) || 0,
          lastUpdatedAt:
            typeof parsed.counters.lastUpdatedAt === 'string'
              ? parsed.counters.lastUpdatedAt
              : new Date().toISOString()
        },
        aggregates: {
          regions:
            parsed.aggregates && parsed.aggregates.regions && typeof parsed.aggregates.regions === 'object'
              ? parsed.aggregates.regions
              : {},
          devices:
            parsed.aggregates && parsed.aggregates.devices && typeof parsed.aggregates.devices === 'object'
              ? parsed.aggregates.devices
              : {}
        },
        records: parsed.records
      }
    }
  } catch {
    return null
  }
  return null
}

async function readStore(): Promise<PersistedVisitorStore> {
  if (memoryStore) return memoryStore
  const { storePath } = await ensureWritableLocation()
  const loaded =
    (await readStoreFromPath(storePath)) ||
    (storePath !== path.resolve(PRIMARY_DATA_DIR, STORE_FILENAME)
      ? await readStoreFromPath(path.resolve(PRIMARY_DATA_DIR, STORE_FILENAME))
      : null)
  memoryStore = loaded ?? createEmptyStore()
  return memoryStore
}

async function writeToLocation(
  dataDir: string,
  storePath: string,
  store: PersistedVisitorStore
): Promise<void> {
  assertConfinedPath(dataDir, storePath)
  await fs.mkdir(dataDir, { recursive: true })
  const tmpPath = path.resolve(
    dataDir,
    `visitors.encrypted.${process.pid}.${Date.now()}.tmp`
  )
  assertConfinedPath(dataDir, tmpPath)
  await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tmpPath, storePath)
}

async function writeStoreAtomic(store: PersistedVisitorStore): Promise<void> {
  memoryStore = store
  const { dataDir, storePath } = await ensureWritableLocation()
  try {
    await writeToLocation(dataDir, storePath, store)
  } catch {
    // If primary directory became read-only in a deployed container, switch cleanly to tmpdir
    const fallbackPath = path.resolve(FALLBACK_DATA_DIR, STORE_FILENAME)
    activeDataDir = FALLBACK_DATA_DIR
    activeStorePath = fallbackPath
    storeDirResolved = true
    await writeToLocation(FALLBACK_DATA_DIR, fallbackPath, store).catch(err => {
      const code = err instanceof Error ? err.message : 'write_failed'
      console.error('[visitorStore] disk persist fallback warning:', code)
    })
  }
}

function projectPublicStats(store: PersistedVisitorStore): PublicVisitorStats {
  const cutoff24h = Date.now() - 24 * 60 * 60 * 1000
  let activeLast24h = 0
  for (const rec of store.records) {
    const ts = Date.parse(rec.lastSeenAt)
    if (!Number.isNaN(ts) && ts >= cutoff24h) {
      activeLast24h += 1
    }
  }

  const topRegions = Object.entries(store.aggregates.regions)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count]) => ({ label, count }))

  const deviceBreakdown = Object.entries(store.aggregates.devices)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count }))

  return {
    uniqueVisitors: store.counters.uniqueVisitors,
    totalVisits: store.counters.totalVisits,
    activeLast24h,
    topRegions,
    deviceBreakdown,
    protection: {
      cipher: 'AES-256-GCM',
      hash: 'HMAC-SHA256',
      storage: 'Encrypted Backend JSON',
      persistentKeyConfigured
    },
    lastUpdatedAt: store.counters.lastUpdatedAt
  }
}

export async function getPublicVisitorStats(): Promise<PublicVisitorStats> {
  const store = await readStore()
  return projectPublicStats(store)
}

export async function recordSiteVisit(
  req: VisitorHttpRequest,
  rawBody: unknown
): Promise<{ isNewVisitor: boolean; stats: PublicVisitorStats }> {
  const ipAddress = extractClientIp(req)
  const signals = sanitizeClientSignals(rawBody)
  const userAgent = sanitizeText(req.headers['user-agent'], 300) || 'Unknown'
  const acceptLanguage = sanitizeText(req.headers['accept-language'], 128) || 'Unknown'
  const parsedUa = parseUserAgent(userAgent)
  const location = await resolveVisitorLocation(req, ipAddress, signals)

  const deviceSignature = [
    parsedUa.browserFamily,
    parsedUa.osFamily,
    parsedUa.deviceType,
    signals.platform || '',
    signals.screen || '',
    signals.timezone || '',
    signals.language || ''
  ].join('|')

  const ipHash = hashIdentifier('ip', ipAddress)
  const visitorHash = hashIdentifier('visitor', `${ipAddress}|${deviceSignature}`)
  const nowIso = new Date().toISOString()

  const sensitiveProfile: VisitorSensitiveProfile = {
    capturedAt: nowIso,
    ipAddress,
    macAddressNote:
      'Hardware MAC addresses are stripped at Layer-2 by routers and are not exposed by browsers over HTTP/HTTPS; client IP and device fingerprint hash are stored encrypted instead.',
    location,
    userAgent,
    acceptLanguage,
    browserFamily: parsedUa.browserFamily,
    osFamily: parsedUa.osFamily,
    deviceType: parsedUa.deviceType,
    clientSignals: signals
  }

  const encryptedProfile = encryptPayload(sensitiveProfile)
  const regionLabel =
    location.country && location.country !== 'Unknown'
      ? location.country
      : location.timezone !== 'UTC'
        ? location.timezone.split('/')[0] || 'Other'
        : 'Other'

  let result: { isNewVisitor: boolean; stats: PublicVisitorStats } = {
    isNewVisitor: false,
    stats: projectPublicStats(createEmptyStore())
  }

  const task = writeChain.then(async () => {
    const store = await readStore()
    const existing = store.records.find(rec => rec.visitorHash === visitorHash)
    let isNewVisitor = false

    if (!existing) {
      isNewVisitor = true
      store.counters.uniqueVisitors += 1
      store.counters.totalVisits += 1
      store.aggregates.regions[regionLabel] = (store.aggregates.regions[regionLabel] || 0) + 1
      const deviceLabel =
        parsedUa.deviceType.charAt(0).toUpperCase() + parsedUa.deviceType.slice(1)
      store.aggregates.devices[deviceLabel] = (store.aggregates.devices[deviceLabel] || 0) + 1

      store.records.push({
        visitorHash,
        ipHash,
        firstSeenAt: nowIso,
        lastSeenAt: nowIso,
        visitCount: 1,
        encryptedProfile
      })

      if (store.records.length > MAX_STORED_RECORDS) {
        store.records.splice(0, store.records.length - MAX_STORED_RECORDS)
      }
    } else {
      const lastSeenMs = Date.parse(existing.lastSeenAt)
      const withinBurst = !Number.isNaN(lastSeenMs) && Date.now() - lastSeenMs < VISIT_BURST_WINDOW_MS
      if (!withinBurst) {
        existing.visitCount += 1
        store.counters.totalVisits += 1
      }
      existing.lastSeenAt = nowIso
      existing.encryptedProfile = encryptedProfile
    }

    store.counters.lastUpdatedAt = nowIso
    await writeStoreAtomic(store)
    result = {
      isNewVisitor,
      stats: projectPublicStats(store)
    }
  })

  writeChain = task.catch(() => {
    // Keep queue alive even if a single write fails
  })
  await task
  return result
}

export function getVisitorStoreFilePath(): string {
  return activeStorePath
}
