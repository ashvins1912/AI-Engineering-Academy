import lesson from '../../content/topics/human-loop/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function HumanLoopLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="human-loop-quiz-"
      firstPrinciplesTitle="Human approval is a server-side control boundary"
      workedKicker="WORKED APPROVAL TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Attack the approval boundary"
      codeTitle="Enforce approval at the tool boundary"
      quizKicker="ENGINEERING DECISION CHECK"
    />
  )
}
