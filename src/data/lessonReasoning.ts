import cards from './indianIntuitionLessons.json'
import exercises from './topicExercises.json'

const analogies = new Map(cards.flatMap((card) => card.targets.map((id) => [id, card] as const)))
const practice = new Map(Object.entries(exercises))

// An analogy can be shared. Its applied exercise belongs to a specific lesson.
export function reasoningFor(id: string) {
  const analogy = analogies.get(id)
  if (!analogy) return
  return { analogy, exercise: practice.get(id) }
}
