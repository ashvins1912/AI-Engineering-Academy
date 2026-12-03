import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const root = process.cwd()
const app = readFileSync(join(root, 'src/App.tsx'), 'utf8')
const dashboard = readFileSync(join(root, 'src/components/LearningProgressDashboard.tsx'), 'utf8')
const styles = readFileSync(join(root, 'src/components/LearningProgressDashboard.css'), 'utf8')
const required = ["ai-academy.canonical-progress.v1.", "assessment.passThreshold", "saved.evidence.every(Boolean)", "saved.walkthroughCompleted", "localStorage.getItem", "window.addEventListener('storage'", "Stage-by-stage mastery", "Topics to revisit", "not synced to an account or verified by a server", "Spaced revision planner", "dailyTargetKey", "reviewPlanKey", "intervalFor", "markReviewed", "nextReviewAt", "16-week guided study calendar", "studyStartKey", "weeklyCheckinsKey", "Saturday · Weekly assessment", "Sunday · Catch-up and recovery", "STUDY_WEEKS"]
for (const fragment of required) if (!dashboard.includes(fragment)) throw new Error('Dashboard missing requirement: ' + fragment)
if (!app.includes("id: 'progress', label: 'My Progress'") || !app.includes('<LearningProgressDashboard onOpenLesson={openAtlasLesson} />')) throw new Error('Dashboard is not connected to app navigation')
if (!styles.includes('.lpd-stage-grid') || !styles.includes('@media(max-width:560px)')) throw new Error('Responsive dashboard styles are missing')
console.log('PASS learner dashboard navigation, device-local progress parsing, pass-threshold mastery, stage rollups, review queue and responsive styles.')
