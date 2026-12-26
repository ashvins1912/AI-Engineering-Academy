import { curriculum } from './curriculum'
import stages1to2 from './masteryGuides/stages1to2.json'
import stages3to6 from './masteryGuides/stages3to6.json'
import stages7to12 from './masteryGuides/stages7to12.json'

export interface TopicMasteryGuide {
  what: string
  whenToUse: string
  howItWorks: string
  output: string
  knowBeforeThinking: string
  realWorldApplication: string
  originBeforeAfter: {
    before: string
    after: string
    whyMade: string
  }
  configAndKnobs: string
  correlatedTopics: string[]
}

/**
 * Complete 108-topic mastery dictionary merging modular Stage 1-2, 3-6, and 7-12
 * JSON packs. Validated by `npm run audit:learning-content` for 100% coverage,
 * zero duplicate fields, and zero broken correlated topic links.
 */
export const TOPIC_MASTERY_GUIDES: Record<string, TopicMasteryGuide> = {
  ...(stages1to2 as Record<string, TopicMasteryGuide>),
  ...(stages3to6 as Record<string, TopicMasteryGuide>),
  ...(stages7to12 as Record<string, TopicMasteryGuide>)
}

const SLUG_TO_LESSON_ID = new Map<string, string>()
for (const stage of curriculum) {
  for (const mod of stage.modules) {
    for (const lesson of mod.lessons) {
      const slug = lesson.id.includes(':') ? lesson.id.split(':')[1] : lesson.id
      SLUG_TO_LESSON_ID.set(slug, lesson.id)
    }
  }
}

const COMPANION_FALLBACK: Record<string, string> = {
  'mcp-transports': 'stage-7:mcp-transport',
  'mcp-observability': 'stage-7:mcp-architecture'
}

export const getTopicMasteryGuide = (topicId: string): TopicMasteryGuide | undefined =>
  TOPIC_MASTERY_GUIDES[topicId]

export const getStudyHrefForSlug = (slug: string): string => {
  if (slug === 'patterns') return '?multi-agent=1'
  if (slug === 'langgraph') return '?dag-vs-cyclic=1'
  const lessonId = SLUG_TO_LESSON_ID.get(slug) ?? COMPANION_FALLBACK[slug]
  return lessonId ? `?study=${encodeURIComponent(lessonId)}` : `?study=${encodeURIComponent(slug)}`
}
