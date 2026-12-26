import lesson from '../../content/topics/agent-eval/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function AgentEvaluationLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="agent-eval-quiz-"
      firstPrinciplesTitle="Measure behavior across the full trajectory"
      workedKicker="WORKED EVALUATION TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Find what aggregate scores can hide"
      codeTitle="Turn traces into release evidence"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Metric calculation"
    />
  )
}
