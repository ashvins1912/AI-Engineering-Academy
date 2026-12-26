import lesson from '../../content/topics/patterns/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function AgentPatternsLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="patterns-quiz-"
      firstPrinciplesTitle="Agent topology is an engineering decision"
      workedKicker="WORKED TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break each topology safely"
      codeTitle="Bound the control plane"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Numerical reasoning"
    />
  )
}
