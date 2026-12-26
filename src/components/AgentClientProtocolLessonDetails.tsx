import lesson from '../../content/topics/client-acp/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function AgentClientProtocolLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="client-acp-quiz-"
      firstPrinciplesTitle="The IDE owns the workspace boundary"
      workedKicker="WORKED SESSION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break the client boundary safely"
      codeTitle="Enforce the negotiated contract"
      quizKicker="CLIENT-AGENT DECISION CHECK"
      mathLabel="Capability math"
    />
  )
}
