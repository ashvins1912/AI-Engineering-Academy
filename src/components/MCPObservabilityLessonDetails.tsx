import lesson from '../../content/topics/mcp-observability/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MCPObservabilityLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="mcp-observability-quiz-"
      firstPrinciplesTitle="Make failures visible and recovery safe"
      workedKicker="WORKED RECOVERY TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break and recover the MCP service"
      codeTitle="Operate with safe retry and recovery"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Reliability math"
      rankingExample="MCP observability tracing and error recovery"
    />
  )
}
