import { Users } from 'lucide-react'
import type { PublicVisitorStats } from '../hooks/useSiteVisitors'

interface VisitorCounterWidgetProps {
  stats: PublicVisitorStats | null
  loading: boolean
}

export default function VisitorCounterWidget({
  stats,
  loading
}: VisitorCounterWidgetProps) {
  if (stats?.localOnly) return <small>Site totals unavailable · {stats.totalVisits} visits from this browser</small>
  return (
    <div className="vc-shell" aria-label="Site visitor statistics">
      <small>Site analytics · {stats ? new Date(stats.lastUpdatedAt).toLocaleString() : "awaiting service"}</small>
      <div className="vc-bar">
        <div className="vc-metrics">
          <span className="vc-pill sky">
            <Users size={13} />
            <span>Unique Visitors</span>
            <strong className="bc-tabular">
              {loading || !stats ? '—' : (stats?.uniqueVisitors ?? 0).toLocaleString()}
            </strong>
          </span>

          <span className="vc-pill">
            <span>Total Visits</span>
            <strong className="bc-tabular">
              {loading || !stats ? '—' : (stats?.totalVisits ?? 0).toLocaleString()}
            </strong>
          </span>

          <span className="vc-pill emerald">
            <span>Active (24h)</span>
            <strong className="bc-tabular">
              {loading || !stats ? '—' : (stats?.activeLast24h ?? 0).toLocaleString()}
            </strong>
          </span>
        </div>
      </div>
    </div>
  )
}
