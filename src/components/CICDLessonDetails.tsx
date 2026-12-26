import lesson from '../../content/topics/cicd/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function CICDLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="cicd-quiz-"
      firstPrinciplesTitle="Release AI systems with evidence and control"
      workedKicker="WORKED RELEASE TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Block unsafe releases and recover"
      codeTitle="Connect pipeline evidence to promotion policy"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Canary math"
    />
  )
}
