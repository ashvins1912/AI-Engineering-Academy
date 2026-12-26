import lesson from '../../content/topics/mcp-advanced/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MCPAdvancedLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="mcp-advanced-quiz-"
      firstPrinciplesTitle="Use MRTR for input and Tasks for durable work"
      workedKicker="WORKED MULTI-ROUND TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Attack state and task lifecycle"
      codeTitle="Protect the round trip and task record"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="TTL and round limits"
    />
  )
}
