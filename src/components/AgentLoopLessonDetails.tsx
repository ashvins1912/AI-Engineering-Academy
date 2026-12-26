import lesson from '../../content/topics/agent-loop/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function AgentLoopLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="agent-loop-quiz-${index}"
      firstPrinciplesTitle="Understand the agent loop"
      workedKicker="WORKED NUMERICAL TRACE"
      failuresKicker="PRODUCTION FAILURE LABS"
      failuresTitle="How agent loops fail in real systems"
      codeTitle="Read the important lines"
      quizKicker="ENGINEERING DECISION CHECK"
      showGlossary={false}
    />
  )
}
