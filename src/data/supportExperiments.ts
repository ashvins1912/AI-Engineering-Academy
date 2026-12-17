// The browser runs only these local calculations. Python snippets are for the learner.
export type Experiment = {
  title: string
  input: string
  max: number
  start: number
  predict: string
  python: string
  calculate: (x: number) => number
  unit: string
  explain: string
  limitation: string
}

export const experiments: Experiment[] = [
  {
    title: 'Prepare the ticket data', input: 'Duplicate rows', max: 9, start: 2,
    predict: '10 rows mein kuch extra copies hain. Har original ki ek copy rakho. Kitne unique tickets bachenge?',
    python: 'result = 10 - x', calculate: x => 10 - x, unit: 'unique tickets',
    explain: 'Count only the extra copies in x. For three copies of the same ticket, two rows are extra.',
    limitation: 'Use stable IDs. Two people asking the same question can represent two valid tickets.'
  },
  {
    title: 'Route refund tickets', input: 'Refund tickets found', max: 8, start: 6,
    predict: '8 actual refund cases hain. Agar ek aur case identify hua toh recall kitna badhega?',
    python: 'result = 100 * x / 8', calculate: x => 100 * x / 8, unit: '% recall',
    explain: 'Each hit adds 12.5 percentage points. Missing two of eight gives 75% recall.',
    limitation: 'Flagging every ticket gives full recall but may waste reviewer time. Measure precision too.'
  },
  {
    title: 'Train a wait-time predictor', input: 'Learning rate in tenths', max: 15, start: 1,
    predict: 'Prediction 6 minutes hai, target 4. Squared loss ka slope 4 hai. Rate badhane par loss hamesha ghatega?',
    python: 'rate = x / 10\nweight = 6 - rate * 4\nresult = (weight - 4) ** 2',
    calculate: x => (6 - (x / 10) * 4 - 4) ** 2, unit: 'squared error',
    explain: 'Try 5, 10 and 15. Rate 0.5 reaches the target. At 1.5 the step overshoots and loss grows to 16.',
    limitation: 'This single parameter has a known gradient. Larger networks need repeated validation.'
  },
  {
    title: 'Mix two token values', input: 'First scaled attention score', max: 5, start: 1,
    predict: 'Values 8 aur 4 hain. Second score zero hai. Dono scores equal hon toh output kya hoga?',
    python: 'from math import exp\np = 1 / (1 + exp(-x))\nresult = p * 8 + (1 - p) * 4',
    calculate: x => 4 + 4 / (1 + Math.exp(-x)), unit: 'attention output',
    explain: 'With scores [x, 0], softmax gives the first position weight p. At zero the average is 6. At one it is about 6.924.',
    limitation: 'A head mixes features. This value does not measure the truth of the final answer.'
  },
  {
    title: 'Choose a retrieval cutoff', input: 'Top k passages', max: 6, start: 2,
    predict: 'Correct policy rank 3 aur exception rank 5 par hai. Dono ke liye minimum k kitna hai?',
    python: 'ranks = [3, 5]\nresult = sum(r <= x for r in ranks)',
    calculate: x => [3, 5].filter(r => r <= x).length, unit: 'of 2 required passages',
    explain: 'k = 3 returns the policy. k = 5 includes the exception too. Zero means search is skipped.',
    limitation: 'More passages also consume context. Check whether the answer actually uses the exception.'
  },
  {
    title: 'Bound the agent loop', input: 'Calls already made', max: 5, start: 3,
    predict: 'Agent ka budget 5 calls hai. Kya search aur verification dono ke liye abhi jagah hai?',
    python: 'result = max(0, 5 - x)', calculate: x => Math.max(0, 5 - x), unit: 'calls remaining',
    explain: 'With three calls spent, two remain. At four, plan a smaller action or report missing verification.',
    limitation: 'A count alone cannot cap runtime or spending. Set a deadline and cost limit too.'
  },
  {
    title: 'Validate a tool proposal', input: 'Proposed amount in ₹100 units', max: 10, start: 5,
    predict: 'Toy policy mein amount positive aur ₹500 tak hona chahiye. ₹0, ₹500 aur ₹600 try karo.',
    python: 'amount = 100 * x\nresult = int(0 < amount <= 500)',
    calculate: x => Number(x > 0 && x <= 5), unit: '· 1 passes the amount check, 0 fails',
    explain: 'Only integer slider values 1 through 5 pass. The equality boundary includes ₹500.',
    limitation: 'This local predicate performs no payment. Identity, ownership and approval are separate checks.'
  },
  {
    title: 'Handle duplicate events', input: 'Deliveries of one event ID', max: 8, start: 3,
    predict: 'Queue ek hi ticket event baar baar bhejti hai. Durable deduplication ke baad kitni extra writes bachengi?',
    python: 'writes = int(x > 0)\nresult = x - writes', calculate: x => x - Number(x > 0), unit: 'duplicate writes avoided',
    explain: 'Three deliveries with one ID should create one ticket. Two repeated writes were prevented.',
    limitation: 'This simulates the desired result. A real consumer needs an atomic ID record and business update.'
  },
  {
    title: 'Test the release gate', input: 'Failed checks out of 20', max: 5, start: 1,
    predict: 'Release ke liye kam se kam 95% checks pass chahiye. Kitni failures allowed hain?',
    python: 'result = 100 * (20 - x) / 20', calculate: x => 100 * (20 - x) / 20, unit: '% passed',
    explain: 'One failure gives exactly 95%. Two failures give 90%. Keep the threshold fixed before testing.',
    limitation: 'A critical permission failure should block rollout independently of an average score.'
  },
  {
    title: 'Track the reliability budget', input: 'Failures per 1,000 requests', max: 20, start: 6,
    predict: '99% success target hai. Agar 11 failures ho gayi toh budget ka kya hoga?',
    python: 'allowed = 10\nresult = allowed - x', calculate: x => 10 - x, unit: 'requests left in budget',
    explain: 'The window allows ten failures. A negative value measures how far the service exceeded the limit.',
    limitation: 'Define eligible requests and the time window. An overall target can conceal a customer outage.'
  },
  {
    title: 'Audit the support demo', input: 'Correct answers with valid citations', max: 9, start: 7,
    predict: '10 questions mein 9 answers correct hain. Kitne total cases correctness aur evidence dono pass karte hain?',
    python: 'result = 100 * x / 10', calculate: x => 100 * x / 10, unit: '% jointly verified',
    explain: 'Seven cited correct answers give 70% of all cases. Counting only correct answers would change the denominator.',
    limitation: 'A citation must support the claim. Check the cited passage and include missing-answer questions.'
  },
  {
    title: 'Profile the full request', input: 'Retrieval time in 50 ms units', max: 12, start: 4,
    predict: 'Search aur permission check parallel hain. Permission 150 ms leti hai. Dono ke baad generation 400 ms hai. Search fast karne ka fayda kab rukega?',
    python: 'result = max(50 * x, 150) + 400', calculate: x => Math.max(50 * x, 150) + 400, unit: 'ms elapsed',
    explain: 'At x = 4 the request takes 600 ms. At x = 3 it takes 550 ms. Faster retrieval alone cannot reduce it below 550 ms.',
    limitation: 'Assume search is already restricted to authorized data. A separate action permission check runs in parallel. Real traces also include queue and network time.'
  }
]
