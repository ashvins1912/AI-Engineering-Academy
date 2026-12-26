import lesson from '../../content/topics/experiment/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function ExperimentTrackingLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="experiment-tracking-quiz-"
      firstPrinciplesTitle="Track the entire experiment, not only final accuracy"
      workedKicker="WORKED EXPERIMENT"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break provenance and comparison integrity"
      codeTitle="Build reproducible run records"
      quizKicker="REPRODUCIBILITY CHECK"
      mathLabel="Comparison math"
    />
  )
}
