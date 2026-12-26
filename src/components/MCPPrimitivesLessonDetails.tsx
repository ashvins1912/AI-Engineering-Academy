import lesson from '../../content/topics/mcp-primitives/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MCPPrimitivesLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="mcp-primitives-quiz-"
      firstPrinciplesTitle="Choose the correct MCP primitive"
      workedKicker="WORKED PRIMITIVE TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Challenge each primitive boundary"
      codeTitle="Keep each primitive purpose-specific"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Cache and URI reasoning"
    />
  )
}
