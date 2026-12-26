import lesson from '../../content/topics/langgraph/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function GraphOrchestrationLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="graph-quiz-"
      firstPrinciplesTitle="Think in state, nodes and transitions"
      workedKicker="WORKED GRAPH TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Test graph recovery and safety"
      codeTitle="Understand the graph runtime"
      quizKicker="ENGINEERING DECISION CHECK"
    />
  )
}
