import lesson from '../../content/topics/event-driven/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function EventDrivenLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="event-driven-quiz-"
      firstPrinciplesTitle="Events describe facts; consumers react safely"
      workedKicker="WORKED EVENT TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Test duplicate, delayed and malicious events"
      codeTitle="Build an at-least-once safe consumer"
      quizKicker="EVENT ARCHITECTURE CHECK"
      mathLabel="Queue math"
    />
  )
}
