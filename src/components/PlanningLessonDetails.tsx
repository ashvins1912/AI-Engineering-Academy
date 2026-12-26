import lesson from '../../content/topics/planning/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function PlanningLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="planning-quiz-"
      firstPrinciplesTitle="Understand planning and task decomposition"
      workedKicker="WORKED NUMERICAL TRACE"
      failuresKicker="PRODUCTION FAILURE LABS"
      failuresTitle="How dependency planners fail"
      codeTitle="Read the important lines"
      quizKicker="ENGINEERING DECISION CHECK"
      showGlossary={false}
    />
  )
}
