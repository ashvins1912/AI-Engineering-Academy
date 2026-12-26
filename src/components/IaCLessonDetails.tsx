import lesson from '../../content/topics/infra/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function IaCLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="iac-quiz-"
      firstPrinciplesTitle="Describe infrastructure before creating it"
      workedKicker="WORKED PLAN REVIEW"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Find unsafe infrastructure before apply"
      codeTitle="Understand the Terraform plan and resource graph"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Cost math"
    />
  )
}
