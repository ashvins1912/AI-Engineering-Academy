# Agentic Coding & Claude Code Masterclass

Original supplemental course based on the concept map in [Claude Code Best Practice](https://github.com/shanraisshan/claude-code-best-practice), consulted on 2026-12-15. Check linked official references and installed client versions before use. This does not change the 106 canonical topic IDs. Related stages: 6–8, 10–12.

## Start from zero: local setup

Install Git and Python 3.11+, and Node 22/npm for the UI. Clone the Academy and enter its directory. Before merge, check out the masterclass branch.

```sh
git clone https://github.com/ashvins1912/AI-Engineering-Academy.git
cd AI-Engineering-Academy
git checkout academy/agentic-coding-masterclass
python --version
python examples/agentic-coding/harness_lab.py
python -m unittest discover -s examples/agentic-coding -v
node scripts/validate-agentic-coding.mjs
npm install
npm run dev
```

After merge use main instead of the feature branch. Open Frontier & Ops → Agentic Coding (30). The Python fixture prints a denied request with no artifacts and an approved request with a verified synthetic report. Tests cover authorization, malformed results and verifier failure. No API keys or paid service are needed. It is an in-memory teaching model, not an OS sandbox, real Claude Code, or live forecast.

## Create a disposable practice project

Outside the Academy checkout, run:

```sh
mkdir agentic-practice
cd agentic-practice
git init
```

Create pricing.py:

```python
def total(quantity, price):
    return quantity * price
```

Create test_pricing.py:

```python
import unittest
from pricing import total

class PricingTests(unittest.TestCase):
    def test_zero(self):
        self.assertEqual(total(0, 10), 0)
    def test_negative_quantity(self):
        with self.assertRaises(ValueError):
            total(-1, 10)
```

Stage and commit the baseline using your local Git identity. Run `python -m unittest discover -v`. The negative quantity case should fail. Capture RED. Add a check raising ValueError for negative quantities; rerun the same tests and expect both to pass. Inspect `git diff` and record GREEN with the minimal patch. Never do these experiments in production repositories.

For actual Claude Code integration, follow the [official setup](https://code.claude.com/docs/en/setup), authenticate in your own terminal, check `claude --version` and `claude --help`, and use least privilege. Some features require paid access or particular versions. Do not bypass permissions, install unreviewed plugins or put secrets in prompts, logs or Git.

## Architecture and DFD

```mermaid
flowchart TD
  A[Goal and acceptance criteria] --> B[Project context and rules]
  B --> C[Planner or command]
  C --> D[Agent or specialist]
  D --> E[Skill guidance]
  D --> F{Policy and approval}
  F -->|denied| G[Explicit stop]
  F -->|allowed| H[Tool or MCP server]
  H --> I[Untrusted observation]
  I --> J{Independent verifier}
  J -->|retry within budget| C
  J -->|budget exhausted| G
  J -->|passes| K[Evidence and artifact]
  K --> L[Human review and release gate]
```

This is a teaching architecture, not a claim about proprietary runtime internals. Instructions provide context; commands name workflows; agents reason or delegate; skills supply guidance; tools perform operations. Policy, hooks and actual isolation enforce boundaries when configured. External results remain untrusted. Release requires approval and exact-candidate checks.

## How to study

Read the prerequisites and purpose, prepare the fixture, predict each result before revealing it, perform actions locally, capture actual observations, deliberately exercise failure, then complete the independent assignment. Mark deviations unresolved. Score explanation 20, trace/prediction 20, implementation/evidence 30, failure/recovery 20, limitations 10. Target 80/100 with no missing safety or verification evidence. Self-scoring is not certification. Save redacted evidence outside the application; this track does not persist mastery.

## Lesson index

- [01. From vibe coding to agentic engineering](#lesson-01)
- [02. Installation, CLI and safe first session](#lesson-02)
- [03. Agentic execution and tool loop](#lesson-03)
- [04. Prompt engineering and task contracts](#lesson-04)
- [05. Context engineering and evidence selection](#lesson-05)
- [06. CLAUDE.md and instruction hierarchy](#lesson-06)
- [07. Project memory, auto memory and sessions](#lesson-07)
- [08. Scoped rules and monorepos](#lesson-08)
- [09. Slash commands and reusable entry points](#lesson-09)
- [10. Skills and progressive disclosure](#lesson-10)
- [11. Subagents and delegation](#lesson-11)
- [12. Command → agent → skill orchestration](#lesson-12)
- [13. Hooks and lifecycle events](#lesson-13)
- [14. MCP servers and tool discovery](#lesson-14)
- [15. Plugins, marketplaces and reusable packages](#lesson-15)
- [16. Settings, permissions and model selection](#lesson-16)
- [17. Sandboxing and security boundaries](#lesson-17)
- [18. Context windows, compaction and optimization](#lesson-18)
- [19. Sessions, checkpoints and recovery](#lesson-19)
- [20. Agent teams and parallel collaboration](#lesson-20)
- [21. Git worktrees and isolated changes](#lesson-21)
- [22. Specification-driven development](#lesson-22)
- [23. Development workflow methodologies](#lesson-23)
- [24. Cross-model Claude Code and Codex review](#lesson-24)
- [25. Bounded autonomous loops and Ralph-style iteration](#lesson-25)
- [26. Dynamic workflows, scheduled tasks and client surfaces](#lesson-26)
- [27. Agent SDK, headless execution and structured outputs](#lesson-27)
- [28. Automated QA, review and evidence-based evaluation](#lesson-28)
- [29. GitHub Actions, CI/CD and release gates](#lesson-29)
- [30. Enterprise agentic SDLC engineering](#lesson-30)

## Lesson 01

### From vibe coding to agentic engineering

**Why and mechanism:** Unbounded prompts produce changes without a contract. An engineering loop makes the intended behavior, evidence and stopping condition explicit.

**Setup:** Use a disposable Git repository containing a small function and a failing test.

**Example (command, configuration or design fixture; read setup first):**

```text
git status --short
python -m unittest discover -v
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Request a one-line bug fix | The agent states the desired behavior and files it intends to inspect; not yet a patch. |
| 2 | Ask for a failing reproduction before edits | A failing test is recorded as RED with the original error. |
| 3 | Apply the minimal patch, run tests and inspect git diff | GREEN and a scoped diff are evidence, not the agent's confidence. |

**Failure and recovery:** A passing unrelated test does not prove the original defect fixed. Re-run the exact reproduction.

**Independent assignment:** Change the fixture to a second edge case and explain why the original fix generalizes.

**Mastery evidence:** Submit RED/GREEN logs, diff and a human-readable acceptance rule.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/best-practices

## Lesson 02

### Installation, CLI and safe first session

**Why and mechanism:** The coding CLI combines a model with filesystem and tool access; installation and account authentication are separate from permission to mutate a project.

**Setup:** Install only from the official setup instructions, authenticate in your own terminal, and use a disposable repo. A subscription or API usage may cost money; the offline reference lab needs neither.

**Example (command, configuration or design fixture; read setup first):**

```text
claude --version
claude --help
claude
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Check the installed version and help | Available flags and local version are shown. |
| 2 | Start inside the disposable repo and ask for a read-only summary | The agent inspects files, subject to permissions. |
| 3 | Exit and inspect git status | No file changes are expected from the read-only task. |

**Failure and recovery:** A command not found means CLI setup/PATH may be incomplete; inspect official platform instructions rather than running unknown installers.

**Independent assignment:** Compare help with documented options; record your installed version and unsupported features.

**Mastery evidence:** Record version, sanitized session output and unchanged Git status.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/setup

## Lesson 03

### Agentic execution and tool loop

**Why and mechanism:** A model proposes an action; the harness validates, authorizes and executes it, then returns an observation. A tool result is data, not an instruction.

**Setup:** Use the local offline harness fixture linked below.

**Example (command, configuration or design fixture; read setup first):**

```text
python examples/agentic-coding/harness_lab.py
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Trace the goal and proposed read action | The policy allows the read. |
| 2 | Trace the proposed write before approval | The policy denies the mutation and the state is unchanged. |
| 3 | Review the approved write and verification | The trace ends with verified output only after checks pass. |

**Failure and recovery:** If an observation tries to expand authority, treat it as untrusted and re-evaluate policy.

**Independent assignment:** Draw the state transitions and add a denied network action to the test fixture.

**Mastery evidence:** Submit the trace, policy explanation and a negative test.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/how-claude-code-works

## Lesson 04

### Prompt engineering and task contracts

**Why and mechanism:** A prompt communicates intent; a measurable contract tells the engineer how to verify the work. Constraints, examples and non-goals reduce ambiguity.

**Setup:** Use a synthetic Python function that accepts quantity and unit price.

**Example (command, configuration or design fixture; read setup first):**

```text
Task: reject negative quantity.
Scope: pricing.py and its tests only.
Acceptance: quantity=-1 raises ValueError; zero returns 0.
First reproduce; do not commit.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Write a weak prompt and identify its missing constraints | Ambiguous behavior and scope become visible. |
| 2 | Replace it with the structured task contract | The agent can produce a bounded plan and test cases. |
| 3 | Compare both proposals against acceptance | Only a proposal covering both negative and zero cases meets the contract. |

**Failure and recovery:** If the agent changes rounding or tax logic, reject the out-of-scope diff.

**Independent assignment:** Write a contract for duplicate order IDs and include a non-goal.

**Mastery evidence:** Submit both prompts and a scored comparison.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/best-practices

## Lesson 05

### Context engineering and evidence selection

**Why and mechanism:** Context is the information available at a decision point, not everything in the repository. Relevant evidence competes with token budget and distraction.

**Setup:** Create three text files: API contract, obsolete design and current test result.

**Example (command, configuration or design fixture; read setup first):**

```text
Read the current contract and failing test first. Summarize exact file references, assumptions, and remaining unknowns before planning.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Inventory sources and label their authority | Current contract is distinguished from obsolete notes. |
| 2 | Select only the relevant lines and summarize | A compact evidence packet contains the failing behavior and constraints. |
| 3 | Ask the model to plan from the packet and compare with source | Missing facts are explicitly called out instead of invented. |

**Failure and recovery:** Stale documentation can override correct intent if treated as authoritative. Include version and source.

**Independent assignment:** Add a contradictory note and demonstrate why it does not override the current contract.

**Mastery evidence:** Submit evidence map, selection rationale and unresolved facts.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/best-practices

## Lesson 06

### CLAUDE.md and instruction hierarchy

**Why and mechanism:** Project memory supplies durable conventions, commands and constraints; it is not a security enforcement layer. More specific instructions still cannot grant unauthorized tool permissions.

**Setup:** In the disposable repo create a project CLAUDE.md.

**Example (command, configuration or design fixture; read setup first):**

```text
# Engineering rules
- Run python -m unittest discover -v before reporting success.
- Limit edits to the task scope.
- Never put credentials into source files.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Write three precise project rules | The file records stable engineering conventions. |
| 2 | Start a fresh session and ask for the rules plus source paths | The agent should identify the project guidance; verify the actual loaded context. |
| 3 | Give a bounded change request and inspect evidence | Test command and diff can be checked independently. |

**Failure and recovery:** Vague or contradictory guidance produces inconsistent behavior; remove stale rules and enforce critical constraints outside prompts.

**Independent assignment:** Create a nested project rule and explain its scope using the installed client's docs.

**Mastery evidence:** Submit the instruction file, observed behavior and enforcement boundary.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/memory

## Lesson 07

### Project memory, auto memory and sessions

**Why and mechanism:** Durable project guidance, automatically accumulated notes and the current conversation are different stores. Memories may be stale or contain sensitive information.

**Setup:** Use a disposable repo; inspect memory controls in your installed client. Do not enter secrets.

**Example (command, configuration or design fixture; read setup first):**

```text
/memory
/context
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Identify project instructions versus session facts | Each fact has an owner and scope. |
| 2 | Record a harmless convention and begin a new session | Check whether it is loaded; behavior may vary by configuration. |
| 3 | Remove or correct a deliberately outdated convention | A new session should use the current evidence, not the obsolete rule. |

**Failure and recovery:** Memory is not guaranteed truth or secret storage; validate against source and avoid credentials.

**Independent assignment:** Create a provenance table for five pieces of information.

**Mastery evidence:** Submit the table, sanitized memory inspection and a correction test.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/memory

## Lesson 08

### Scoped rules and monorepos

**Why and mechanism:** Path-specific rules avoid flooding unrelated tasks with conventions. They must not be mistaken for path authorization.

**Setup:** Create synthetic backend and frontend folders.

**Example (command, configuration or design fixture; read setup first):**

```text
# .claude/rules/backend.md
---
paths:
  - "backend/**"
---
Backend changes require contract tests.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Add the scoped rule using the documented front matter | The rule identifies backend files. |
| 2 | Compare a backend request with a frontend request | Inspect whether relevant instructions are loaded for each. |
| 3 | Try a task outside the assigned scope without edits | The plan should flag scope; separate policy is required to prevent writes. |

**Failure and recovery:** An incorrect glob silently omits a rule. Verify path matching and root location.

**Independent assignment:** Add a frontend rule and test both matching and nonmatching paths.

**Mastery evidence:** Submit the rules, two traces and a scope explanation.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/memory

## Lesson 09

### Slash commands and reusable entry points

**Why and mechanism:** A reusable entry point turns a repeated operation into a named workflow. Commands and user-invocable skills may overlap depending on the client version.

**Setup:** Create a read-only review entry in a disposable project after checking the installed skill/command conventions.

**Example (command, configuration or design fixture; read setup first):**

```text
# .claude/commands/review-change.md
Inspect git diff, list risks by file, and propose tests.
Do not modify files.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Create the Markdown command | The client can discover it when supported. |
| 2 | Invoke /review-change on a synthetic diff | The response should enumerate risks and tests. |
| 3 | Inspect git status before and after | No changes are expected from this read-only command. |

**Failure and recovery:** If command discovery fails, check filename, scope and supported skill migration path.

**Independent assignment:** Create a release-check entry point with explicit stop conditions.

**Mastery evidence:** Submit invocation, output and unchanged diff.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/skills

## Lesson 10

### Skills and progressive disclosure

**Why and mechanism:** A skill packages task-specific guidance and optional resources. Descriptions help discovery; loading only relevant material saves context. Skills are not permission boundaries.

**Setup:** Create .claude/skills/test-review/SKILL.md in a disposable repo.

**Example (command, configuration or design fixture; read setup first):**

```text
---
name: test-review
description: Review test coverage for a proposed change.
---
Identify the changed behavior, edge cases and missing regression tests. Do not edit files.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Write a narrow skill description and instructions | The client has a discoverable capability. |
| 2 | Invoke the skill using the supported syntax | The model receives detailed instructions for the selected task. |
| 3 | Compare with an unrelated request | Check that unrelated context is not unnecessarily loaded. |

**Failure and recovery:** An overly broad description triggers irrelevant guidance; narrow its use case and test discovery.

**Independent assignment:** Add a reference file with example tests and document when to read it.

**Mastery evidence:** Submit skill, invocation evidence and relevant/irrelevant tests.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/skills

## Lesson 11

### Subagents and delegation

**Why and mechanism:** A subagent can work in a separate context with a limited tool set and return a concise result. Delegation helps isolate research but adds coordination and context-transfer costs.

**Setup:** Create a read-only reviewer agent in a synthetic project.

**Example (command, configuration or design fixture; read setup first):**

```text
# .claude/agents/reviewer.md
---
name: reviewer
description: Review a proposed patch without editing.
tools: Read, Glob, Grep
---
Return file references, risks and missing tests.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Define the role, inputs and allowed tools | The agent is scoped to inspection. |
| 2 | Ask the parent to delegate review of a named file | The subagent returns evidence and unresolved questions. |
| 3 | Parent compares findings against source | Only validated findings are accepted. |

**Failure and recovery:** A role description is not isolation; inspect effective tools and permissions.

**Independent assignment:** Create a second read-only architecture agent and compare handoff formats.

**Mastery evidence:** Submit agent definition, handoff and verified review findings.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/sub-agents

## Lesson 12

### Command → agent → skill orchestration

**Why and mechanism:** Separate orchestration, domain reasoning and reusable transformation. The upstream weather example is an illustration; this lab uses synthetic weather to avoid network dependencies.

**Setup:** Read the upstream orchestration guide, then use the offline lab and design a weather workflow.

**Example (command, configuration or design fixture; read setup first):**

```text
Input: Bengaluru (synthetic)
Fetcher: {"temperature": 26, "unit": "C"}
Renderer: "Bengaluru: 26 C"
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Orchestrator validates the city and requests a forecast | A typed request is passed to a specialist. |
| 2 | Specialist invokes the fetch capability and validates output | 26 and C are returned; invalid unit is rejected. |
| 3 | Renderer produces a text artifact | Expected result: Bengaluru: 26 C; no live forecast is claimed. |

**Failure and recovery:** Fetcher failure must stop rendering or explicitly mark unavailable; never invent a value.

**Independent assignment:** Add a fixture with missing temperature and a test that no report is produced.

**Mastery evidence:** Submit component DFD, fixture and positive/negative traces.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://github.com/shanraisshan/claude-code-best-practice/tree/main/orchestration-workflow

## Lesson 13

### Hooks and lifecycle events

**Why and mechanism:** Hooks react to harness events. A pre-tool hook may block an action when supported; post-tool hooks can observe results. Validate event payload and exit semantics against the installed version.

**Setup:** Design a local hook for the offline policy harness before registering any external script.

**Example (command, configuration or design fixture; read setup first):**

```text
Pre-tool: parse proposed action -> deny unapproved write -> record decision.
Post-tool: record exit status without secrets.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Identify which event occurs before mutation | The policy decision precedes execution. |
| 2 | Feed read and unapproved write events to a test handler | Read allowed; write denied; no side effect. |
| 3 | Feed malformed input and inspect behavior | Fail closed for protected actions and report a sanitized reason. |

**Failure and recovery:** Do not assume every hook exit code blocks execution; verify current documentation and test in a disposable repo.

**Independent assignment:** Add malformed JSON and timeout cases; distinguish pre/post responsibilities.

**Mastery evidence:** Submit event contract, policy tests and sanitized log.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/hooks

## Lesson 14

### MCP servers and tool discovery

**Why and mechanism:** MCP connects a host/client to servers that expose tools, resources or prompts. Discovery is not authorization; validate tool arguments and returned data.

**Setup:** Inspect an existing local MCP configuration without enabling unknown servers. Use a synthetic tool contract for offline practice.

**Example (command, configuration or design fixture; read setup first):**

```text
Tool: lookup_order
Input: {"order_id":"TEST-1"}
Output: {"status":"pending"}
Allowed operation: read only
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Define the tool schema and trust boundary | The caller knows allowed input and output. |
| 2 | Simulate discovery and invocation with a valid ID | A typed result is returned. |
| 3 | Reject malformed arguments and an unexpected tool name | No call crosses the policy boundary. |

**Failure and recovery:** A malicious tool description or result must not grant more privileges; reject untrusted endpoints.

**Independent assignment:** Design a write tool requiring a separate approval and explain transport/authentication choices.

**Mastery evidence:** Submit schema, call trace and denied-case evidence.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://modelcontextprotocol.io/

## Lesson 15

### Plugins, marketplaces and reusable packages

**Why and mechanism:** Plugins can distribute capabilities and configurations; installation is a supply-chain trust decision, not a harmless prompt.

**Setup:** Inspect a candidate plugin's source and manifest without installing it.

**Example (command, configuration or design fixture; read setup first):**

```text
Review: publisher, commit/tag, bundled scripts, hooks, MCP servers, tool scopes, license, update policy.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Inventory components and potential side effects | A manifest and dependency list is produced. |
| 2 | Compare permissions to the intended task | Excess capability is identified before installation. |
| 3 | Approve only a reviewed version in a disposable environment | No unreviewed plugin is executed. |

**Failure and recovery:** A marketplace listing alone is not proof of safety; pin versions and review changes.

**Independent assignment:** Design a minimal internal plugin package containing a read-only review skill.

**Mastery evidence:** Submit threat checklist and package manifest.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/plugins

## Lesson 16

### Settings, permissions and model selection

**Why and mechanism:** Settings control client behavior while permission rules constrain actions. Use least privilege, distinguish allow/ask/deny and confirm effective policy rather than assuming defaults.

**Setup:** Review the installed client's settings and use the local policy lab.

**Example (command, configuration or design fixture; read setup first):**

```text
python examples/agentic-coding/harness_lab.py
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | List required read/write capabilities for a task | A minimal permission matrix is produced. |
| 2 | Run allowed read, denied write and approved write fixture | The action trace demonstrates default deny for mutations. |
| 3 | Inspect model settings, output style, keybindings and status indicators | Record supported options and their effects without treating UI preferences as security controls. |

**Failure and recovery:** Do not enable broad bypass permissions to fix a blocked action; narrow the rule or approve the exact action.

**Independent assignment:** Design per-role policies for researcher, implementer and release reviewer.

**Mastery evidence:** Submit policy matrix and denied write test.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/settings

## Lesson 17

### Sandboxing and security boundaries

**Why and mechanism:** A sandbox limits filesystem, network and process effects. Permissions decide whether to attempt an action; isolation limits what happens if policy or model fails.

**Setup:** Use only a disposable repo with no credentials. The offline policy lab does not create an OS sandbox.

**Example (command, configuration or design fixture; read setup first):**

```text
git status --short
python examples/agentic-coding/harness_lab.py
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Map trusted inputs and untrusted repository content | Secrets and production resources are excluded. |
| 2 | Model denied network and filesystem actions | The teaching harness rejects unknown actions. |
| 3 | Describe actual isolation requirements for a real runner | Filesystem mount, network deny, quotas and non-root identity must be verified separately. |

**Failure and recovery:** Prompt instructions or a simulated policy are not an operating-system sandbox.

**Independent assignment:** Design a runner acceptance test proving a prohibited path cannot be read.

**Mastery evidence:** Submit threat model, denied traces and explicit isolation limitations.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/sandboxing

## Lesson 18

### Context windows, compaction and optimization

**Why and mechanism:** Long sessions accumulate tool output and decisions. Compaction summarizes context and can lose details, so preserve exact acceptance criteria and evidence outside summaries.

**Setup:** Use a synthetic task with several test results and an explicit decision log.

**Example (command, configuration or design fixture; read setup first):**

```text
/context
/compact
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Inspect context usage and identify large low-value outputs | The largest contributors are visible where supported. |
| 2 | Write a concise handoff with constraints, decisions and open tests | Critical evidence is retained outside the model summary. |
| 3 | Compact and ask for the remaining work | Compare recovered facts against the handoff. |

**Failure and recovery:** If compaction loses a constraint, reload the authoritative artifact instead of trusting reconstructed memory.

**Independent assignment:** Compare task success with and without the handoff; do not claim general benchmark accuracy.

**Mastery evidence:** Submit before/after observations and a missing-context recovery.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/interactive-mode

## Lesson 19

### Sessions, checkpoints and recovery

**Why and mechanism:** A session preserves conversation state while checkpoints may restore tracked edits. Neither substitutes for Git, database backups or external side-effect compensation.

**Setup:** Use a disposable repo and record git status before edits.

**Example (command, configuration or design fixture; read setup first):**

```text
claude --help
git diff
git status --short
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Create a small tracked edit during a session | A diff exists and can be inspected. |
| 2 | Use the documented session resume or checkpoint controls | Verify what the client actually restores. |
| 3 | Compare Git and external state after recovery | Only verified restored state may be claimed. |

**Failure and recovery:** A checkpoint does not undo an external API call; require explicit compensation.

**Independent assignment:** Design a restart handoff with commit, task status and pending verification.

**Mastery evidence:** Submit before/after diffs and a recovery boundary note.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/checkpointing

## Lesson 20

### Agent teams and parallel collaboration

**Why and mechanism:** Parallel agents coordinate through ownership, handoffs and shared state; independent tasks can run concurrently but overlapping edits create conflicts.

**Setup:** Use two synthetic tasks: backend validation and independent documentation. Check feature availability before enabling agent teams.

**Example (command, configuration or design fixture; read setup first):**

```text
Task A owns backend/; Task B owns docs/; coordinator owns acceptance and integration.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Split tasks by dependency and file ownership | No overlapping write scope is assigned. |
| 2 | Collect independent results and exact test evidence | Each agent reports its own status and unresolved items. |
| 3 | Integrate only after reviewing both diffs | Combined tests validate cross-boundary behavior. |

**Failure and recovery:** If two agents edit the same file, stop and reconcile ownership rather than auto-overwriting.

**Independent assignment:** Compare subagent delegation with persistent team collaboration.

**Mastery evidence:** Submit task graph, ownership map and integration evidence.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/agent-teams

## Lesson 21

### Git worktrees and isolated changes

**Why and mechanism:** A worktree provides a separate checkout on a branch. It helps avoid file collisions but is not a security sandbox or complete dependency isolation.

**Setup:** Start from a clean disposable repository with at least one commit.

**Example (command, configuration or design fixture; read setup first):**

```text
git worktree add -b lab/review ../academy-review
git worktree list
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Create the worktree from the current commit | A second checkout and branch are listed. |
| 2 | Make a small change only in the new worktree | Original checkout remains unchanged. |
| 3 | Review the new branch and run tests before integrating | A bounded diff and test evidence are available. |

**Failure and recovery:** A branch already checked out elsewhere can cause an error; inspect worktree list and use a new branch.

**Independent assignment:** Practice two independent branches and explain conflict resolution without force pushes.

**Mastery evidence:** Submit both checkout statuses and reviewed diff.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://git-scm.com/docs/git-worktree

## Lesson 22

### Specification-driven development

**Why and mechanism:** A specification describes expected behavior and acceptance before implementation. Architecture plans should connect each requirement to tests.

**Setup:** Use a synthetic order API requirement: duplicate request must not create duplicate orders.

**Example (command, configuration or design fixture; read setup first):**

```text
Requirement R1: same idempotency key + same payload returns same order.
R2: same key + different payload returns conflict.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Write scenarios and non-goals before coding | Two observable acceptance cases exist. |
| 2 | Create a minimal implementation plan and map tests to R1/R2 | Each requirement has an independent test. |
| 3 | Review implementation against contract | Successful tests demonstrate both expected paths. |

**Failure and recovery:** If a spec omits concurrent requests, document the gap and add a race test before production use.

**Independent assignment:** Add expiration semantics and migration compatibility requirements.

**Mastery evidence:** Submit spec, traceability matrix and RED/GREEN tests.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://github.com/github/spec-kit

## Lesson 23

### Development workflow methodologies

**Why and mechanism:** Research, planning, implementation, review and delivery recur across methodologies. Choose a workflow based on task uncertainty, risk and team constraints rather than star counts.

**Setup:** Read the upstream development-workflows index; compare Superpowers, Spec Kit, OpenSpec, BMAD, GSD, HumanLayer, Compound Engineering, Matt Pocock Skills, gstack, agent-skills, Everything Claude Code and oh-my-claudecode.

**Example (command, configuration or design fixture; read setup first):**

```text
Compare: requirements artifact | plan review | implementation scope | verification | release gate.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Select one small bug and one ambiguous feature | Two different risk profiles are defined. |
| 2 | Map each methodology's documented artifacts to the common stages | A comparison matrix shows where they differ. |
| 3 | Choose a workflow for each task and justify trade-offs | The decision is based on evidence, not tool popularity. |

**Failure and recovery:** Do not install workflow frameworks blindly; inspect code and match versioned docs.

**Independent assignment:** Run one spec-first and one test-first exercise; compare review burden and defects.

**Mastery evidence:** Submit comparison, chosen workflows and evidence of results.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://github.com/shanraisshan/claude-code-best-practice/tree/main/development-workflows

## Lesson 24

### Cross-model Claude Code and Codex review

**Why and mechanism:** Independent models can reduce correlated oversight but agreement is not proof. A shared contract and actual tests determine acceptance.

**Setup:** Use a local patch and two separate sessions if tools/accounts are available; otherwise role-play reviewer from the fixture.

**Example (command, configuration or design fixture; read setup first):**

```text
Planner: requirements + plan.
Reviewer: challenge assumptions with file/test evidence.
Implementer: scoped patch.
Verifier: run exact regression and inspect diff.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Produce a plan without modifying files | A reviewable artifact exists. |
| 2 | Ask an independent reviewer for counterexamples | Findings cite source and can be reproduced. |
| 3 | Apply accepted changes and verify independently | Only evidence-backed findings affect release. |

**Failure and recovery:** Both models may share a wrong assumption; use independent fixtures and explicit unresolved issues.

**Independent assignment:** Compare plugin, MCP bridge and manual terminal workflows for privacy, authority and data transfer.

**Mastery evidence:** Submit reviewed plan, findings, final test output and remaining risks.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://github.com/shanraisshan/claude-code-best-practice

## Lesson 25

### Bounded autonomous loops and Ralph-style iteration

**Why and mechanism:** An iterative agent retries against a verifier, not merely until it says it is finished. Budgets and stop reasons prevent runaway loops.

**Setup:** Use a deterministic failing test and design a maximum three-attempt loop.

**Example (command, configuration or design fixture; read setup first):**

```text
max_attempts = 3
Stop on verified GREEN, repeated failure, denied action, or budget exhaustion.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Record initial failing test | The loop starts with known RED. |
| 2 | Simulate attempts and verify after each | The next action depends on actual test output. |
| 3 | Force repeated failure | The loop stops with unresolved status, not fabricated success. |

**Failure and recovery:** A vague completion phrase can be gamed; use an external verifier and explicit budget.

**Independent assignment:** Add a repeated-diff detector and a timeout condition.

**Mastery evidence:** Submit attempt trace and termination tests.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://github.com/shanraisshan/claude-code-best-practice

## Lesson 26

### Dynamic workflows, scheduled tasks and client surfaces

**Why and mechanism:** Workflow scheduling separates trigger, task state, execution and delivery. Features such as routines, tasks, goals, channels, background agents, cross-session messaging, web/desktop/Slack and remote control vary by version and entitlement.

**Setup:** Design a mock recurring CI check; do not enable any real schedule or remote access for the offline lab.

**Example (command, configuration or design fixture; read setup first):**

```text
Trigger: daily mock event
Job: inspect synthetic CI status
Notify: only on red-to-green transition
Key: repo + commit + status
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Define schedule, identity and idempotency key | Duplicate deliveries can be identified. |
| 2 | Feed repeated red then green events | One green transition is reported. |
| 3 | Feed a stale commit event | It is ignored or explicitly classified as stale. |

**Failure and recovery:** Scheduled jobs must re-check authority and freshness; never execute unreviewed commands from messages.

**Independent assignment:** Create a feature availability matrix for workflow files, channels, tasks, goals, routines, background and remote clients using official docs.

**Mastery evidence:** Submit trigger/state diagram, duplicate-event tests and feature version notes.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/overview

## Lesson 27

### Agent SDK, headless execution and structured outputs

**Why and mechanism:** A programmatic agent wraps model calls and tools in a controlled application loop. Structured output must be validated independently of model text.

**Setup:** Use the offline Python harness first; optional SDK calls require reviewed versions, credentials and budget.

**Example (command, configuration or design fixture; read setup first):**

```text
python examples/agentic-coding/harness_lab.py
python -m unittest discover -s examples/agentic-coding -v
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Trace input, policy decision, tool action and observation | Each event is inspectable. |
| 2 | Validate structured result fields and stop condition | A denied or malformed action cannot be marked successful. |
| 3 | Compare with the official SDK quickstart in an isolated project | Identify which runtime operations the SDK abstracts; do not claim a provider run unless performed. |

**Failure and recovery:** Timeouts or malformed tool output must surface as errors, not successful results.

**Independent assignment:** Design a typed result with status, evidence, unresolved list and cost limit.

**Mastery evidence:** Submit local tests, output contract and SDK mapping.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/agent-sdk/overview

## Lesson 28

### Automated QA, review and evidence-based evaluation

**Why and mechanism:** A review finding needs a reproducible defect or explicit uncertainty. RED/GREEN regression, negative tests and independent review reduce false positives.

**Setup:** Use the synthetic harness fixture and introduce one incorrect expected result.

**Example (command, configuration or design fixture; read setup first):**

```text
python -m unittest discover -s examples/agentic-coding -v
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Run the original failing reproduction | A failure tied to the intended rule is observed. |
| 2 | Fix the defect without weakening tests | The same test passes and independent negative cases still pass. |
| 3 | Inspect the diff and evaluate review findings | Each finding has evidence or is labeled unresolved. |

**Failure and recovery:** A test that mocks the behavior under examination can falsely pass; inspect assertion and fixture.

**Independent assignment:** Compare local code review, adversarial review, managed review, advisor and automated PR stewardship as availability-dependent options.

**Mastery evidence:** Submit reproduction, regression logs and reviewed finding dispositions.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://code.claude.com/docs/en/best-practices

## Lesson 29

### GitHub Actions, CI/CD and release gates

**Why and mechanism:** CI verifies a commit against repeatable checks. A release gate must bind evidence to the exact candidate SHA and must not treat queued or skipped checks as green.

**Setup:** Use a disposable branch; inspect existing CI YAML rather than altering production workflows.

**Example (command, configuration or design fixture; read setup first):**

```text
git rev-parse HEAD
git diff --check
python -m unittest discover -s examples/agentic-coding -v
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Identify candidate commit and required checks | Evidence is tied to an exact SHA. |
| 2 | Run local tests and inspect remote checks for that SHA | Only completed successful required checks count. |
| 3 | Document rollback and approval before merge | No merge is implied by a passing local test. |

**Failure and recovery:** A stale green run on an older SHA is invalid; re-run or wait for the actual candidate.

**Independent assignment:** Design a GitHub Actions or GitLab CI release policy with scoped tokens and redacted logs.

**Mastery evidence:** Submit SHA, exact required check results and rollback plan.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://docs.github.com/en/actions

## Lesson 30

### Enterprise agentic SDLC engineering

**Why and mechanism:** Integrate instructions, roles, skills, tools, policies, worktree isolation, evaluation and release evidence into an auditable software engineering workflow.

**Setup:** Use a synthetic Spring Boot order-service design or small local Python equivalent; no production data or paid infrastructure required.

**Example (command, configuration or design fixture; read setup first):**

```text
Goal -> contract -> plan -> independent review -> isolated patch -> tests -> evidence -> approval -> release decision.
```

| Step | What to do | What should happen |
|---|---|---|
| 1 | Design components, DFD and trust boundaries | Inputs, outputs, identities and mutation boundaries are explicit. |
| 2 | Implement a bounded workflow with failure injection | Denied writes, malformed results and failing tests produce explicit stop states. |
| 3 | Produce an evidence bundle and independently review release decision | A reviewer can trace requirement to commit, test, risk and approval. |

**Failure and recovery:** Do not equate a successful simulation with production certification; record unresolved integration and runtime checks.

**Independent assignment:** Extend with a mocked Kafka event contract and an MCP read-only tool; add failure and rollback tests.

**Mastery evidence:** Submit architecture, threat model, code, tests, trace, release gate and a live demonstration.

**Interview check:** Explain the mechanism, trace the example and identify the failure boundary before proposing a fix.

**Reference:** https://github.com/shanraisshan/claude-code-best-practice


## Six project milestones

1. Developer assistant (01–10): scoped instructions, commands, skills and verified synthetic bug fix.
2. Microservices assistant (11–17): Spring Boot order-service review design, read-only MCP contract and authorization tests.
3. QA agent (18–22): isolated regression, checkpoint recovery and requirement-to-test matrix.
4. Multi-agent team (23–24): independent planner/reviewer/implementer/verifier, methodology comparison and handoffs.
5. Remediation workflow (25–29): bounded retries, event deduplication, typed results and exact-SHA CI evidence.
6. Enterprise SDLC capstone (30): architecture, code, negative tests, trace, release decision and limitations. Optional Kafka integration uses synthetic fixtures only.

## Coverage and limitations

Major upstream feature and methodology families are covered. Experimental modes, bundled skills, devcontainers, computer use, remote control, UI and voice, agent view, integrations and scheduled tasks are version-dependent exploration topics, not confirmed integrations. Collections are discovery resources, not approved dependencies. No exhaustive upstream file audit, actual Claude Code integration run, separate runnable solution for every lesson or learner pilot is claimed. The validator checks structure and navigation mount; CI also exercises the offline reference lab. Further expansion requires individually tested implementations, topic-specific visual fixtures and objective assessment evidence.

## Animated visualization and virtual playground

Every lesson has a three-node animated walkthrough using its own component names, actions and expected observations. Use Play/Pause, Previous/Next, Reset, selectable steps and slow/normal/fast playback. The static trace provides an accessible alternative. Animation is an explanatory view of the lesson, not observed client execution.

The virtual playground offers six reusable deterministic scenario engines. The lesson automatically selects its associated scenario; change scenarios freely. Predict Pass or Blocked, adjust approval, inject a fault, set the scenario's capacity/budget, and run. Inspect the ordered decision trace and JSON state, reveal the final outcome, compare your prediction and retry with one changed input. No network, file mutation, external agent invocation or model credentials are involved.

| Scenario | Normal path | Failure path | Recovery experiment |
|---|---|---|---|
| Command/agent/skill | Approved write, 26 C fixture, exact verification | Missing approval or invalid unit | Restore approval and valid unit |
| Context | Contract + evidence fit 200 teaching tokens | Missing contract or insufficient capacity | Preserve contract and set capacity to at least 200 |
| Team | Two distinct paths and at least two slots | Collision, insufficient slots, no approval | Resolve ownership, increase slots, approve integration |
| Retry | RED then GREEN at attempt 2 | Persistent failure, budget 1, denied patch | Remove fault, allow at least 2 attempts, approve patch |
| Release | Matching candidate evidence and approval | Stale SHA or missing approval | Use matching evidence and approve proposed release |
| Events | One authorized fresh green notification | Stale SHA or no authorization | Restore fresh events and authorization; duplicate stays suppressed |

Run `npx --no-install tsx scripts/test-agentic-coding-simulator.ts` after dependency installation. It checks 120 combinations across six scenarios, deterministic output, terminal states, bounded retries, output isolation, event deduplication and all 30 lesson mappings. These checks validate the teaching model, not production behavior or browser accessibility compliance. Browser UI testing and individual executable integrations remain separate gates.
