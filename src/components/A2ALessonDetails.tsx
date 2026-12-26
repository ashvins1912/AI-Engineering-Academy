import lesson from '../../content/topics/a2a/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function A2ALessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="a2a-quiz-"
      firstPrinciplesTitle="Agent-to-agent communication is a separate trust boundary"
      workedKicker="WORKED DELEGATION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break the trust boundary safely"
      codeTitle="Discover, delegate, validate and resume"
      quizKicker="INTEROPERABILITY DECISION CHECK"
      mathLabel="Numerical reasoning"
    />
  )
}
