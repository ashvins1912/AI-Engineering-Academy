import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, AlertCircle, ArrowRight, Award, BookOpen, CalendarClock, Check, Clock3, RefreshCw, Target } from 'lucide-react'
import { curriculum, type Lesson, type Stage } from '../data/curriculum'
import './LearningProgressDashboard.css'

type SavedProgress = { lastScore: number | null; quizTotal: number; quizCompleted: boolean; evidence: boolean[]; walkthroughCompleted: boolean; updatedAt: string }
type TopicRecord = { topic: { id: string; title: string }; assessment: { passThreshold: number } }
type LessonProgress = { lesson: Lesson; topicId: string; saved: SavedProgress; threshold: number; mastered: boolean; attempted: boolean; scorePercent: number | null; stage: Stage }
type ReviewPlan = { nextReviewAt: string; lastReviewedAt: string; reviewCount: number }
type ReviewPlans = Record<string, ReviewPlan>
const reviewPlanKey = 'ai-academy.revision-plan.v1'
const dailyTargetKey = 'ai-academy.daily-review-target.v1'
const todayKey = () => { const date = new Date(); return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-') }
const addDays = (dateKey: string, days: number) => { const date = new Date(dateKey + 'T12:00:00'); date.setDate(date.getDate() + days); return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-') }
const intervalFor = (score: number | null, threshold: number) => score === null || score < threshold ? 1 : score >= 90 ? 14 : score >= 80 ? 7 : 3
const topicLoaders = import.meta.glob('../../content/topics/*/lesson.json') as Record<string, () => Promise<{ default: TopicRecord }>>
const progressKey = (id: string) => 'ai-academy.canonical-progress.v1.' + id
const emptyProgress = (): SavedProgress => ({ lastScore: null, quizTotal: 0, quizCompleted: false, evidence: [false, false, false], walkthroughCompleted: false, updatedAt: '' })

function readProgress(id: string): SavedProgress {
  try {
    const raw = localStorage.getItem(progressKey(id))
    if (!raw) return emptyProgress()
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return emptyProgress()
    const record = value as Record<string, unknown>
    const rawEvidence = record.evidence
    const evidence = Array.isArray(rawEvidence) ? [0, 1, 2].map(index => rawEvidence[index] === true) : [false, false, false]
    const quizTotal = typeof record.quizTotal === 'number' && Number.isInteger(record.quizTotal) && record.quizTotal > 0 ? record.quizTotal : 0
    const rawScore = typeof record.lastScore === 'number' && Number.isInteger(record.lastScore) && record.lastScore >= 0 ? record.lastScore : null
    const lastScore = rawScore !== null && rawScore <= quizTotal ? rawScore : null
    return { lastScore, quizTotal, quizCompleted: record.quizCompleted === true && quizTotal > 0 && lastScore !== null, evidence, walkthroughCompleted: record.walkthroughCompleted === true, updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt.slice(0, 40) : '' }
  } catch { return emptyProgress() }
}

export default function LearningProgressDashboard({ onOpenLesson }: { onOpenLesson: (lesson: Lesson) => void }) {
  const [records, setRecords] = useState<LessonProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reviewPlans, setReviewPlans] = useState<ReviewPlans>(() => { try { const value: unknown = JSON.parse(localStorage.getItem(reviewPlanKey) ?? '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value as ReviewPlans : {} } catch { return {} } })
  const [dailyTarget, setDailyTarget] = useState(() => { try { const value = Number(localStorage.getItem(dailyTargetKey)); return Number.isInteger(value) && value >= 1 && value <= 5 ? value : 2 } catch { return 2 } })

  const refresh = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const entries = curriculum.flatMap(stage => stage.modules.flatMap(module => module.lessons.map(lesson => ({ stage, lesson }))))
      const loaded = await Promise.all(entries.map(async ({ stage, lesson }) => {
        const topicId = lesson.id.split(':').pop() ?? lesson.id
        const loader = topicLoaders['../../content/topics/' + topicId + '/lesson.json']
        let threshold = 100
        if (loader) {
          try { threshold = (await loader()).default.assessment.passThreshold } catch { /* unavailable topic remains unmastered */ }
        }
        const saved = readProgress(topicId)
        const attempted = saved.quizCompleted || saved.walkthroughCompleted || saved.evidence.some(Boolean)
        const scorePercent = saved.quizCompleted && saved.lastScore !== null && saved.quizTotal > 0 ? Math.round(saved.lastScore / saved.quizTotal * 100) : null
        const mastered = scorePercent !== null && scorePercent >= threshold && saved.walkthroughCompleted && saved.evidence.every(Boolean)
        return { lesson, topicId, saved, threshold, mastered, attempted, scorePercent, stage }
      }))
      setRecords(loaded)
    } catch {
      setLoadError('Progress could not be read in this browser. Your saved lesson data has not been changed.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { try { localStorage.setItem(reviewPlanKey, JSON.stringify(reviewPlans)) } catch { /* Storage may be unavailable. */ } }, [reviewPlans])
  useEffect(() => { try { localStorage.setItem(dailyTargetKey, String(dailyTarget)) } catch { /* Storage may be unavailable. */ } }, [dailyTarget])

  useEffect(() => {
    void refresh()
    const onFocus = () => void refresh()
    const onStorage = (event: StorageEvent) => { if (!event.key || event.key.startsWith('ai-academy.canonical-progress.v1.')) void refresh() }
    window.addEventListener('focus', onFocus)
    window.addEventListener('storage', onStorage)
    return () => { window.removeEventListener('focus', onFocus); window.removeEventListener('storage', onStorage) }
  }, [refresh])

  const summary = useMemo(() => {
    const mastered = records.filter(record => record.mastered).length
    const attempted = records.filter(record => record.attempted).length
    const weak = records.filter(record => record.scorePercent !== null && record.scorePercent < record.threshold).sort((a, b) => (a.scorePercent ?? 0) - (b.scorePercent ?? 0))
    const next = records.find(record => !record.mastered) ?? records[0]
    const stages = curriculum.map(stage => {
      const items = records.filter(record => record.stage.id === stage.id)
      const done = items.filter(record => record.mastered).length
      return { stage, total: items.length, done, percent: items.length ? Math.round(done / items.length * 100) : 0 }
    })
    return { mastered, attempted, weak, next, stages, evidenceOutstanding: records.filter(record => record.attempted && !record.mastered).length }
  }, [records])
  const today = todayKey()
  const scheduledReviews = records.filter(record => record.attempted).map(record => {
    const plan = reviewPlans[record.topicId]
    const interval = intervalFor(record.scorePercent, record.threshold)
    const initialDue = record.saved.updatedAt ? addDays(record.saved.updatedAt.slice(0, 10), interval) : today
    return { ...record, dueDate: plan?.nextReviewAt ?? initialDue, reviewCount: plan?.reviewCount ?? 0, interval }
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const dueReviews = scheduledReviews.filter(item => item.dueDate <= today)
  const todayQueue = dueReviews.slice(0, dailyTarget)
  const upcomingReviews = scheduledReviews.filter(item => item.dueDate > today).slice(0, 4)
  const markReviewed = (topicId: string, interval: number) => setReviewPlans(current => ({ ...current, [topicId]: { nextReviewAt: addDays(today, interval), lastReviewedAt: today, reviewCount: (current[topicId]?.reviewCount ?? 0) + 1 } }))
  const recommendation = summary.weak[0] ?? summary.next
  const recommendationLabel = summary.weak.length ? 'Review a low-scoring topic' : 'Continue your learning path'

  return (
    <section className="lpd-shell" aria-labelledby="lpd-title">
      <header className="lpd-header">
        <div><span className="lpd-eyebrow"><Activity size={14}/> LEARNER ANALYTICS · PERSONAL MASTERY</span><h1 id="lpd-title">My Learning Progress</h1><p>See what you have mastered, where to focus next, and how each stage is progressing.</p></div>
        <button className="lpd-refresh" type="button" onClick={() => void refresh()} disabled={loading}><RefreshCw size={15} className={loading ? 'lpd-spinning' : ''}/> Refresh progress</button>
      </header>
      {loadError && <p className="lpd-error" role="alert">{loadError}</p>}
      <div className="lpd-metrics">
        <article><span><Award size={15}/> Mastered topics</span><strong>{loading ? '—' : records.length ? Math.round(summary.mastered / records.length * 100) + '%' : '0%'}</strong><small>{summary.mastered} of {records.length} topics meet every checkpoint</small></article>
        <article><span><BookOpen size={15}/> Topics explored</span><strong>{loading ? '—' : summary.attempted}</strong><small>At least one saved quiz, walkthrough or evidence item</small></article>
        <article><span><AlertCircle size={15}/> Review queue</span><strong>{loading ? '—' : summary.weak.length}</strong><small>Quiz scores below their lesson pass threshold</small></article>
        <article><span><Target size={15}/> Evidence to finish</span><strong>{loading ? '—' : summary.evidenceOutstanding}</strong><small>Attempted topics not yet at full mastery</small></article>
      </div>
      <section className="lpd-recommendation">
        <div className="lpd-rec-icon"><Target size={20}/></div>
        <div className="lpd-rec-copy"><span>NEXT BEST ACTION · {recommendationLabel.toUpperCase()}</span><h2>{recommendation?.lesson.title ?? 'Your learning path is ready'}</h2><p>{recommendation?.stage.title ?? 'Start with the first topic in the curriculum.'} · {recommendation?.scorePercent !== null && recommendation?.scorePercent !== undefined ? 'Last quiz score: ' + recommendation.scorePercent + '% (pass threshold ' + recommendation.threshold + '%).' : 'Complete the lesson walkthrough, quiz and practical evidence checkpoints to record mastery.'}</p></div>
        {recommendation && <button type="button" onClick={() => onOpenLesson(recommendation.lesson)}>Open lesson <ArrowRight size={15}/></button>}
      </section>
      <section className="lpd-section">
        <div className="lpd-section-heading"><div><h2>Stage-by-stage mastery</h2><p>Mastery requires a passing quiz, a completed storyboard and all three practical evidence checkpoints.</p></div><strong>{summary.mastered}/{records.length}</strong></div>
        <div className="lpd-stage-grid">{summary.stages.map(({ stage, total, done, percent }, index) => <article className="lpd-stage-card" key={stage.id}><div className="lpd-stage-top"><span>STAGE {String(index + 1).padStart(2, '0')}</span><strong>{percent}%</strong></div><h3>{stage.title}</h3><div className="lpd-track"><span style={{ width: percent + '%' }}/></div><small>{done} / {total} topics mastered</small></article>)}</div>
      </section>
      <section className="lpd-section lpd-planner-section">
        <div className="lpd-section-heading"><div><h2><CalendarClock size={18}/> Spaced revision planner</h2><p>Reviews are scheduled from your latest quiz result and can be adjusted as you practise.</p></div><label className="lpd-target-control">Daily target <select aria-label="Daily review target" value={dailyTarget} onChange={event => setDailyTarget(Number(event.target.value))}><option value={1}>1 topic</option><option value={2}>2 topics</option><option value={3}>3 topics</option><option value={4}>4 topics</option><option value={5}>5 topics</option></select></label></div>
        <div className="lpd-planner-summary"><div><strong>{dueReviews.length}</strong><span>Due today</span></div><div><strong>{todayQueue.length}/{dailyTarget}</strong><span>Today's target</span></div><div><strong>{upcomingReviews.length}</strong><span>Upcoming shown</span></div></div>
        {todayQueue.length ? <div className="lpd-review-list">{todayQueue.map(item => <article key={item.topicId}><div><strong>{item.lesson.title}</strong><small>{item.stage.title} · {item.reviewCount} reviews completed · next interval {item.interval}d</small></div><button type="button" onClick={() => onOpenLesson(item.lesson)}>Study <ArrowRight size={14}/></button><button type="button" className="lpd-reviewed-btn" onClick={() => markReviewed(item.topicId, item.interval)}><Check size={14}/> Reviewed</button></article>)}</div> : <p className="lpd-empty">{scheduledReviews.length ? 'Nothing due today. You are on track—check the upcoming schedule below.' : 'Complete a canonical lesson quiz or walkthrough to start your revision schedule.'}</p>}
        {upcomingReviews.length > 0 && <div className="lpd-upcoming"><h3>Coming up</h3>{upcomingReviews.map(item => <div key={item.topicId}><span>{item.lesson.title}</span><time dateTime={item.dueDate}>{item.dueDate}</time></div>)}</div>}
        <p className="lpd-planner-note">Intervals: below threshold or no quiz score = 1 day; passing = 3 days; 80–89% = 7 days; 90%+ = 14 days. Marking a review is self-reported and schedules the next interval; it does not certify mastery.</p>
      </section>
      <section className="lpd-section">
        <div className="lpd-section-heading"><div><h2>Topics to revisit</h2><p>Lowest quiz scores appear first. A topic leaves this queue when you pass its configured threshold.</p></div><span className="lpd-count">{summary.weak.length} to review</span></div>
        {loading ? <p className="lpd-empty">Loading your saved topic records…</p> : summary.weak.length ? <div className="lpd-review-list">{summary.weak.slice(0, 6).map(record => <article key={record.topicId}><div><strong>{record.lesson.title}</strong><small>{record.stage.title} · pass threshold {record.threshold}%</small></div><span className="lpd-score">{record.scorePercent}%</span><button type="button" onClick={() => onOpenLesson(record.lesson)}>Review <ArrowRight size={14}/></button></article>)}</div> : <p className="lpd-empty">{records.length && summary.attempted ? 'No below-threshold quiz scores. Keep completing practical evidence and walkthroughs to finish mastery.' : 'Your review queue will appear after you submit a canonical lesson quiz.'}</p>}
      </section>
      <p className="lpd-footnote"><Clock3 size={13}/> Progress is stored in this browser on this device. It is not synced to an account or verified by a server. Use Refresh after completing a lesson in another tab.</p>
      {!loading && !records.length && <p className="lpd-empty">No curriculum records were loaded. Try refreshing the dashboard.</p>}
    </section>
  )
}
