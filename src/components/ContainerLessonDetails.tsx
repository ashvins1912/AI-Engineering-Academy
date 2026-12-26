import lesson from '../../content/topics/containers/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function ContainerLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="container-quiz-"
      firstPrinciplesTitle="Containerize the process, then constrain it"
      workedKicker="WORKED RELEASE TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Break the container safely"
      codeTitle="Trace the final image and runtime policy"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Memory math"
    />
  )
}
