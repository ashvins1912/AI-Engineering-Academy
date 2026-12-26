import lesson from '../../content/topics/tooling/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function ToolIntegrationLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="tool-integration-quiz-"
      firstPrinciplesTitle="Tool calls are privileged production boundaries"
      workedKicker="WORKED FAILURE TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Exercise the resilience boundary"
      codeTitle="Build a safe execution pipeline"
      quizKicker="PRODUCTION READINESS CHECK"
      mathLabel="Numerical reasoning"
    />
  )
}
