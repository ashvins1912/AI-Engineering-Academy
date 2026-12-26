import lesson from '../../content/topics/ibm-acp/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function IBMACPLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="ibm-acp-quiz-"
      firstPrinciplesTitle="Protocol history, migration semantics and naming precision"
      workedKicker="WORKED MIGRATION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Test semantic and security parity"
      codeTitle="Translate contracts, not field names"
      quizKicker="MIGRATION DECISION CHECK"
      mathLabel="Numerical reasoning"
    />
  )
}
