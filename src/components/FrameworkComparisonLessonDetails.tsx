import lesson from '../../content/topics/frameworks/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function FrameworkComparisonLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="framework-quiz-"
      firstPrinciplesTitle="Choose by workload fit and measured evidence"
      workedKicker="BENCHMARK WALKTHROUGH"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Challenge the framework decision"
      codeTitle="Keep the domain contract stable"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Weighted score"
    />
  )
}
