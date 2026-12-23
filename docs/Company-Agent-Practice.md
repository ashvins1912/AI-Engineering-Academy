# Build a company coding agent

Use **Practice · Build a company coding agent** from Home, the Agentic Coding masterclass or the AI software engineer playground. The study route is `?study=agentic%3A30&play=company`.

Read [Ishaan Lal’s LangChain article](https://www.langchain.com/blog/how-to-build-a-company-coding-agent) for the managed implementation. The Academy exercises use an original cart project. The implementation panels identify shell commands, pseudocode and sample outputs separately. Check [the managed runtime overview](https://docs.langchain.com/langsmith/python/managed-agents-overview) and [CLI reference](https://docs.langchain.com/langsmith/python/managed-agents-cli) before adapting these ideas to a connected project.

## Practice workflow

Choose a decision and assemble the three actions in dependency order. Use the first mismatched position to work backward. Explain the acceptance test without looking at the implementation panel. Each step links to a related Academy puzzle. Completing 13 stages and three trace predictions records one passing practice attempt on the enterprise coding topic. Replays are ungraded. Progress is local to this browser. Export worked solutions for a Markdown workbook with acceptance checks.

| Step | Project boundary | What to prove |
|---|---|---|
| 0 | Project metadata and runtime configuration | A clean checkout starts only when required settings exist. |
| 1 | agent.py | The runtime stops repeated calls at a finite limit. |
| 2 | instructions.md | A vague cart issue produces a clarifying question before edits. |
| 3 | skills/cart-change/SKILL.md | The feature procedure loads only for matching work. |
| 4 | sandbox directory | Independent threads cannot share edits or long-running commands. |
| 5 | middleware and hook registration | Valid edits survive follow-ups. A mismatched repository fails closed. |
| 6 | tools/mcp.py and identity grants | A delegated request cannot inherit the scheduled service grant. |
| 7 | Human review interrupt | A changed patch invalidates an earlier approval. |
| 8 | channels/slack.py | Replies return to the authenticated conversation. |
| 9 | schedules/review_digest.py | Repeating one scheduled occurrence does not duplicate a digest. |
| 10 | memory.py | Repository conventions and personal preferences have separate owners. |
| 11 | Local rehearsal and staged release | A failed denial test blocks release. |
| 12 | Run traces | An empty successful list differs from a failed API operation. |

## Capstone

The [replay engine](../src/context/company/runtime.ts) evaluates two sets of three assertions. Delivery costs ₹40 below ₹500 and zero at or above the boundary. Gift notes must lose leading and trailing spaces while retaining internal content. A third scenario models a scheduled read and a duplicate attempt within one replay.

The lab requires approval before branch creation, push and PR creation. This stricter teaching policy illustrates why a gate on the last operation cannot undo earlier writes. Run a pending decision, reject it, approve it and then change the patch. Compare the number of writes. Switch to the scheduled job and compare empty results with a listing failure.

The trace is an in-memory teaching fixture. It does not provision a sandbox, run an LLM, authenticate Slack, contact GitHub, persist business memory or deploy LangSmith resources. Timings are illustrative. A real delivery system needs durable occurrence tracking, reconciliation after ambiguous failures and independently verified permissions.

Run `npm run validate:study-context` for content links, route rendering and the replay matrix. The mobile browser suite checks every step, wrong choices, incorrect ordering, reload, one-time credit and workbook download.
