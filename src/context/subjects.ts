export type SubjectKey = 'foundations' | 'data' | 'models' | 'agents' | 'field' | 'systems' | 'interviews'
export type StudioTrack =
  'ai-stack-5step' | 'plain-english' | 'visual-dl' | 'ml-2026' | 'ds-de' | 'foundations'
export type FrontierOpsTab =
  | 'design'
  | 'from-scratch'
  | 'agentic-coding'
  | 'ai-tools'
  | 'build-ai'
  | 'harness'
  | 'llm-masterclass'
  | 'frontier'
  | 'labs'
  | 'interviews'
export type LabMode = 'runtime' | 'rag-sim' | 'simulators'
export type Resource = { label: string; accessible?: string } & (
  | { kind: 'study'; id: string }
  | { kind: 'studio'; id: StudioTrack }
  | { kind: 'frontier-ops'; id: FrontierOpsTab }
  | { kind: 'vlab'; id: LabMode }
  | { kind: 'curriculum'; id: 'atlas' }
)
export type Subject = { key: SubjectKey; name: string; description: string; resources: Resource[] }
export const subjects: Subject[] = [
  {
    key: 'foundations',
    name: 'Foundations',
    description: 'Start with the basics and build your first working AI system.',
    resources: [
      { kind: 'study', id: 'From Scratch', label: 'From Scratch notes & games' },
      {
        kind: 'frontier-ops',
        id: 'from-scratch',
        label: 'From Scratch learning path',
        accessible: 'Open From Scratch learning path',
      },
      { kind: 'studio', id: 'foundations', label: 'Visual foundations' },
      { kind: 'studio', id: 'ai-stack-5step', label: '5-step AI stack simulator' },
      { kind: 'studio', id: 'plain-english', label: 'Plain-English playbooks' },
    ],
  },
  {
    key: 'data',
    name: 'Data & machine learning',
    description: 'Prepare data, choose an algorithm and see what changes its predictions.',
    resources: [
      { kind: 'study', id: 'AI & ML', label: 'AI & ML lessons' },
      { kind: 'study', id: 'Handbook', label: 'Model selection handbook' },
      { kind: 'study', id: 'Patterns', label: 'Algorithm patterns' },
      {
        kind: 'studio',
        id: 'ml-2026',
        label: 'ML Roadmap 2026 Studio',
        accessible: 'Open ML Roadmap 2026 Studio',
      },
      { kind: 'studio', id: 'ds-de', label: 'Data science & engineering' },
      { kind: 'studio', id: 'visual-dl', label: 'Deep learning visual labs' },
    ],
  },
  {
    key: 'models',
    name: 'Language models & retrieval',
    description: 'Follow a model from training to answering a question with evidence.',
    resources: [
      { kind: 'frontier-ops', id: 'llm-masterclass', label: 'LLM lifecycle' },
      { kind: 'frontier-ops', id: 'frontier', label: 'ChatGPT, Claude & vLLM architecture' },
      { kind: 'frontier-ops', id: 'build-ai', label: 'Build AI assistants & copilots' },
      { kind: 'frontier-ops', id: 'ai-tools', label: 'RAG, MCP, ACP & AI tools' },
      { kind: 'vlab', id: 'rag-sim', label: 'RAG simulator' },
    ],
  },
  {
    key: 'agents',
    name: 'Agents & coding',
    description: 'Connect tools, automate a task and check the result.',
    resources: [
      { kind: 'study', id: 'Agentic coding', label: 'Agentic coding notes' },
      { kind: 'frontier-ops', id: 'agentic-coding', label: 'Coding projects & walkthroughs' },
      { kind: 'study', id: 'Spring AI', label: 'Spring AI for Java' },
      { kind: 'frontier-ops', id: 'harness', label: 'Harness engineering' },
      { kind: 'study', id: 'Engine notes', label: 'Game & intelligence engines' },
    ],
  },
  {
    key: 'field',
    name: 'Forward deployed engineering',
    description: 'Scope a customer problem, rehearse decisions and plan a rollout.',
    resources: [
      { kind: 'study', id: 'FDE', label: 'FDE lessons & field practice' },
      { kind: 'study', id: 'Field game', label: 'Customer scenarios & readiness review' },
    ],
  },
  {
    key: 'systems',
    name: 'System design & production',
    description: 'Trace components, run code and recover from failures.',
    resources: [
      { kind: 'study', id: 'Core', label: 'Core notes & practice' },
      { kind: 'curriculum', id: 'atlas', label: '12-stage course & assessments' },
      { kind: 'study', id: 'AI systems', label: 'AI system walkthroughs' },
      {
        kind: 'frontier-ops',
        id: 'design',
        label: 'System design lab',
        accessible: 'Open system design lab',
      },
      { kind: 'vlab', id: 'runtime', label: 'Virtual lab & code runner' },
      { kind: 'vlab', id: 'simulators', label: 'Simulator gallery' },
      { kind: 'frontier-ops', id: 'labs', label: 'Production failure labs' },
      { kind: 'study', id: 'Incident game', label: 'Incident response games' },
    ],
  },
  {
    key: 'interviews',
    name: 'Interview preparation',
    description: 'Rehearse explanations and defend design decisions.',
    resources: [
      { kind: 'study', id: 'Agent interviews', label: 'Agent interview cards' },
      { kind: 'frontier-ops', id: 'interviews', label: 'Senior engineering interviews' },
    ],
  },
]
export const resources = subjects.flatMap((s) => s.resources)
export const subjectFor = (id: string) => subjects.find((s) => s.resources.some((r) => r.id === id))
