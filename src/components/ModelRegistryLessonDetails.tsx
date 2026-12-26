import lesson from '../../content/topics/registry/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function ModelRegistryLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="model-registry-quiz-"
      firstPrinciplesTitle="Keep release identity separate from training runs"
      workedKicker="WORKED RELEASE TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Test registry integrity and release governance"
      codeTitle="Bind and govern the release contract"
      quizKicker="RELEASE GOVERNANCE CHECK"
      mathLabel="Release reasoning"
    />
  )
}
