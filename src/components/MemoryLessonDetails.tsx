import lesson from '../../content/topics/memory/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function MemoryLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="memory-quiz-"
      firstPrinciplesTitle="Three memory types, one controlled context pipeline"
      workedKicker="WORKED NUMERICAL TRACE"
      failuresKicker="MEMORY SECURITY BOUNDARIES"
      failuresTitle="Where production memory systems fail"
      codeTitle="Read the important lines"
      quizKicker="ENGINEERING DECISION CHECK"
    />
  )
}
