import lesson from '../../content/topics/workflow-patterns/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function WorkflowPatternsLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="workflow-patterns-quiz-"
      firstPrinciplesTitle="Choose the workflow pattern from dependency and failure semantics"
      workedKicker="WORKED SAGA TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break and recover the workflow"
      codeTitle="Implement the workflow primitives"
      quizKicker="WORKFLOW DESIGN CHECK"
      mathLabel="Numerical reasoning"
    />
  )
}
