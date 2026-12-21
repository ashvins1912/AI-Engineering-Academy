import lessons from './fdeLessons.json'

export const primers: Record<string, { title: string; explain: string; question: string; answer: string }> = {
  workflow: {
    title: 'Map a workflow',
    explain:
      'Write one line per handoff with an actor, input, decision, output and exception owner. Walk one normal case and one failure through the map.',
    question: 'A supervisor signs a dispatcher’s edit. Who owns the approval?',
    answer: 'The supervisor. Record the dispatcher as proposer so the two actions can be traced separately.',
  },
  rates: {
    title: 'Measure an outcome',
    explain:
      'Fix a population and time window. Divide the count of interest by eligible cases. Compare percentage points for absolute rate changes and divide by the baseline for relative changes.',
    question: 'Failures fall from 10 in 100 to 12 in 200. What changed?',
    answer:
      'The rate fell from 10% to 6%, down four percentage points or 40% relative. The absolute count rose.',
  },
  testing: {
    title: 'Build a repeatable test',
    explain:
      'A fixture is a fixed input with known conditions. Write the expected output first, reproduce the failure, change one thing and rerun both the failing case and a known good control. Record the source revision.',
    question: 'Why retain a valid order when fixing invalid ones?',
    answer: 'A handler that rejects everything would pass the invalid case but break the control.',
  },
  api: {
    title: 'Read an API exchange',
    explain:
      'Identify the HTTP method, resource, authenticated caller, request body, response status and request ID. A client timeout only tells you the response did not arrive in time.',
    question: 'A create request timed out. Is another create safe?',
    answer:
      'Check the operation result or use a supported idempotency key for the same intent. The first request may have committed.',
  },
  files: {
    title: 'Parse a data file',
    explain:
      'Decode bytes with the agreed character set, then parse the file format and validate named fields against a schema. Treat identifiers as text even if they contain only digits.',
    question: 'Why preserve 0012 when parsing a CSV?',
    answer: 'Casting to an integer turns it into 12 and may collapse two distinct source identifiers.',
  },
  sql: {
    title: 'Reason about rows and transactions',
    explain:
      'Define what one row represents. A unique key prevents duplicate identities. A join returns matching combinations. A transaction commits grouped changes together or rolls them back.',
    question: 'One invoice joins three lines. How many joined rows represent it?',
    answer: 'Three. Sum line amounts or group by invoice before using invoice-level amounts.',
  },
  events: {
    title: 'Trace asynchronous delivery',
    explain:
      'A producer emits a message. A consumer processes it and records progress at a checkpoint. If it stops before recording progress it may see the same message again. Idempotency means repeating the operation leaves the same intended effect.',
    question: 'Should a retry get a new business operation key?',
    answer: 'Keep the same key for the same intent. Use a distinct key for a genuinely new action.',
  },
  identity: {
    title: 'Separate identity and permission',
    explain:
      'Authentication establishes a principal. Authorization evaluates a specific action on a resource in a tenant. A tenant is a customer boundary. Use verified membership and enforce decisions on the server.',
    question: 'Can a signed-in user read another tenant’s invoice by changing a URL?',
    answer: 'The server must deny access without a grant for that resource, even if the invoice ID is valid.',
  },
  network: {
    title: 'Follow a network request',
    explain:
      'DNS resolves a service name to an address. A route chooses the path, network rules filter traffic and TLS checks the peer against a trusted identity before application data flows.',
    question: 'The name resolves. Does that prove the service is reachable?',
    answer: 'No. Verify the destination, permitted port, TLS handshake and application response separately.',
  },
  runtime: {
    title: 'Understand a deployment',
    explain:
      'An image packages a program and dependencies. A container runs it. A Kubernetes pod groups containers and a replica is a copy serving the workload. Record image digest, configuration and data schema when comparing releases.',
    question: 'Can two replicas of the same image behave differently?',
    answer: 'Yes. Compare configuration, permissions, resources and dependencies before blaming code.',
  },
  retrieval: {
    title: 'Trace a grounded answer',
    explain:
      'Split a document into passages with source IDs. Keyword search matches terms and vector search finds nearby representations. Ranking selects evidence for the model. Check each factual claim against the cited passage.',
    question: 'A cited page mentions a contract but omits its price. Is the price supported?',
    answer: 'No. A relevant page can still lack evidence for the specific claim.',
  },
}

export const fieldPath = lessons.map((lesson, index) => ({
  ...lesson,
  index,
  foundations: lesson.skills.map((key) => primers[key]),
}))
export const fieldById = new Map(fieldPath.map((item) => [item.id, item]))
export function practiceText(id: string) {
  const lesson = fieldById.get(id)
  if (!lesson) return ''
  return [
    lesson.term,
    lesson.definition,
    lesson.concept,
    lesson.task,
    ...lesson.steps.flatMap((s) => [s.action, s.expected]),
    ...lesson.foundations.flatMap((p) => Object.values(p)),
  ].join(' ')
}
