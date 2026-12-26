import lesson from '../../content/topics/mcp-architecture/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MCPArchitectureLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="mcp-quiz-"
      firstPrinciplesTitle="Understand the host, client and server"
      workedKicker="WORKED PROTOCOL TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Attack the protocol boundary"
      codeTitle="Inspect lifecycle and trust boundaries"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Request correlation"
    />
  )
}
