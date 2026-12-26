import lesson from '../../content/topics/mcp-security/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MCPSecurityLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="mcp-security-quiz-"
      firstPrinciplesTitle="OAuth protects the resource, not just the connection"
      workedKicker="WORKED AUTHORIZATION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Attack the OAuth boundary"
      codeTitle="Enforce resource-bound access"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Token reasoning"
    />
  )
}
