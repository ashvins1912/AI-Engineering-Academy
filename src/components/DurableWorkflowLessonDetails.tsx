import lesson from '../../content/topics/durable/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function DurableWorkflowLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="durable-workflow-quiz-"
      firstPrinciplesTitle="Durability comes from history, replay and safe activities"
      workedKicker="WORKED RECOVERY TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Test restart, replay and worker replacement"
      codeTitle="Keep workflow logic deterministic"
      quizKicker="ENGINE SELECTION CHECK"
      mathLabel="Replay math"
    />
  )
}
