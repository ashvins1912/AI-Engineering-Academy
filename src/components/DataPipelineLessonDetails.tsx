import lesson from '../../content/topics/data-pipeline/lesson.json'
import { TopicLessonDetailView } from './shared/TopicLessonDetailView'

export default function DataPipelineLessonDetails() {
  return (
    <TopicLessonDetailView
      lesson={lesson}
      quizPrefix="data-pipeline-quiz-"
      firstPrinciplesTitle="Data quality is part of model correctness"
      workedKicker="WORKED PIPELINE TRACE"
      failuresKicker="FAILURE INJECTION LABS"
      failuresTitle="Make the pipeline fail safely"
      codeTitle="Follow data from source to manifest"
      quizKicker="ENGINEERING DECISION CHECK"
      mathLabel="Numerical reasoning"
    />
  )
}
