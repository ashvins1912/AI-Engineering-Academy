import lesson from '../../content/topics/automation-tools/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function AutomationPlatformLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="automation-tools-quiz-"
      firstPrinciplesTitle="Automation needs explicit trust boundaries"
      workedKicker="WORKED AUTOMATION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Test connector and browser boundaries"
      codeTitle="Enforce API, browser and approval boundaries"
      quizKicker="AUTOMATION SAFETY CHECK"
      mathLabel="Retry budget math"
    />
  )
}
