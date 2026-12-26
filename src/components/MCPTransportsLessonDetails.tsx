import lesson from '../../content/topics/mcp-transport/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MCPTransportsLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="mcp-transport-quiz-"
      firstPrinciplesTitle="Local process transport versus remote service"
      workedKicker="WORKED DEPLOYMENT TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Attack the transport boundary"
      codeTitle="Harden the remote edge"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Capacity math"
    />
  )
}
