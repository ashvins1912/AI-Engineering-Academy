import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, AlertCircle, ArrowRight, Award, BookOpen, Clock3, RefreshCw, Target } from 'lucide-react'
import { curriculum, type Lesson, type Stage } from '../data/curriculum'
import './LearningProgressDashboard.css'

type SavedProgress = { lastScore: number | null; quizTotal: number; quizCompleted: boolean; evidence: boolean[]; walkthroughCompleted: boolean; updatedAt: string }
type TopicRecord = { topic: { id: string; title: string }; assessment: { passThreshold: number } }
type LessonProgress = { lesson: Lesson; topicId: string; saved: SavedProgress; threshold: number; mastered: boolean; attempted: boolean; scorePercent: number | null; stage: Stage }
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
      <section className="lpd-section">
        <div className="lpd-section-heading"><div><h2>Topics to revisit</h2><p>Lowest quiz scores appear first. A topic leaves this queue when you pass its configured threshold.</p></div><span className="lpd-count">{summary.weak.length} to review</span></div>
        {loading ? <p className="lpd-empty">Loading your saved topic records…</p> : summary.weak.length ? <div className="lpd-review-list">{summary.weak.slice(0, 6).map(record => <article key={record.topicId}><div><strong>{record.lesson.title}</strong><small>{record.stage.title} · pass threshold {record.threshold}%</small></div><span className="lpd-score">{record.scorePercent}%</span><button type="button" onClick={() => onOpenLesson(record.lesson)}>Review <ArrowRight size={14}/></button></article>)}</div> : <p className="lpd-empty">{records.length && summary.attempted ? 'No below-threshold quiz scores. Keep completing practical evidence and walkthroughs to finish mastery.' : 'Your review queue will appear after you submit a canonical lesson quiz.'}</p>}
      </section>
      <p className="lpd-footnote"><Clock3 size={13}/> Progress is stored in this browser on this device. It is not synced to an account or verified by a server. Use Refresh after completing a lesson in another tab.</p>
      {!loading && !records.length && <p className="lpd-empty">No curriculum records were loaded. Try refreshing the dashboard.</p>}
    </section>
  )
}
