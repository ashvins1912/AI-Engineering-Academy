import lesson from '../../content/topics/state/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function DurableStateLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="state-quiz-"
      firstPrinciplesTitle="A workflow is a state machine, not a fragile loop"
      workedKicker="WORKED RECOVERY TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Crash windows, retries and stale workers"
      codeTitle="Guard every transition and side effect"
      quizKicker="ENGINEERING DECISION CHECK"
    />
  )
}
