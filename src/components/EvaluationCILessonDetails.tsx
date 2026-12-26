import lesson from '../../content/topics/eval-ci/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function EvaluationCILessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="evaluation-ci-quiz-"
      firstPrinciplesTitle="AI behavior needs repeatable release tests"
      workedKicker="WORKED EVALUATION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break the evaluation pipeline"
      codeTitle="Make the release decision reproducible"
      quizKicker="CI RELEASE GATE CHECK"
      mathLabel="Regression math"
    />
  )
}
