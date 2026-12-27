import { SubjectDirectory, SubjectSwitch } from './components/SubjectDirectory'
import type { Resource, StudioTrack, FrontierOpsTab, LabMode, SubjectKey } from './context/subjects'
import {StudyOrigin} from './context/gameLinks'
import './components/LiveRanking.css'
import LiveRanking from './components/LiveRanking'
import DesignStudio from './components/DesignStudio'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronRight,
  CircleCheck,
  Code2,
  GraduationCap,
  Layers3,
  Menu,
  Sliders,
  Target,
  Workflow,
  X
} from 'lucide-react'
import { curriculum, type Lesson } from './data/curriculum'
import LessonPractice from './components/LessonPractice'
import TopicLearningStudio from './components/TopicLearningStudio'
import IndianIntuition from './components/IndianIntuition'
import KnowledgeTransferPaths from './components/KnowledgeTransferPaths'
import AssessmentEngine from './components/AssessmentEngine'
import ProductionLabs from './components/ProductionLabs'
import AgenticInterviewStudio from './components/AgenticInterviewStudio'
import ArchitectureFlow from './components/ArchitectureFlow'
import StudentReflection from './components/StudentReflection'
import InteractiveCurriculumModule from './components/InteractiveCurriculumModule'
import FrontierArchitectureDeepDive from './components/FrontierArchitectureDeepDive'
import VirtualLabWorkspace from './components/VirtualLabWorkspace'
import LLMDevelopmentMasterclass from './components/LLMDevelopmentMasterclass'
import DataScienceEngineeringStudio from './components/DataScienceEngineeringStudio'
import HarnessEngineeringStudio from './components/HarnessEngineeringStudio'
import AgenticCodingMasterclass from './components/AgenticCodingMasterclass'
import FromScratchAcademy from './components/FromScratchAcademy'
import MLRoadmap2026Studio from './components/MLRoadmap2026Studio'
import BuildAiSystemsStudio from './components/BuildAiSystemsStudio'
import AiToolsProtocolsStudio from './components/AiToolsProtocolsStudio'
import VisualDeepLearningAtlas from './components/VisualDeepLearningAtlas'
import AtlasLessonShell from './components/AtlasLessonShell'
import VisitorCounterWidget from './components/VisitorCounterWidget'
import LearningProgressDashboard from './components/LearningProgressDashboard'
import PlainEnglishPlaybooksStudio from './components/PlainEnglishPlaybooksStudio'
import AiStackInteractiveLab from './components/AiStackInteractiveLab'
import LetsStartPathway from './components/LetsStartPathway'
import type { PlaybookId } from './data/plainEnglishPlaybooks'
import type { StackModuleId } from './data/aiStackModules'
import { useSiteVisitors } from './hooks/useSiteVisitors'

const Study = lazy(() => import('./context/Study'))
const studyId = () => typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('study')
type WorkspaceView = 'study' | 'overview' | 'vlab' | 'studio' | 'curriculum' | 'frontier-ops' | 'progress'
type LessonFilter = 'all' | 'remaining' | 'completed' | 'bookmarked'
type ModalTab = 'learn' | 'practice' | 'assess'

const WORKSPACE_NAV_ITEMS: { id: WorkspaceView; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'study', label: 'Study' },
  { id: 'vlab', label: 'Virtual Lab' },
  { id: 'curriculum', label: '12-Stage Path' },
  { id: 'progress', label: 'My Progress' }
]

const validLessonIds = new Set(
  curriculum.flatMap(stage => stage.modules.flatMap(module => module.lessons.map(lesson => lesson.id)))
)

const readList = (key: string): string[] => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return [
      ...new Set(
        parsed.filter((value): value is string => typeof value === 'string' && validLessonIds.has(value))
      )
    ]
  } catch {
    return []
  }
}

const persistList = (key: string, value: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be disabled or full. Keep the in-memory learner experience usable.
  }
}

function Academy() {
  const [workspace, setWorkspace] = useState<WorkspaceView>(studyId()?'study':'overview')
  const [origin,setOrigin]=useState<{lesson:string;url:string}|null>(null)
  const [sourceId,setSourceId]=useState('')
  const [labMode,setLabMode] = useState<LabMode>('runtime')
  const [studioTrack, setStudioTrack] = useState<StudioTrack>('ai-stack-5step')
  const [activeStackModuleId, setActiveStackModuleId] = useState<StackModuleId>('module-1-big-picture')
  const [activePlaybookId, setActivePlaybookId] = useState<PlaybookId>('langchain-observability-rbac')
  const [frontierOpsTab, setFrontierOpsTab] = useState<FrontierOpsTab>('ai-tools')
  const [query, setQuery] = useState('')
  const [lessonFilter, setLessonFilter] = useState<LessonFilter>('all')
  const [completed, setCompleted] = useState<string[]>(() => readList('ai-academy.completed.v1'))
  const [bookmarks, setBookmarks] = useState<string[]>(() => readList('ai-academy.bookmarks.v1'))
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [atlasLessonId, setAtlasLessonId] = useState<string>(curriculum[0].modules[0].lessons[0].id)
  const [modalTab, setModalTab] = useState<ModalTab>('learn')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const { stats: visitorStats, loading: visitorLoading } = useSiteVisitors()

  useEffect(() => {
    persistList('ai-academy.completed.v1', completed)
  }, [completed])
  useEffect(() => {
    persistList('ai-academy.bookmarks.v1', bookmarks)
  }, [bookmarks])

  useEffect(() => {
    if (selectedLesson) setModalTab('learn')
  }, [selectedLesson?.id])

  useEffect(() => {
    if (!mobileNavOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileNavOpen])

  const allLessons = useMemo(
    () => curriculum.flatMap(s => s.modules.flatMap(m => m.lessons)),
    []
  )

  const nextRecommendedLesson = useMemo(
    () => allLessons.find(l => !completed.includes(l.id)) ?? allLessons[0],
    [allLessons, completed]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchesFilter = (lessonId: string) => {
      if (lessonFilter === 'completed') return completed.includes(lessonId)
      if (lessonFilter === 'remaining') return !completed.includes(lessonId)
      if (lessonFilter === 'bookmarked') return bookmarks.includes(lessonId)
      return true
    }

    return curriculum
      .map(s => ({
        ...s,
        modules: s.modules
          .map(m => ({
            ...m,
            lessons: m.lessons.filter(l => {
              if (!matchesFilter(l.id)) return false
              if (!q) return true
              return `${l.title} ${l.depth} ${l.lab} ${m.title} ${s.title}`.toLowerCase().includes(q)
            })
          }))
          .filter(m => {
            if (m.lessons.length > 0) return true
            if (lessonFilter !== 'all') return false
            return Boolean(q && `${m.title} ${m.description}`.toLowerCase().includes(q))
          })
      }))
      .filter(s => {
        if (s.modules.length > 0) return true
        if (lessonFilter !== 'all') return false
        return Boolean(!q || s.title.toLowerCase().includes(q))
      })
  }, [query, lessonFilter, completed, bookmarks])

  const total = allLessons.length
  const progress = Math.round((completed.length / total) * 100)
  const moduleCount = curriculum.reduce((n, s) => n + s.modules.length, 0)

  const toggle = (id: string) =>
    setCompleted(v => (v.includes(id) ? v.filter(x => x !== id) : [...v, id]))
  const toggleBookmark = (id: string) =>
    setBookmarks(v => (v.includes(id) ? v.filter(x => x !== id) : [...v, id]))

  const navigateWorkspace = (next: WorkspaceView) => {
    const url=new URL(window.location.href)
    if(workspace!=='study') setOrigin(null)
    if(next!=='study' && url.searchParams.has('study')){
      url.searchParams.delete('study')
      url.searchParams.delete('play')
      window.history.replaceState(null,'',url)
    }
    setWorkspace(next)
    setMobileNavOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openStudy(id: string, play?: 'probe') {
    const url = new URL(location.href)
    url.searchParams.set('study', id)
    if(play)url.searchParams.set('play',play)
    else url.searchParams.delete('play')
    window.history.replaceState(null, '', url)
    navigateWorkspace('study')
  }
  const browseSubject = (key: SubjectKey) => openStudy('subject:' + key)
  function openResource(resource: Resource) {
    setOrigin(null)
    setSourceId('')
    switch (resource.kind) {
      case 'study': return openStudy('resume:' + resource.id)
      case 'studio': setStudioTrack(resource.id); break
      case 'frontier-ops': setFrontierOpsTab(resource.id); break
      case 'vlab': setLabMode(resource.id); break
    }
    navigateWorkspace(resource.kind)
  }
  const currentResource = workspace==='studio'?studioTrack:
    workspace==='frontier-ops'?frontierOpsTab:
    workspace==='vlab'?labMode:workspace==='curriculum'?'atlas':null

  const activeAtlasMeta = useMemo(() => {
    for (let sIdx = 0; sIdx < curriculum.length; sIdx++) {
      const st = curriculum[sIdx]
      for (const mod of st.modules) {
        const found = mod.lessons.find(l => l.id === atlasLessonId)
        if (found) {
          return { lesson: found, stage: st, moduleTitle: mod.title, stageIndex: sIdx + 1 }
        }
      }
    }
    const fallbackStage = curriculum[0]
    const fallbackMod = fallbackStage.modules[0]
    return {
      lesson: fallbackMod.lessons[0],
      stage: fallbackStage,
      moduleTitle: fallbackMod.title,
      stageIndex: 1
    }
  }, [atlasLessonId])

  const openAtlasLesson = (lesson: Lesson) => {
    setAtlasLessonId(lesson.id)
    navigateWorkspace('curriculum')
  }

  const openLessonById = (lessonId: string) => {
    const found = allLessons.find(l => l.id === lessonId)
    if (found) openAtlasLesson(found)
  }

  const openPlaybook = (playbookId: PlaybookId) => {
    setActivePlaybookId(playbookId)
    setStudioTrack('plain-english')
    navigateWorkspace('studio')
  }

  const openStackModule = (moduleId: StackModuleId) => {
    setActiveStackModuleId(moduleId)
    setStudioTrack('ai-stack-5step')
    navigateWorkspace('studio')
  }

  const openStage = (stageId: string) => {
    const stageObj = curriculum.find(s => s.id === stageId)
    if (stageObj?.modules[0]?.lessons[0]) {
      setAtlasLessonId(stageObj.modules[0].lessons[0].id)
    }
    navigateWorkspace('curriculum')
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="ux-skip-link">
        Skip to main content
      </a>
      {/* Strict 3-Zone Top Navigation Bar + Responsive Mobile Toggle */}
      <header className="topbar">
        <button
          type="button"
          className="brand-wordmark"
          onClick={() => navigateWorkspace('overview')}
        >
          <BrainCircuit size={20} />
          <span>AI Engineering Academy</span>
        </button>

        <nav className="top-nav" aria-label="Learning workspaces">
          {WORKSPACE_NAV_ITEMS.map(item => (
            <button
              key={item.id}
              type="button"
              className={`ux-nav-btn ${workspace === item.id ? 'active' : ''}`}
              aria-current={workspace === item.id ? 'page' : undefined}
              onClick={() => navigateWorkspace(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="top-cta"
          onClick={() => { setLabMode('runtime'); navigateWorkspace('vlab') }}
        >
          Run Virtual Lab
        </button>

        <button
          type="button"
          className="ux-mobile-menu-btn"
          aria-expanded={mobileNavOpen}
          aria-controls="mobile-workspace-drawer"
          aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileNavOpen(v => !v)}
        >
          {mobileNavOpen ? <X size={19} /> : <Menu size={19} />}
          <span>{mobileNavOpen ? 'Close' : 'Menu'}</span>
        </button>
      </header>

      {mobileNavOpen && (
        <nav
          id="mobile-workspace-drawer"
          className="ux-mobile-drawer"
          aria-label="Mobile workspace navigation"
        >
          <div className="ux-mobile-drawer-list">
            {WORKSPACE_NAV_ITEMS.map(item => (
              <button
                key={item.id}
                type="button"
                className={`ux-mobile-nav-item ${workspace === item.id ? 'active' : ''}`}
                aria-current={workspace === item.id ? 'page' : undefined}
                onClick={() => navigateWorkspace(item.id)}
              >
                <span>{item.label}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="bc-btn-primary ux-mobile-cta"
            onClick={() => { setLabMode('runtime'); navigateWorkspace('vlab') }}
          >
            Run Virtual Lab
          </button>
        </nav>
      )}

      <StudyOrigin.Provider value={origin}>
      <main
        id="main-content"
        tabIndex={-1}
        className={`ux-main ${workspace === 'curriculum' ? 'ux-main-atlas' : ''}`}
      >
        {/* ================================================================
            WORKSPACE 1: OVERVIEW & LEARNING PATH HUB
        ================================================================= */}
        {currentResource && <SubjectSwitch current={currentResource} open={openResource} browse={browseSubject}/>}
        {workspace === 'study' && (
          <Suspense fallback={<p role="status">Opening study notes…</p>}>
            <Study openResource={openResource} initial={studyId()||''} open={id=>{
              const params=new URLSearchParams(window.location.search)
              const source=params.get('study')||'hub:python-data-model'
              const round=params.get('play')
              setOrigin({lesson:id,url:'?study='+encodeURIComponent(source)+(round?'&play='+encodeURIComponent(round):'')})
              if(id.startsWith('stage-'))return openLessonById(id)
              setSourceId(id.split(':')[1])
              setFrontierOpsTab(id.startsWith('fs:')?'from-scratch':'agentic-coding')
              navigateWorkspace('frontier-ops')
            }}/>
          </Suspense>
        )}
        {workspace === 'overview' && (
          <div className="ux-overview">
            <section className="hero ux-hero">
              <div className="bc-meta-line">
                <span>Independent Learning Platform</span>
                <span aria-hidden="true">·</span>
                <span>Foundations to Production</span>
                <span aria-hidden="true">·</span>
                <span>Interactive DFDs &amp; Simulators</span>
              </div>
              <h1>
                Become an <em>AI Systems Engineer.</em>
              </h1>
              <p>
                Learn the foundations, trace a working example and practise one decision at a time.
                For customer projects, follow the Forward Deployed Engineering (FDE) path.
              </p>

              <div className="ux-hero-actions">
                <button type="button" className="bc-btn-primary ux-hero-primary" onClick={()=>navigateWorkspace('study')}>
                  Study notes &amp; practice games <ArrowRight size={16}/>
                </button>
                <button type="button" className="bc-btn-secondary ux-hero-secondary" onClick={() => openStudy('resume:FDE')}>
                  <BookOpen size={16}/> FDE learning path · 36 lessons
                </button>
                <button type="button" className="bc-btn-secondary ux-hero-secondary" onClick={()=>openStudy('hub:rag-pipeline','probe')}>P.R.O.B.E. simulator</button>
                <a className="bc-btn-secondary ux-hero-secondary" href="?playground=mini">Build an AI system · 50 labs</a>
                <a className="bc-btn-secondary ux-hero-secondary" href="?study=agentic%3A30&amp;play=company">Practice · Build a company coding agent</a>
                <a className="bc-btn-secondary ux-hero-secondary" href="?multi-agent=1">Multi-Agent Studio · Animated Simulator</a>
                <a className="bc-btn-secondary ux-hero-secondary" href="?dag-vs-cyclic=1">DAG vs. Cyclic Graphs Guide</a>
                <a className="bc-btn-secondary ux-hero-secondary" href="?roadmap=fde">Weighted AI/FDE DAG · 20 Nodes</a>
              </div>
            </section>

            <LetsStartPathway
              onOpenStudy={id => openStudy(id)}
              onOpenRagSim={() => { setLabMode('rag-sim'); navigateWorkspace('vlab') }}
            />

            <SubjectDirectory open={openResource} browse={browseSubject} openStudy={openStudy}/>

            <section aria-label="Course statistics">
              <div className="hero-stats ux-kpi-strip">
                <div>
                  <strong className="bc-tabular">{curriculum.length}</strong>
                  <span>Structured stages</span>
                </div>
                <div>
                  <strong className="bc-tabular">{moduleCount}</strong>
                  <span>Engineering modules</span>
                </div>
                <div>
                  <strong className="bc-tabular">{total}</strong>
                  <span>Core lessons</span>
                </div>
                <div>
                  <strong className="bc-tabular">{progress}%</strong>
                  <span>Core completion ({completed.length}/{total})</span>
                </div>
                <div>
                  <strong className="bc-tabular">
                    {visitorLoading && !visitorStats
                      ? '—'
                      : (visitorStats?.uniqueVisitors ?? 0).toLocaleString()}
                  </strong>
                  <span>
                    {visitorStats?.localOnly ? 'This browser' : 'Unique visitors'} ({(visitorStats?.totalVisits ?? 0).toLocaleString()} visits)
                  </span>
                </div>
              </div>
            </section>

            {/* Compact Mastery & Resume Bar */}
            <section className="ux-resume-bar" aria-label="Learning progress">
              <div className="ux-resume-left">
                <div className="ux-resume-meta">
                  <strong>Your Learning Progress</strong>
                  <span className="bc-tabular">
                    {completed.length} / {total} completed · {bookmarks.length} bookmarked
                  </span>
                </div>
                <progress className="ux-progress" value={completed.length} max={total} />
                <p className="ux-resume-next">
                  Recommended next lesson: <strong>{nextRecommendedLesson.title}</strong>
                </p>
              </div>
              <button
                type="button"
                className="bc-btn-secondary"
                onClick={() => openAtlasLesson(nextRecommendedLesson)}
              >
                <span>Open Next Lesson</span>
                <ChevronRight size={15} />
              </button>
            </section>

            <LiveRanking/>
            <KnowledgeTransferPaths onOpenStage={openStage}/>

            {/* Quick Stage Jump Index */}
            <section className="ux-stage-index" aria-label="12-stage curriculum index">
              <div className="ux-section-intro">
                <h2>The 12-Stage Curriculum Map</h2>
                <p>Jump straight into any stage to explore its modules, interactive labs, and lessons.</p>
              </div>
              <div className="ux-stage-map-grid">
                {curriculum.map((stage, idx) => {
                  const stageLessons = stage.modules.flatMap(m => m.lessons)
                  const stageDone = stageLessons.filter(l => completed.includes(l.id)).length
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      className="ux-stage-map-item"
                      onClick={() => openStage(stage.id)}
                    >
                      <span className="ux-stage-map-num bc-tabular">
                        Stage {String(idx + 1).padStart(2, '0')}
                      </span>
                      <strong>{stage.title}</strong>
                      <small className="bc-tabular">
                        {stageLessons.length} lessons · {stageDone} done
                      </small>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Unifying End-to-End Request Architecture Mental Model */}
            <div id="system-flow">
              <ArchitectureFlow />
            </div>
          </div>
        )}

        {workspace === 'progress' && <div className="ux-workspace-view"><LearningProgressDashboard onOpenLesson={openAtlasLesson} /></div>}

        {/* ================================================================
            WORKSPACE 2: VIRTUAL LAB, LIVE RUN ENV & ALL SIMULATORS WALL
        ================================================================= */}
        {workspace === 'vlab' && (
          <div className="ux-workspace-view">
            <VirtualLabWorkspace mode={labMode}
              onOpenFrontier={() => {
                setFrontierOpsTab('frontier')
                navigateWorkspace('frontier-ops')
              }}
              onOpenProduction={() => {
                setFrontierOpsTab('labs')
                navigateWorkspace('frontier-ops')
              }}
              onOpenCurriculumStage={openStage}
            />
          </div>
        )}

        {/* ================================================================
            WORKSPACE 3: GUIDED VISUAL STUDIO (ML ROADMAP 2026 + DS/DE + FOUNDATIONS)
        ================================================================= */}
        {workspace === 'studio' && (
          <div className="ux-workspace-view">
            {studioTrack === 'ai-stack-5step' && (
              <AiStackInteractiveLab
                initialModuleId={activeStackModuleId}
                onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }}
                onOpenPlainEnglishGuides={() => setStudioTrack('plain-english')}
              />
            )}
            {studioTrack === 'plain-english' && (
              <PlainEnglishPlaybooksStudio
                initialPlaybookId={activePlaybookId}
                onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }}
                onOpenCurriculumLesson={openLessonById}
              />
            )}
            {studioTrack === 'visual-dl' && <VisualDeepLearningAtlas />}
            {studioTrack === 'ml-2026' && (
              <MLRoadmap2026Studio onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }} />
            )}
            {studioTrack === 'ds-de' && (
              <DataScienceEngineeringStudio onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }} />
            )}
            {studioTrack === 'foundations' && <InteractiveCurriculumModule />}
          </div>
        )}

        {/* ================================================================
            WORKSPACE 3: FULL 12-STAGE CURRICULUM EXPLORER
        ================================================================= */}
        {workspace === 'curriculum' && (
          <div className="ux-workspace-view atlas-workspace-wrap">
            <AtlasLessonShell
              curriculum={curriculum}
              filteredCurriculum={filtered}
              activeLesson={activeAtlasMeta.lesson}
              activeStage={activeAtlasMeta.stage}
              activeModuleTitle={activeAtlasMeta.moduleTitle}
              stageIndex={activeAtlasMeta.stageIndex}
              completed={completed}
              bookmarks={bookmarks}
              query={query}
              lessonFilter={lessonFilter}
              totalLessons={total}
              onQueryChange={setQuery}
              onFilterChange={setLessonFilter}
              onSelectLesson={lesson => {
                setAtlasLessonId(lesson.id)
              }}
              onToggleComplete={toggle}
              onToggleBookmark={toggleBookmark}
              onOpenPlaybook={openPlaybook}
              onOpenStackModule={openStackModule}
              practiceNode={<LessonPractice lesson={activeAtlasMeta.lesson} />}
            />
          </div>
        )}

        {/* ================================================================
            WORKSPACE 5: FRONTIER LLM, vLLM, PRODUCTION LABS & INTERVIEWS
        ================================================================= */}
        {workspace === 'frontier-ops' && (
          <div className="ux-workspace-view">
            {frontierOpsTab === 'design' && <DesignStudio/>}
            {frontierOpsTab === 'from-scratch' && (sourceId ? <FromScratchAcademy initialId={sourceId} /> : <FromScratchAcademy />)}
            {frontierOpsTab === 'agentic-coding' && (sourceId ? <AgenticCodingMasterclass initialId={sourceId} /> : <AgenticCodingMasterclass />)}
            {frontierOpsTab === 'ai-tools' && (
              <AiToolsProtocolsStudio onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }} />
            )}
            {frontierOpsTab === 'build-ai' && (
              <BuildAiSystemsStudio onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }} />
            )}
            {frontierOpsTab === 'harness' && (
              <HarnessEngineeringStudio onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }} />
            )}
            {frontierOpsTab === 'llm-masterclass' && (
              <LLMDevelopmentMasterclass onLaunchVirtualLab={() => { setLabMode('runtime'); navigateWorkspace('vlab') }} />
            )}
            {frontierOpsTab === 'frontier' && <FrontierArchitectureDeepDive />}
            {frontierOpsTab === 'labs' && <ProductionLabs/>}
            {frontierOpsTab === 'interviews' && <AgenticInterviewStudio />}
          </div>
        )}
      </main>
      </StudyOrigin.Provider>

      <footer className="ux-footer">
        <div className="ux-footer-stack">
          <VisitorCounterWidget stats={visitorStats} loading={visitorLoading} />
          <div className="ux-footer-inner">
            <span>AI Engineering Academy · Independent Curriculum Platform</span>
            <div className="ux-footer-links">
              <button type="button" onClick={() => { setLabMode('runtime'); navigateWorkspace('vlab') }}>
                Virtual Lab
              </button>
              <button type="button" onClick={() => navigateWorkspace('studio')}>
                Guided Studio
              </button>
              <button type="button" onClick={() => navigateWorkspace('curriculum')}>
                12-Stage Path
              </button>
              <button type="button" onClick={() => navigateWorkspace('frontier-ops')}>
                Frontier &amp; Ops
              </button>
              <button type="button" onClick={() => navigateWorkspace('progress')}>
                My Progress
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          REDESIGNED 3-TAB GUIDED LESSON WORKSPACE MODAL (1040px WIDE)
      ===================================================================== */}
      {selectedLesson && (
        <div
          className="lesson-overlay"
          role="presentation"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setSelectedLesson(null)
          }}
        >
          <section
            className="lesson-detail ux-lesson-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lesson-title"
          >
            <header className="detail-header">
              <div>
                <div className="bc-meta-line">
                  <GraduationCap size={14} />
                  <span>Guided Lesson Workspace</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedLesson.id.replace(':', ' / ')}</span>
                </div>
                <h2 id="lesson-title">{selectedLesson.title}</h2>
                <p>{selectedLesson.depth}</p>
              </div>
              <button
                type="button"
                className="close-detail"
                onClick={() => setSelectedLesson(null)}
                aria-label="Close lesson"
              >
                <X size={18} />
              </button>
            </header>

            {/* Focused 3-Tab Lesson Navigation */}
            <div className="ux-modal-tabs" role="tablist" aria-label="Lesson workspace sections">
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'learn'}
                className={modalTab === 'learn' ? 'active' : ''}
                onClick={() => setModalTab('learn')}
              >
                <BookOpen size={15} />
                <span>01. Concept, DFD &amp; Simulator</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'practice'}
                className={modalTab === 'practice' ? 'active' : ''}
                onClick={() => setModalTab('practice')}
              >
                <Code2 size={15} />
                <span>02. Hands-On Lab &amp; Code</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'assess'}
                className={modalTab === 'assess' ? 'active' : ''}
                onClick={() => setModalTab('assess')}
              >
                <Sliders size={15} />
                <span>03. Assessment &amp; Reflection</span>
              </button>
            </div>

            <div className="detail-scroll">
              {modalTab === 'learn' && (
                <>
                  <div className="detail-lab">
                    <Workflow size={18} />
                    <div>
                      <span>Hands-on lab target</span>
                      <strong>{selectedLesson.lab}</strong>
                    </div>
                  </div>

                  <div className="ux-lesson-two-col">
                    <section className="detail-section">
                      <h3>
                        <Target size={16} /> Learning objectives
                      </h3>
                      <ul>
                        {selectedLesson.objectives.map(x => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </section>
                    <section className="detail-section">
                      <h3>
                        <Layers3 size={16} /> Prerequisites
                      </h3>
                      <ul>
                        {selectedLesson.prerequisites.map(x => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  <section className="detail-section">
                    <h3>01. Build intuition</h3>
                    <p>{selectedLesson.intuition}</p>
                  </section>

                  <section className="detail-section">
                    <h3>02. Worked example</h3>
                    <p>{selectedLesson.workedExample}</p>
                  </section>

                  <IndianIntuition key={selectedLesson.id} lessonId={selectedLesson.id}/>
                  <TopicLearningStudio lesson={selectedLesson}/>
                </>
              )}

              {modalTab === 'practice' && (
                <>
                  <LessonPractice lesson={selectedLesson}/>
                  <section className="detail-section">
                    <h3>Practice exercises</h3>
                    <ol>
                      {selectedLesson.exercises.map(x => (
                        <li key={x}>{x}</li>
                      ))}
                    </ol>
                  </section>
                  <section className="detail-section">
                    <h3>Production engineering note</h3>
                    <p>{selectedLesson.productionNote}</p>
                  </section>
                </>
              )}

              {modalTab === 'assess' && (
                <>
                  <AssessmentEngine key={`modal-assess-${selectedLesson.id}`} lesson={selectedLesson} />
                  <section className="detail-section assessment">
                    <h3>Mastery assessment criteria</h3>
                    <p>{selectedLesson.assessment}</p>
                  </section>
                  <StudentReflection key={`modal-reflect-${selectedLesson.id}`} lesson={selectedLesson} />
                </>
              )}
            </div>

            <footer className="detail-footer">
              <button
                type="button"
                className="secondary-action"
                onClick={() => toggleBookmark(selectedLesson.id)}
              >
                <Bookmark
                  size={15}
                  fill={bookmarks.includes(selectedLesson.id) ? 'currentColor' : 'none'}
                />
                <span>{bookmarks.includes(selectedLesson.id) ? 'Bookmarked' : 'Save Bookmark'}</span>
              </button>

              <div className="ux-modal-footer-right">
                {modalTab !== 'assess' && (
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={() => setModalTab(modalTab === 'learn' ? 'practice' : 'assess')}
                  >
                    <span>
                      {modalTab === 'learn' ? 'Next: Hands-On Lab' : 'Next: Assessment'}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                )}
                <button
                  type="button"
                  className="primary-action"
                  onClick={() => toggle(selectedLesson.id)}
                >
                  {completed.includes(selectedLesson.id) ? (
                    <>
                      <Check size={16} /> Completed
                    </>
                  ) : (
                    <>
                      <CircleCheck size={16} /> Mark Complete
                    </>
                  )}
                </button>
              </div>
            </footer>
          </section>
        </div>
      )}
    </div>
  )
}

const Playground=lazy(()=>import('./playground/Playground'))
const MultiAgentStudio=lazy(()=>import('./components/MultiAgentLearningStudio'))
const DagCyclicGuide=lazy(()=>import('./components/DagVsCyclicGuide'))
const WeightedRoadmap=lazy(()=>import('./components/WeightedRoadmapExplorer'))
export default function App(){
  const params=new URLSearchParams(location.search)
  if(params.has('playground')) return <Suspense fallback={<p role="status">Opening system playground…</p>}><Playground/></Suspense>
  if(params.has('multi-agent')) return <Suspense fallback={<p role="status">Opening Multi-Agent Learning Studio…</p>}><MultiAgentStudio onExit={()=>{const next=new URL(location.href);next.searchParams.delete('multi-agent');location.href=next.toString()}}/></Suspense>
  if(params.has('dag-vs-cyclic')) return <Suspense fallback={<p role="status">Opening DAG vs. Cyclic Graphs Guide…</p>}><DagCyclicGuide onExit={()=>{const next=new URL(location.href);next.searchParams.delete('dag-vs-cyclic');location.href=next.toString()}}/></Suspense>
  if(params.has('roadmap')) return <Suspense fallback={<p role="status">Opening Weighted AI &amp; FDE DAG Roadmap…</p>}><WeightedRoadmap onExit={()=>{const next=new URL(location.href);next.searchParams.delete('roadmap');location.href=next.toString()}}/></Suspense>
  return <Academy/>
}
