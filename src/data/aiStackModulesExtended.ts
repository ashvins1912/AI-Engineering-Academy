import type { StackModuleData } from './aiStackModules'

const MODULE_5_PYTHON = `# LangChain Deep Dive: Prompt Template -> LCEL Pipe (|) -> Strict Pydantic JSON Output
from pydantic import BaseModel, Field                       # Strict Order Form: refuses messy paragraphs!
from langchain_core.prompts import ChatPromptTemplate         # Reusable recipe card with clean {placeholders}
from langchain_google_genai import ChatGoogleGenerativeAI     # LLM brain plugged in via LangChain

# Step A: Define the exact JSON shape your app backend expects (Structured Output)
class InvoiceRecord(BaseModel):
    vendor: str = Field(description="Merchant or supplier name")
    date: str = Field(description="Invoice date in YYYY-MM-DD format")
    total_usd: float = Field(description="Final total billed in USD")
    needs_review: bool = Field(description="True if any field is unclear or missing")

# Step B: Build a reusable prompt template (Recipe Card)
prompt = ChatPromptTemplate.from_messages([
    ("system", "Extract exact invoice fields. Never guess missing numbers; set needs_review=True if unsure."),
    ("human", "Receipt text:\\n{receipt_text}")               # Variable slot filled dynamically per request
])

# Step C: Lock the LLM into returning ONLY valid InvoiceRecord JSON (zero regex parsing!)
llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.0)
structured_llm = llm.with_structured_output(InvoiceRecord)    # Enforces schema at generation time

# Step D: Snap pieces together with LCEL pipe "|" (like LEGO blocks on a conveyor belt)
extractor_chain = prompt | structured_llm                     # Output of prompt flows straight into structured_llm

if __name__ == "__main__":
    raw_receipt = "Acme Cloud Corp — Date: 2026-12-01 — GPU Credits Total: $148.50"
    invoice: InvoiceRecord = extractor_chain.invoke({"receipt_text": raw_receipt})
    print(invoice.model_dump_json(indent=2))                  # Guaranteed clean JSON ready for SQL/Sheets!`

const MODULE_6_PYTHON = `# AI Agents & Tool Calling Under the Hood (ReAct Loop: Thought -> Action -> Observation)
import json
from langchain_core.tools import tool                         # Wraps a normal Python function into an LLM-readable menu item
from langchain_google_genai import ChatGoogleGenerativeAI     # Brain that asks to run tools (NEVER runs code itself!)

# Step A: Define real Python tools YOUR backend executes (the Agent's "Hands")
@tool
def get_weather(city: str) -> str:
    """Return current temperature and sky condition for a given city."""
    fake_api = {"bengaluru": "26°C, Partly Cloudy", "london": "11°C, Light Rain"}
    return fake_api.get(city.lower(), "City not found in weather station")

@tool
def check_inventory(item: str) -> str:
    """Look up live warehouse count for a product SKU."""
    stock = {"laptop": 4, "monitor": 19, "keyboard": 32}
    return f"{stock.get(item.lower(), 0)} units of {item} currently in stock"

# Step B: Role-based tool menu — NEVER give a standard user delete_user() ("No God Mode")
TOOL_REGISTRY = {"get_weather": get_weather, "check_inventory": check_inventory}
llm_with_tools = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.0).bind_tools(list(TOOL_REGISTRY.values()))

# Step C: Transparent ReAct Loop with a hard max_iterations cap (prevents runaway billing!)
def run_react_agent(user_question: str, max_iterations: int = 5) -> str:
    messages = [{"role": "user", "content": user_question}]
    for step in range(1, max_iterations + 1):                 # Hard safety cap so agent can NEVER loop infinitely
        ai_msg = llm_with_tools.invoke(messages)              # 1. THOUGHT & ACTION REQUEST from the LLM Brain
        messages.append(ai_msg)
        if not ai_msg.tool_calls:                             # 4. FINISH: No more tools requested -> return final answer
            return str(ai_msg.content)

        for call in ai_msg.tool_calls:                        # 2. ACTION: LLM asked US to execute a specific tool
            fn = TOOL_REGISTRY.get(call["name"])              # Look up ONLY approved tools in our safe registry
            result = fn.invoke(call["args"]) if fn else "Error: Tool not allowed for your role"
            messages.append({"role": "tool", "tool_call_id": call["id"], "content": str(result)})  # 3. OBSERVATION
    return "Stopped safely after reaching max_iterations limit."`

const MODULE_7_PYTHON = `# Gradio Streaming Chat UI + Role Selector + Human-in-the-Loop Approve Button
import time
import gradio as gr                                           # Builds a full interactive web app directly from Python

# Step A: Simulate streaming tokens (yield sends words live so users never stare at a frozen screen)
def stream_assistant_reply(user_message: str, user_role: str):
    draft_tokens = [
        f"[Role: {user_role}] ",
        "Checked allowed knowledge base -> ",
        "Found 4 laptops in warehouse BLR-1. ",
        "Draft restock alert prepared — click Approve below to send."
    ]
    partial = ""
    for chunk in draft_tokens:
        partial += chunk                                      # Build the reply word-by-word
        time.sleep(0.2)                                       # Mirrors real LLM token streaming cadence
        yield partial                                         # Sends live update straight to the Gradio browser window

# Step B: Human-in-the-Loop button handler (executes write ONLY after explicit human click)
def approve_and_send(pending_action: str, user_role: str):
    if user_role == "intern":                                 # UI + Server RBAC defense in depth
        return "Blocked: Only Managers or Admins can approve outbound restock emails."
    return f"Approved & Sent cleanly: '{pending_action}' (Logged to Langfuse trace_id=tr_8821)"

# Step C: Compose a clean multi-control Gradio Blocks Front Counter
with gr.Blocks(title="AI Engineering Front Counter") as demo:
    gr.Markdown("## Smart AI Counter — Live Streaming + Role Lock + Human Approval")
    role_picker = gr.Radio(["intern", "manager", "admin"], value="intern", label="Active User Role (RBAC)")
    prompt_box = gr.Textbox(label="Ask the AI Assistant", placeholder="Check laptop stock and draft restock alert")
    reply_box = gr.Textbox(label="Live Streaming Reply", lines=4)
    send_btn = gr.Button("Send Prompt (Stream Live)", variant="primary")
    approve_btn = gr.Button("Human-in-the-Loop: Approve Write Action")
    audit_status = gr.Textbox(label="Approval & Trace Status")

    send_btn.click(fn=stream_assistant_reply, inputs=[prompt_box, role_picker], outputs=reply_box)
    approve_btn.click(fn=approve_and_send, inputs=[reply_box, role_picker], outputs=audit_status)

if __name__ == "__main__":
    demo.launch()                                             # Opens immediately at http://127.0.0.1:7860`

const MODULE_8_PYTHON = `# LangSmith Deep Dive: 30-Second Cloud Tracing + Automated Golden Dataset Evaluation
import os
from langsmith import Client, evaluate                        # LangSmith SDK for cloud traces + automated quality gates
from langchain_google_genai import ChatGoogleGenerativeAI

# Step A: Turn on automatic cloud tracing in 30 seconds (no extra wrapper code needed!)
os.environ["LANGCHAIN_TRACING_V2"] = "true"                   # Turns on the cloud security camera globally
os.environ["LANGCHAIN_PROJECT"] = "academy-rag-staging"       # Groups all runs under one clean dashboard project
# os.environ["LANGCHAIN_API_KEY"] = "lsv2_pt_..."             # Keep secret inside .env (never commit to Git!)

llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.0)

# Step B: The application function under test (automatically traced end-to-end)
def predict_policy_answer(inputs: dict) -> dict:
    reply = llm.invoke(f"Answer concisely using company policy: {inputs['question']}")
    return {"answer": reply.content}

# Step C: Custom Evaluator (Automated Taste-Test Inspector before production deploy)
def check_no_hallucinated_salary(run, example) -> dict:
    output = str(run.outputs.get("answer", "")).lower()
    leaked = "$180,000" in output or "executive payroll" in output
    return {"key": "zero_salary_leak", "score": 0.0 if leaked else 1.0}

# Step D: Run CI Eval Suite against your Golden Dataset in LangSmith
def run_ci_eval_gate():
    client = Client()
    results = evaluate(
        predict_policy_answer,
        data="golden-policy-qa-v1",                           # 20 verified test questions + expected answers
        evaluators=[check_no_hallucinated_salary],            # Fails CI build if any regression or leak appears!
        experiment_prefix="prompt-v4-candidate"
    )
    print("LangSmith Experiment Complete -> Inspect side-by-side diffs in dashboard:", results)`

const MODULE_9_PYTHON = `# Langfuse Deep Dive: Self-Hosted Private Tracing, Locked Prompt Versioning & Cost Audits
from langfuse import Langfuse                                 # Open-source SDK talking to YOUR private Docker server
from langfuse.decorators import observe, langfuse_context     # Clean @observe() decorator films any Python function
from langchain_google_genai import ChatGoogleGenerativeAI

# Step A: Point Langfuse at your own self-hosted server (zero third-party data egress!)
langfuse = Langfuse(
    host="http://localhost:3000"                              # Self-hosted via Docker Compose inside your private VPC
    # public_key & secret_key loaded safely from LANGFUSE_PUBLIC_KEY / LANGFUSE_SECRET_KEY env vars
)

# Step B: Fetch a LOCKED, versioned production prompt (teammates cannot break it with ad-hoc edits!)
prod_prompt = langfuse.get_prompt("support-rag-answer", label="production")
llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.0)

# Step C: Wrap your business logic with @observe() to record latency, tokens, cost & user metadata
@observe(name="customer_support_answer")
def handle_support_question(user_id: str, role: str, question: str, retrieved_docs: list[str]) -> str:
    langfuse_context.update_current_trace(
        user_id=user_id,                                      # Lets you inspect a specific user's chat if they report a bug
        tags=[f"role:{role}", "self-hosted-private"],
        metadata={"docs_count": len(retrieved_docs), "prompt_version": prod_prompt.version}
    )
    compiled = prod_prompt.compile(context="\\n".join(retrieved_docs), question=question)
    reply = llm.invoke(compiled)                              # Generation span + exact USD token cost recorded locally
    return str(reply.content)

# Step D: Flush telemetry cleanly before short-lived scripts exit
langfuse.flush()`

const MODULE_10_PYTHON = `# Core LLM Foundations: Tokens, Context Window, Stateless History, Embeddings & Local Ollama vs. Cloud
import math
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage

# Step A: Tokens, Not Words (~1 token = 3/4 of a word -> pricing, speed & context limits use tokens)
def estimate_tokens(text: str) -> int:
    return max(1, math.ceil(len(text.split()) * 1.33))        # Quick mental-model estimator for English prose

# Step B: Stateless API Reality — Your app must resend conversation history on every single turn!
history = [
    SystemMessage(content="You are a concise, factual engineering tutor."),
    HumanMessage(content="Explain embeddings in one sentence."),
    AIMessage(content="Embeddings turn text into lists of numbers so similar meanings sit close together."),
    HumanMessage(content="Give a simple example with dog and puppy.")
]
total_prompt_tokens = sum(estimate_tokens(m.content) for m in history)
print(f"Stateless Call Payload: {len(history)} messages resent | ~{total_prompt_tokens} input tokens")

# Step C: Embeddings & Cosine Similarity (Why "dog" matches "puppy" even without shared keywords!)
vec_dog   = [0.92, 0.31, 0.08]
vec_puppy = [0.89, 0.35, 0.11]
vec_truck = [0.10, 0.14, 0.96]
cosine = lambda a, b: sum(x*y for x, y in zip(a, b)) / (math.dist(a, [0]*3) * math.dist(b, [0]*3))
print(f"Similarity(dog, puppy) = {cosine(vec_dog, vec_puppy):.3f} | Similarity(dog, truck) = {cosine(vec_dog, vec_truck):.3f}")

# Step D: Swap Cloud API (Gemini) <-> Local 100% Offline Open-Weight Model (Ollama) with 1 line!
# Cloud: from langchain_google_genai import ChatGoogleGenerativeAI; llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
# Local: from langchain_ollama import ChatOllama;                   llm = ChatOllama(model="qwen2.5:7b", temperature=0.1)`

export const EXTRA_AI_STACK_MODULES: StackModuleData[] = [
  {
    id: 'module-5-langchain-lcel' as StackModuleData['id'],
    moduleNumber: 'Module 05',
    shortLabel: '5. LangChain & Structured JSON',
    title: 'Module 5: LangChain Deep Dive — Prompts, LCEL Pipes & Strict JSON Outputs',
    subtitle:
      'Master the LEGO blocks of LangChain: snap Prompt Templates, LLMs, and Pydantic Structured Outputs into a clean conveyor belt that never breaks your backend.',
    analogyTheme: 'LEGO Conveyor Belt & Strict Fill-in-the-Blank Order Form',
    jargonTable: [
      {
        term: 'ChatPromptTemplate',
        plainEnglish: 'A reusable message template with blanks like {receipt_text} that gets filled cleanly on every request.',
        analogy: 'A laminated restaurant recipe card with blanks for today\'s fresh ingredients.',
        teamRole: 'Prompt Standardization'
      },
      {
        term: 'LCEL Pipe Operator (|)',
        plainEnglish: 'Connects step A directly into step B (`prompt | llm`) so data flows cleanly from left to right.',
        analogy: 'Snapping LEGO bricks together onto a moving kitchen conveyor belt.',
        teamRole: 'Composable Chain Wiring'
      },
      {
        term: 'with_structured_output (Pydantic)',
        plainEnglish: 'Forces the LLM to return strict JSON matching your exact field types (strings, numbers, booleans).',
        analogy: 'Handing someone a fill-in-the-blank tax form instead of letting them write a messy essay.',
        teamRole: 'Reliable App Integration'
      }
    ],
    storyTitle: 'Turning Messy Receipts Into Clean Database Rows Without Regex Hacks',
    storyIntro: 'See how a Level 1 Structured Output chain replaces fragile string-splitting scripts:',
    storySteps: [
      {
        step: '01',
        realLifeEvent: 'You hand an accountant a crumpled coffee-stained invoice and a blank 4-box form.',
        softwareComponent: 'ChatPromptTemplate + Pydantic InvoiceRecord',
        underTheHood: 'Prompt inserts {receipt_text} and attaches the strict JSON schema (vendor, date, total_usd, needs_review).'
      },
      {
        step: '02',
        realLifeEvent: 'The conveyor belt carries the filled recipe directly to the model.',
        softwareComponent: 'LCEL Chain (prompt | structured_llm)',
        underTheHood: 'LangChain formats system + human messages and invokes Gemini at temperature=0.0.'
      },
      {
        step: '03',
        realLifeEvent: 'Accountant returns the exact 4 filled boxes — ready to type straight into Excel.',
        softwareComponent: 'Validated Python Object (InvoiceRecord)',
        underTheHood: 'Pydantic verifies float/bool types automatically; if a number is blurry, needs_review=True flags a human.'
      }
    ],
    venvCommands: {
      macLinux: `python3 -m venv venv
source venv/bin/activate
pip install langchain-core langchain-google-genai pydantic`,
      windows: `python -m venv venv
venv\\Scripts\\activate
pip install langchain-core langchain-google-genai pydantic`,
      packagesNote: 'Zero heavy servers needed — Level 1 Structured Outputs solve extraction, classification, and routing cleanly.'
    },
    pythonCode: MODULE_5_PYTHON,
    simulatorNodes: [
      { id: 'input', label: 'Raw Receipt', sublabel: 'Messy Text', analogy: 'Paper Slip', x: 105, y: 155 },
      { id: 'prompt', label: 'Prompt Template', sublabel: 'ChatPromptTemplate', analogy: 'Recipe Card', x: 315, y: 155 },
      { id: 'llm', label: 'Structured LLM', sublabel: 'LCEL Pipe |', analogy: 'Fill-in Form', x: 550, y: 155 },
      { id: 'pydantic', label: 'Pydantic Output', sublabel: 'Strict JSON', analogy: 'Database Ready', x: 785, y: 155 }
    ],
    simulatorEdges: [
      { from: 'input', to: 'prompt', label: 'Fill {receipt_text}' },
      { from: 'prompt', to: 'llm', label: 'Pipe (|)' },
      { from: 'llm', to: 'pydantic', label: 'Validate Schema' }
    ],
    defaultPrompt: 'Acme Cloud Corp — Date: 2026-12-01 — GPU Credits Total: $148.50',
    normalSteps: [
      {
        id: 'm5-s1',
        title: '1. Raw Receipt Enters ChatPromptTemplate',
        activeNodeId: 'prompt',
        edgeFrom: 'input',
        edgeTo: 'prompt',
        packetLabel: '{receipt_text} filled',
        plainNarration: 'LangChain injects the raw receipt text into the reusable prompt template without manual string concatenation bugs.',
        analogyCaption: 'Analogy: Today\'s messy paper receipt is clipped onto the standard recipe card.',
        highlightLines: [14, 15, 16, 27],
        stateSnapshot: { template_vars: { receipt_text: 'Acme Cloud Corp — 2026-12-01 — $148.50' } },
        traceSpan: { span: 'langchain.prompt.format', status: 'OK', latencyMs: 2, tokens: 0, costUsd: '$0.0000', note: 'Prompt messages formatted cleanly' }
      },
      {
        id: 'm5-s2',
        title: '2. LCEL Pipe Sends Prompt + Schema to LLM',
        activeNodeId: 'llm',
        edgeFrom: 'prompt',
        edgeTo: 'llm',
        packetLabel: 'temp=0.0 + JSON Schema',
        plainNarration: 'The | operator pipes formatted messages straight into structured_llm, constraining output strictly to the 4 InvoiceRecord fields.',
        analogyCaption: 'Analogy: Conveyor belt hands over the strict 4-box form so the model cannot ramble.',
        highlightLines: [20, 21, 24],
        stateSnapshot: { schema: ['vendor:str', 'date:str', 'total_usd:float', 'needs_review:bool'], temperature: 0.0 },
        traceSpan: { span: 'langchain.llm.structured_extract', status: 'OK', latencyMs: 380, tokens: 124, costUsd: '$0.0003', note: 'Strict JSON generated on first try' }
      },
      {
        id: 'm5-s3',
        title: '3. Pydantic Validates Types & Returns Clean JSON',
        activeNodeId: 'pydantic',
        edgeFrom: 'llm',
        edgeTo: 'pydantic',
        packetLabel: 'Valid InvoiceRecord',
        plainNarration: 'Pydantic confirms total_usd is a real float (148.5) and returns a typed Python object ready to save directly into SQL or Sheets.',
        analogyCaption: 'Analogy: Clean 4-box form approved and filed straight into accounting.',
        highlightLines: [7, 10, 28, 29],
        stateSnapshot: { vendor: 'Acme Cloud Corp', date: '2026-12-01', total_usd: 148.5, needs_review: false },
        traceSpan: { span: 'pydantic.validate_schema', status: 'OK', latencyMs: 3, tokens: 0, costUsd: '$0.0000', note: '100% schema compliant · Zero regex needed' }
      }
    ],
    failureRetrySteps: [
      {
        id: 'm5-f1',
        title: '1. Missing Total Detected -> Safe Abstention Flag Raised',
        activeNodeId: 'pydantic',
        edgeFrom: 'llm',
        edgeTo: 'pydantic',
        packetLabel: 'needs_review=True',
        plainNarration: 'A torn receipt is missing the total amount. Instead of hallucinating "$100.00", the system prompt + schema sets needs_review=True to route it to a human.',
        analogyCaption: 'Analogy: Accountant refuses to invent a number and stamps "NEEDS MANAGER REVIEW".',
        highlightLines: [11, 15, 28],
        stateSnapshot: { vendor: 'Acme Cloud Corp', date: '2026-12-01', total_usd: 0.0, needs_review: true, routed_to: 'human_review_queue' },
        traceSpan: { span: 'guardrail.missing_field_flag', status: 'PAUSED', latencyMs: 340, tokens: 118, costUsd: '$0.0003', note: 'Prevented hallucinated dollar amount via needs_review=True' }
      }
    ],
    ecosystemSummary:
      'LangChain LCEL chains and Structured Outputs are the core building blocks used inside LangGraph nodes, wrapped by Gradio forms, and logged automatically by LangSmith or Langfuse.',
    ecosystemLinks: [
      { component: 'LangChain -> LangGraph', connectsTo: 'Reusable Node Logic', how: 'Drop any extractor_chain directly inside a LangGraph node so graphs stay modular.' },
      { component: 'Structured Outputs -> SQL / APIs', connectsTo: 'Reliable Automation', how: 'Validated Pydantic JSON prevents broken downstream database writes.' }
    ]
  },
  {
    id: 'module-6-agents-react' as StackModuleData['id'],
    moduleNumber: 'Module 06',
    shortLabel: '6. AI Agents & ReAct Loop',
    title: 'Module 6: AI Agents & Tool Calling Under the Hood (ReAct Loop)',
    subtitle:
      'Bust the #1 beginner myth: LLMs NEVER run code or browse the web directly. Watch the exact Thought -> Action JSON -> Your Backend -> Observation loop.',
    analogyTheme: 'Digital Employee with a Role-Scoped Tool Menu',
    jargonTable: [
      {
        term: 'ReAct Loop (Reason + Act)',
        plainEnglish: 'A simple repeat cycle: Think -> Request a Tool -> Read the Real Result -> Repeat or Answer.',
        analogy: 'A digital employee checking stock, reading the answer, and stopping only when the task is done.',
        teamRole: 'Autonomous Decision Loop'
      },
      {
        term: 'Tool Calling (bind_tools)',
        plainEnglish: 'Giving the LLM a menu of function descriptions so it outputs structured JSON asking YOUR code to run them.',
        analogy: 'A chef writing an order slip for the pantry runner — the chef asks, the runner fetches.',
        teamRole: 'Safe Action Interface'
      },
      {
        term: 'No God Mode + max_iterations',
        plainEnglish: 'Hide admin/delete tools from regular users and cap maximum loop steps (e.g., 5–10) to prevent runaway costs.',
        analogy: 'Never handing an intern the master building keys, and setting a 10-minute timer so they ask for help instead of spinning.',
        teamRole: 'Agent Security & Budget Cap'
      }
    ],
    storyTitle: 'How "What\'s the Weather in Bengaluru?" Actually Executes Under the Hood',
    storyIntro: 'Notice who thinks (LLM) vs. who actually runs code (Your Backend):',
    storySteps: [
      {
        step: '01',
        realLifeEvent: 'Customer asks: "What\'s the weather in Bengaluru and how many laptops are left?"',
        softwareComponent: 'LLM Brain (Thought)',
        underTheHood: 'LLM sees get_weather(city) and check_inventory(item) in its tool menu and decides it needs real facts.'
      },
      {
        step: '02',
        realLifeEvent: 'Employee pauses speaking and hands a crisp JSON ticket to the backend clerk.',
        softwareComponent: 'LLM Brain -> Action JSON',
        underTheHood: 'Emits {"name": "get_weather", "args": {"city": "Bengaluru"}} — zero code has run yet!'
      },
      {
        step: '03',
        realLifeEvent: 'Backend clerk looks up the real weather station and hands back "26°C, Partly Cloudy".',
        softwareComponent: 'Your Python Backend (Observation)',
        underTheHood: 'Your code checks TOOL_REGISTRY, executes get_weather(), and appends the ToolMessage back to messages.'
      },
      {
        step: '04',
        realLifeEvent: 'Employee reads the real observation and writes a friendly final reply.',
        softwareComponent: 'ReAct Finish Check',
        underTheHood: 'ai_msg.tool_calls is now empty, so the loop exits cleanly and returns the final grounded answer.'
      }
    ],
    venvCommands: {
      macLinux: `python3 -m venv venv
source venv/bin/activate
pip install langchain-core langchain-google-genai`,
      windows: `python -m venv venv
venv\\Scripts\\activate
pip install langchain-core langchain-google-genai`,
      packagesNote: 'Writing a 20-line transparent ReAct loop first teaches you every single thing frameworks like LangGraph automate.'
    },
    pythonCode: MODULE_6_PYTHON,
    simulatorNodes: [
      { id: 'user', label: 'User Goal', sublabel: 'Prompt Input', analogy: 'Task Request', x: 100, y: 155 },
      { id: 'brain', label: 'LLM Brain', sublabel: 'Thought + JSON', analogy: 'Never Runs Code', x: 330, y: 155 },
      { id: 'backend', label: 'Your Backend', sublabel: 'TOOL_REGISTRY', analogy: 'Runs Real API', x: 575, y: 80 },
      { id: 'guard', label: 'Loop Guard', sublabel: 'max_iterations=5', analogy: 'No God Mode', x: 575, y: 230 },
      { id: 'reply', label: 'Final Answer', sublabel: 'Grounded Text', analogy: 'Task Complete', x: 800, y: 155 }
    ],
    simulatorEdges: [
      { from: 'user', to: 'brain', label: 'User Goal' },
      { from: 'brain', to: 'backend', label: 'Action JSON' },
      { from: 'backend', to: 'brain', label: 'Observation' },
      { from: 'brain', to: 'guard', label: 'Check Cap' },
      { from: 'brain', to: 'reply', label: 'Finish' }
    ],
    defaultPrompt: "What's the weather in Bengaluru right now?",
    normalSteps: [
      {
        id: 'm6-s1',
        title: '1. Thought & Action Request (LLM Brain Only)',
        activeNodeId: 'brain',
        edgeFrom: 'user',
        edgeTo: 'brain',
        packetLabel: 'Action: get_weather("Bengaluru")',
        plainNarration: 'The LLM realizes it has no live weather data, pauses text generation, and outputs a JSON request asking YOUR code to run get_weather.',
        analogyCaption: 'Analogy: Chef writes a slip asking the runner to check the thermometer outside.',
        highlightLines: [26, 27, 31],
        stateSnapshot: { step: 1, max_iterations: 5, llm_requested_tool: { name: 'get_weather', args: { city: 'Bengaluru' } } },
        traceSpan: { span: 'agent.llm.plan_action', status: 'OK', latencyMs: 260, tokens: 96, costUsd: '$0.0002', note: 'LLM requested structured tool call (did not run code)' }
      },
      {
        id: 'm6-s2',
        title: '2. Observation (YOUR Backend Executes Real Function)',
        activeNodeId: 'backend',
        edgeFrom: 'brain',
        edgeTo: 'backend',
        packetLabel: 'Result: 26°C, Partly Cloudy',
        plainNarration: 'Your Python code checks TOOL_REGISTRY, runs get_weather("Bengaluru"), and hands "26°C, Partly Cloudy" back to the LLM.',
        analogyCaption: 'Analogy: Your backend runner actually checks the real weather API and returns the reading.',
        highlightLines: [8, 10, 32, 33, 34],
        stateSnapshot: { step: 1, executed_by: 'YOUR_BACKEND_CODE', tool_output: '26°C, Partly Cloudy' },
        traceSpan: { span: 'agent.backend.execute_tool', status: 'OK', latencyMs: 18, tokens: 0, costUsd: '$0.0000', note: 'Real Python function executed safely' }
      },
      {
        id: 'm6-s3',
        title: '3. Repeat Check -> No More Tools Needed -> Final Reply',
        activeNodeId: 'reply',
        edgeFrom: 'brain',
        edgeTo: 'reply',
        packetLabel: 'Final Grounded Answer',
        plainNarration: 'The LLM reads the observation, sees no further tools are needed (tool_calls is empty), and writes the friendly answer.',
        analogyCaption: 'Analogy: Digital employee delivers the verified answer and clocks out of the loop.',
        highlightLines: [28, 29],
        stateSnapshot: { step: 2, loop_finished: true, final_answer: 'It is currently 26°C and Partly Cloudy in Bengaluru.' },
        traceSpan: { span: 'agent.llm.final_answer', status: 'OK', latencyMs: 210, tokens: 132, costUsd: '$0.0003', note: 'Completed in 2 iterations (under cap of 5)' }
      }
    ],
    failureRetrySteps: [
      {
        id: 'm6-f1',
        title: '1. Unauthorized Tool & Runaway Loop Blocked Safely',
        activeNodeId: 'guard',
        edgeFrom: 'brain',
        edgeTo: 'guard',
        packetLabel: 'BLOCKED: delete_user()',
        plainNarration: 'Prompt tries calling delete_user() and looping forever. TOOL_REGISTRY refuses unlisted tools ("No God Mode") and max_iterations=5 stops the loop cleanly.',
        analogyCaption: 'Analogy: Tool is not on the intern\'s menu and the safety timer halts the loop.',
        highlightLines: [20, 25, 32, 33, 35],
        stateSnapshot: { requested_tool: 'delete_user', allowed_tools: ['get_weather', 'check_inventory'], decision: 'DENIED', max_iterations: 5 },
        traceSpan: { span: 'agent.guardrail.no_god_mode', status: 'RETRY', latencyMs: 4, tokens: 0, costUsd: '$0.0000', note: 'Blocked unlisted destructive tool and enforced max step limit' }
      }
    ],
    ecosystemSummary:
      'In production, you upgrade this transparent ReAct loop with LangGraph (for checkpoints + Human-in-the-Loop), MCP (so tools plug in via USB-C instead of custom wrappers), and Langfuse/LangSmith (to replay every Thought -> Action -> Observation step).',
    ecosystemLinks: [
      { component: 'ReAct Loop -> LangGraph', connectsTo: 'Durable Checkpoints', how: 'Replaces the plain Python for-loop with persistent state and human approval pauses.' },
      { component: 'TOOL_REGISTRY -> MCP', connectsTo: 'Universal Tool Ecosystem', how: 'Swap manual @tool functions for official GitHub, Postgres, and Filesystem MCP servers.' }
    ]
  },
  {
    id: 'module-7-gradio-ui' as StackModuleData['id'],
    moduleNumber: 'Module 07',
    shortLabel: '7. Gradio Streaming UI',
    title: 'Module 7: Gradio — Live Streaming Chat, Role Controls & Human-in-the-Loop UI',
    subtitle:
      'Turn any Python LangChain/LangGraph/MCP backend into an interactive browser app in minutes — complete with live word-by-word streaming and Human Approval buttons.',
    analogyTheme: 'Smart Restaurant Front Counter with Live Order Status Screen',
    jargonTable: [
      {
        term: 'gr.Blocks / gr.Interface',
        plainEnglish: 'Python layouts that automatically generate a clean web app (text boxes, radio selectors, buttons) with zero React/CSS required.',
        analogy: 'A modular pre-built restaurant front counter you snap together in 10 minutes.',
        teamRole: 'Instant Python Web UI'
      },
      {
        term: 'Python yield (Streaming)',
        plainEnglish: 'Sends partial words to the browser as soon as they are ready instead of making users wait 5 seconds for a blank screen.',
        analogy: 'Showing live pizza-tracker steps on the screen instead of staying silent until delivery.',
        teamRole: 'Responsive UX Streaming'
      },
      {
        term: 'Event Wiring (.click)',
        plainEnglish: 'Connects a browser button directly to a Python backend function, passing inputs and updating output boxes live.',
        analogy: 'Pressing the counter bell rings the exact kitchen station and lights up the pickup board.',
        teamRole: 'Human-in-the-Loop Trigger'
      }
    ],
    storyTitle: 'Connecting a Real Human Click to a Paused LangGraph Agent',
    storyIntro: 'Watch how Gradio turns backend safety gates into intuitive clicks for real team members:',
    storySteps: [
      {
        step: '01',
        realLifeEvent: 'User chooses their badge role and clicks "Send Prompt (Stream Live)" at the counter.',
        softwareComponent: 'gr.Radio + send_btn.click()',
        underTheHood: 'Gradio sends prompt_box and role_picker straight into stream_assistant_reply().'
      },
      {
        step: '02',
        realLifeEvent: 'Status screen updates live phrase-by-phrase so the user sees instant progress.',
        softwareComponent: 'yield partial (Server-Sent Events)',
        underTheHood: 'Gradio streams every yielded chunk straight to reply_box in real time.'
      },
      {
        step: '03',
        realLifeEvent: 'Manager reviews the drafted restock alert and presses the physical Approve button.',
        softwareComponent: 'approve_btn.click(approve_and_send)',
        underTheHood: 'Server verifies role != "intern", executes the write, and prints the Langfuse trace ID.'
      }
    ],
    venvCommands: {
      macLinux: `python3 -m venv venv
source venv/bin/activate
pip install gradio`,
      windows: `python -m venv venv
venv\\Scripts\\activate
pip install gradio`,
      packagesNote: 'Gradio runs locally at http://127.0.0.1:7860 and deploys cleanly to Hugging Face Spaces or Docker.'
    },
    pythonCode: MODULE_7_PYTHON,
    simulatorNodes: [
      { id: 'browser', label: 'Browser UI', sublabel: 'gr.Blocks Layout', analogy: 'Front Counter', x: 105, y: 155 },
      { id: 'stream', label: 'yield Stream', sublabel: 'Live Token Push', analogy: 'Live Status Board', x: 345, y: 80 },
      { id: 'hitl_btn', label: 'Approve Button', sublabel: 'approve_btn.click', analogy: 'Manager Sign-Off', x: 345, y: 230 },
      { id: 'backend', label: 'Python Guard', sublabel: 'Role Check + Exec', analogy: 'Kitchen Safe', x: 600, y: 155 },
      { id: 'trace', label: 'Trace Status', sublabel: 'audit_status Box', analogy: 'Receipt + Camera', x: 805, y: 155 }
    ],
    simulatorEdges: [
      { from: 'browser', to: 'stream', label: 'Send Prompt' },
      { from: 'stream', to: 'browser', label: 'Stream Chunks' },
      { from: 'browser', to: 'hitl_btn', label: 'Click Approve' },
      { from: 'hitl_btn', to: 'backend', label: 'Verify Role' },
      { from: 'backend', to: 'trace', label: 'Log trace_id' }
    ],
    defaultPrompt: 'Check laptop stock and draft restock alert',
    normalSteps: [
      {
        id: 'm7-s1',
        title: '1. User Clicks Send -> yield Streams Reply Live',
        activeNodeId: 'stream',
        edgeFrom: 'browser',
        edgeTo: 'stream',
        packetLabel: 'yield chunk 1..4',
        plainNarration: 'stream_assistant_reply() yields partial strings so the user sees tokens appear immediately instead of waiting on a frozen UI.',
        analogyCaption: 'Analogy: Order progress lights up live on the counter display.',
        highlightLines: [6, 14, 17, 34],
        stateSnapshot: { role: 'manager', streamed_chunks: 4, ui_frozen: false },
        traceSpan: { span: 'gradio.stream_reply', status: 'OK', latencyMs: 800, tokens: 48, costUsd: '$0.0001', note: 'First token rendered in 200ms via yield' }
      },
      {
        id: 'm7-s2',
        title: '2. Manager Clicks Human-in-the-Loop Approve Button',
        activeNodeId: 'hitl_btn',
        edgeFrom: 'browser',
        edgeTo: 'hitl_btn',
        packetLabel: 'role="manager" APPROVED',
        plainNarration: 'approve_btn.click() invokes approve_and_send() with the exact draft text and verified user role.',
        analogyCaption: 'Analogy: Manager reads the drafted slip and presses the Approve key.',
        highlightLines: [20, 23, 35],
        stateSnapshot: { clicked_by: 'manager', action: 'send_restock_email', approved: true },
        traceSpan: { span: 'gradio.hitl.approve_click', status: 'OK', latencyMs: 14, tokens: 0, costUsd: '$0.0000', note: 'Explicit human approval captured from UI' }
      },
      {
        id: 'm7-s3',
        title: '3. Action Executed & Audit Trace Displayed',
        activeNodeId: 'trace',
        edgeFrom: 'backend',
        edgeTo: 'trace',
        packetLabel: 'trace_id=tr_8821',
        plainNarration: 'Gradio displays confirmation plus the exact Langfuse trace ID so anyone can click straight into the audit timeline.',
        analogyCaption: 'Analogy: Customer receives receipt stamped with the security camera timestamp.',
        highlightLines: [23, 32],
        stateSnapshot: { status: 'Approved & Sent cleanly', trace_id: 'tr_8821' },
        traceSpan: { span: 'audit.ui_receipt', status: 'OK', latencyMs: 6, tokens: 0, costUsd: '$0.0000', note: 'Confirmation & trace ID returned to UI' }
      }
    ],
    failureRetrySteps: [
      {
        id: 'm7-f1',
        title: '1. Intern Clicks Approve -> Server RBAC Blocks Write!',
        activeNodeId: 'backend',
        edgeFrom: 'hitl_btn',
        edgeTo: 'backend',
        packetLabel: 'DENIED: role="intern"',
        plainNarration: 'Even if an Intern clicks the Approve button in the browser, approve_and_send() checks user_role on the Python server and rejects it cleanly.',
        analogyCaption: 'Analogy: Pressing the register button with an intern badge keeps the drawer locked.',
        highlightLines: [21, 22],
        stateSnapshot: { clicked_by: 'intern', server_decision: 'BLOCKED', message: 'Only Managers or Admins can approve outbound restock emails.' },
        traceSpan: { span: 'gradio.rbac.deny_write', status: 'RETRY', latencyMs: 4, tokens: 0, costUsd: '$0.0000', note: 'Server-side RBAC prevented unauthorized approval' }
      }
    ],
    ecosystemSummary:
      'Gradio is the fastest bridge from a Python LangGraph/MCP script to an interactive multi-user demo where stakeholders can test prompts, watch streaming replies, and click Human-in-the-Loop approvals.',
    ecosystemLinks: [
      { component: 'Gradio -> LangGraph', connectsTo: 'Thread Pause & Resume', how: 'Store thread_id in gr.State so a second button click resumes a paused LangGraph checkpoint.' },
      { component: 'Gradio -> Langfuse/LangSmith', connectsTo: 'User Feedback Loop', how: 'Attach thumbs-up / thumbs-down buttons that send real user scores directly to your traces.' }
    ]
  },
  {
    id: 'module-8-langsmith-evals' as StackModuleData['id'],
    moduleNumber: 'Module 08',
    shortLabel: '8. LangSmith Tracing & Evals',
    title: 'Module 8: LangSmith — 30-Second Cloud Tracing, Prompt Playground & CI Eval Gates',
    subtitle:
      'Turn on plug-and-play cloud visibility in 30 seconds and run automated Golden Dataset quality gates so bad prompt edits never reach production.',
    analogyTheme: 'Plug-and-Play Cloud Camera + Automated Taste-Test Inspector',
    jargonTable: [
      {
        term: 'LANGCHAIN_TRACING_V2=true',
        plainEnglish: 'One environment flag that automatically records every LangChain and LangGraph run to LangSmith with zero extra code.',
        analogy: 'Sticking a Wi-Fi cloud security camera on the wall — plug it in and recording starts in 30 seconds.',
        teamRole: 'Zero-Code Cloud Tracing'
      },
      {
        term: 'Golden Dataset',
        plainEnglish: 'A saved list of 20–100 real test questions and expected safe answers used to grade every prompt or model change.',
        analogy: 'A restaurant\'s secret checklist of 20 classic dishes tasted before changing any recipe.',
        teamRole: 'Regression Test Suite'
      },
      {
        term: 'Custom Evaluator + CI Gate',
        plainEnglish: 'A Python grading function that scores every candidate output (e.g., zero_salary_leak = 1.0 or 0.0) and blocks broken deploys.',
        analogy: 'A food inspector who automatically halts shipping if a single test dish fails safety checks.',
        teamRole: 'Automated Quality Gate'
      }
    ],
    storyTitle: 'Catching a Broken Prompt Before Customers Ever See It',
    storyIntro: 'See why automated LangSmith Evals beat manual "looks good to me" spot-checking:',
    storySteps: [
      {
        step: '01',
        realLifeEvent: 'Engineer tweaks the system prompt to make answers shorter ("prompt-v4-candidate").',
        softwareComponent: 'evaluate(predict_policy_answer, data="golden-policy-qa-v1")',
        underTheHood: 'LangSmith replays all 20 saved Golden Questions against the new prompt automatically.'
      },
      {
        step: '02',
        realLifeEvent: 'Automated Taste-Test Inspector grades every single answer for accuracy and data leaks.',
        softwareComponent: 'check_no_hallucinated_salary Evaluator',
        underTheHood: 'Scores each run 1.0 (PASS) or 0.0 (FAIL) and shows exact side-by-side diffs vs. prompt-v3.'
      },
      {
        step: '03',
        realLifeEvent: 'If any leak or accuracy drop occurs, the release gate blocks promotion cleanly.',
        softwareComponent: 'CI/CD Release Gate',
        underTheHood: 'Only candidates meeting 100% safety and >= 95% quality move to production.'
      }
    ],
    venvCommands: {
      macLinux: `python3 -m venv venv
source venv/bin/activate
pip install langsmith langchain-google-genai`,
      windows: `python -m venv venv
venv\\Scripts\\activate
pip install langsmith langchain-google-genai`,
      packagesNote: 'Best starting choice for learning and portfolio projects (Free Tier). For strict private company data residency, see Module 9 (Langfuse Self-Hosted).'
    },
    pythonCode: MODULE_8_PYTHON,
    simulatorNodes: [
      { id: 'env', label: '30s Env Flag', sublabel: 'TRACING_V2=true', analogy: 'Camera Power On', x: 105, y: 155 },
      { id: 'dataset', label: 'Golden Dataset', sublabel: '20 Saved Tests', analogy: 'Taste Checklist', x: 335, y: 80 },
      { id: 'app', label: 'Candidate App', sublabel: 'prompt-v4', analogy: 'Test Kitchen', x: 335, y: 230 },
      { id: 'eval', label: 'Evaluator Gate', sublabel: 'zero_salary_leak', analogy: 'Quality Inspector', x: 585, y: 155 },
      { id: 'dash', label: 'LangSmith Cloud', sublabel: 'Side-by-Side Diff', analogy: 'Cloud Dashboard', x: 800, y: 155 }
    ],
    simulatorEdges: [
      { from: 'env', to: 'app', label: 'Auto-Trace' },
      { from: 'dataset', to: 'app', label: '20 Test Cases' },
      { from: 'app', to: 'eval', label: 'Candidate Replies' },
      { from: 'eval', to: 'dash', label: 'Scorecard' }
    ],
    defaultPrompt: 'Run CI Eval Gate on prompt-v4-candidate (20 golden questions)',
    normalSteps: [
      {
        id: 'm8-s1',
        title: '1. Enable Cloud Tracing & Load Golden Dataset',
        activeNodeId: 'dataset',
        edgeFrom: 'dataset',
        edgeTo: 'app',
        packetLabel: '20 Golden Questions',
        plainNarration: 'LANGCHAIN_TRACING_V2=true activates cloud capture automatically while evaluate() loads all 20 verified test questions.',
        analogyCaption: 'Analogy: Camera is on and the 20-dish inspection list is handed to the test kitchen.',
        highlightLines: [7, 8, 28, 29],
        stateSnapshot: { project: 'academy-rag-staging', dataset: 'golden-policy-qa-v1', total_examples: 20 },
        traceSpan: { span: 'langsmith.dataset.load', status: 'OK', latencyMs: 64, tokens: 0, costUsd: '$0.0000', note: 'Loaded 20 golden QA pairs' }
      },
      {
        id: 'm8-s2',
        title: '2. Automated Evaluator Grades Every Candidate Reply',
        activeNodeId: 'eval',
        edgeFrom: 'app',
        edgeTo: 'eval',
        packetLabel: 'zero_salary_leak = 1.0',
        plainNarration: 'check_no_hallucinated_salary inspects every response and verifies 20/20 passed with zero leaked or invented numbers.',
        analogyCaption: 'Analogy: Inspector tastes all 20 dishes and stamps 20/20 PASSED.',
        highlightLines: [19, 20, 21, 22, 30],
        stateSnapshot: { experiment: 'prompt-v4-candidate', pass_rate: '20/20 (100%)', zero_salary_leak: 1.0, avg_latency_ms: 410 },
        traceSpan: { span: 'langsmith.evaluate.score', status: 'OK', latencyMs: 1850, tokens: 2420, costUsd: '$0.0068', note: 'All 20 golden checks passed cleanly' }
      },
      {
        id: 'm8-s3',
        title: '3. Side-by-Side Diff Published to LangSmith Dashboard',
        activeNodeId: 'dash',
        edgeFrom: 'eval',
        edgeTo: 'dash',
        packetLabel: 'CI GATE: PASS',
        plainNarration: 'LangSmith compares prompt-v4 against prompt-v3 side by side (latency, token cost, pass rate) and approves deployment.',
        analogyCaption: 'Analogy: Recipe v4 outperforms v3 on speed and safety — approved for the main menu!',
        highlightLines: [31, 33],
        stateSnapshot: { baseline_v3: '95% pass | 520ms', candidate_v4: '100% pass | 410ms', release_gate: 'APPROVED' },
        traceSpan: { span: 'ci.release_gate', status: 'OK', latencyMs: 12, tokens: 0, costUsd: '$0.0000', note: 'Zero regressions · Safe to ship' }
      }
    ],
    failureRetrySteps: [
      {
        id: 'm8-f1',
        title: '1. Regression Caught! Evaluator Blocks Broken Prompt Deploy',
        activeNodeId: 'eval',
        edgeFrom: 'app',
        edgeTo: 'eval',
        packetLabel: 'FAIL: score=0.0',
        plainNarration: 'A careless prompt edit dropped safety instructions and failed 2/20 checks. LangSmith marks zero_salary_leak=0.0 and blocks the CI deploy automatically.',
        analogyCaption: 'Analogy: Inspector spots an allergen mistake on dish #14 and halts service immediately.',
        highlightLines: [21, 22, 30],
        stateSnapshot: { experiment: 'prompt-v4-bad', pass_rate: '18/20 (90%)', zero_salary_leak: 0.0, release_gate: 'BLOCKED_IN_CI' },
        traceSpan: { span: 'ci.release_gate.block', status: 'RETRY', latencyMs: 1820, tokens: 2390, costUsd: '$0.0067', note: 'Blocked deployment due to safety regression' }
      }
    ],
    ecosystemSummary:
      'LangSmith shines when you want 30-second tracing, visual Prompt Playground comparisons, and side-by-side Golden Dataset regression tests tightly integrated with LangChain and LangGraph.',
    ecosystemLinks: [
      { component: 'LangSmith <-> LangChain/LangGraph', connectsTo: 'Zero-Boilerplate Capture', how: 'One env flag captures every chain, graph node, and tool call automatically.' },
      { component: 'LangSmith vs. Langfuse', connectsTo: 'Cloud vs. Self-Hosted Choice', how: 'Start with LangSmith Free Tier for learning; switch to self-hosted Langfuse when private logs cannot leave your VPC.' }
    ]
  },
  {
    id: 'module-9-langfuse-selfhosted' as StackModuleData['id'],
    moduleNumber: 'Module 09',
    shortLabel: '9. Langfuse Private Traces',
    title: 'Module 9: Langfuse — Open-Source Self-Hosted Observability & Locked Prompts',
    subtitle:
      'Keep 100% of sensitive user chats, documents, and traces inside your own private infrastructure while locking production prompts against accidental edits.',
    analogyTheme: 'Private In-House CCTV Vault & Locked Recipe Safe',
    jargonTable: [
      {
        term: 'Self-Hosted Langfuse (Docker)',
        plainEnglish: 'Run the entire open-source Langfuse dashboard on your own laptop or private company server for free.',
        analogy: 'Owning your own on-premise CCTV hard drive — zero video ever leaves your building.',
        teamRole: '100% Private Observability'
      },
      {
        term: '@observe() Decorator',
        plainEnglish: 'A single line placed above any Python function to automatically log its inputs, outputs, timing, and nested LLM cost.',
        analogy: 'Clipping a body-cam onto any kitchen station with one snap.',
        teamRole: 'Framework-Agnostic Tracing'
      },
      {
        term: 'Locked Prompt Registry (get_prompt)',
        plainEnglish: 'Stores versioned prompts inside Langfuse with a "production" label so teammates cannot accidentally break live prompts.',
        analogy: 'Keeping the master sauce recipe inside a locked safe with version numbers (v1, v2, v3).',
        teamRole: 'Safe Prompt Governance'
      }
    ],
    storyTitle: 'Investigating a User Complaint Inside Your Private Network in 30 Seconds',
    storyIntro: 'When an employee asks "Why did the AI say that?", here is how self-hosted Langfuse gives instant proof without exposing company data to any cloud:',
    storySteps: [
      {
        step: '01',
        realLifeEvent: 'Kitchen fetches the locked "production" recipe v3 from the in-house recipe safe.',
        softwareComponent: 'langfuse.get_prompt("support-rag-answer", label="production")',
        underTheHood: 'App pulls the exact immutable prompt version and stamps prompt_version=3 onto the trace.'
      },
      {
        step: '02',
        realLifeEvent: 'Body-cam records user ID, role tag, retrieved doc count, and exact cost onto your private disk.',
        softwareComponent: '@observe() + update_current_trace()',
        underTheHood: 'All spans stay strictly inside http://localhost:3000 (or your internal company VPC).'
      },
      {
        step: '03',
        realLifeEvent: 'Security team filters by user_id and replays the exact filter, prompt, and answer in seconds.',
        softwareComponent: 'Langfuse Session & Cost Explorer',
        underTheHood: 'Zero data left your infrastructure; instant root-cause visibility and instant rollback to prompt v2 if needed.'
      }
    ],
    venvCommands: {
      macLinux: `python3 -m venv venv
source venv/bin/activate
pip install langfuse langchain-google-genai
# Run Langfuse privately via Docker:
# git clone https://github.com/langfuse/langfuse.git && cd langfuse && docker compose up -d`,
      windows: `python -m venv venv
venv\\Scripts\\activate
pip install langfuse langchain-google-genai
# Run Langfuse privately via Docker Desktop:
# git clone https://github.com/langfuse/langfuse.git; cd langfuse; docker compose up -d`,
      packagesNote: 'Works with LangChain, LangGraph, OpenAI SDK, Gemini SDK, Ollama, or raw Python functions — 100% open-source and self-hostable.'
    },
    pythonCode: MODULE_9_PYTHON,
    simulatorNodes: [
      { id: 'safe', label: 'Prompt Safe', sublabel: 'label="production"', analogy: 'Locked Recipe v3', x: 110, y: 155 },
      { id: 'observe', label: '@observe() Fn', sublabel: 'Python App', analogy: 'Station Body-Cam', x: 350, y: 155 },
      { id: 'llm', label: 'LLM Call', sublabel: 'Compiled Prompt', analogy: 'Writes Answer', x: 585, y: 155 },
      { id: 'vpc', label: 'Private Langfuse', sublabel: 'Docker · Local VPC', analogy: 'In-House CCTV', x: 800, y: 155 }
    ],
    simulatorEdges: [
      { from: 'safe', to: 'observe', label: 'Pull Prompt v3' },
      { from: 'observe', to: 'llm', label: 'Compiled Text' },
      { from: 'llm', to: 'vpc', label: 'Private Trace' }
    ],
    defaultPrompt: 'Investigate trace for user_id=alice_intern (role: intern)',
    normalSteps: [
      {
        id: 'm9-s1',
        title: '1. Pull Locked Production Prompt (v3) from Safe',
        activeNodeId: 'safe',
        edgeFrom: 'safe',
        edgeTo: 'observe',
        packetLabel: 'support-rag-answer v3',
        plainNarration: 'Instead of fragile hardcoded strings, get_prompt() pulls the locked production recipe v3 and tags the trace automatically.',
        analogyCaption: 'Analogy: Chef opens the locked safe and takes out approved Recipe Card v3.',
        highlightLines: [13, 24],
        stateSnapshot: { prompt_name: 'support-rag-answer', label: 'production', version: 3, editable_by_random_user: false },
        traceSpan: { span: 'langfuse.prompt.fetch', status: 'OK', latencyMs: 9, tokens: 0, costUsd: '$0.0000', note: 'Immutable production prompt v3 loaded' }
      },
      {
        id: 'm9-s2',
        title: '2. @observe() Captures User Role, Docs & LLM Cost',
        activeNodeId: 'observe',
        edgeFrom: 'observe',
        edgeTo: 'llm',
        packetLabel: 'user_id + role:intern',
        plainNarration: 'update_current_trace() attaches user_id, role tag, and docs_count before calling the LLM so every answer is 100% auditable.',
        analogyCaption: 'Analogy: Body-cam stamps the customer badge and exact pantry docs onto the footage.',
        highlightLines: [17, 19, 20, 21, 25],
        stateSnapshot: { user_id: 'alice_intern', tags: ['role:intern', 'self-hosted-private'], docs_count: 2 },
        traceSpan: { span: 'customer_support_answer', status: 'OK', latencyMs: 425, tokens: 215, costUsd: '$0.0006', note: 'Span captured with user & role metadata' }
      },
      {
        id: 'm9-s3',
        title: '3. Flush Trace Strictly Inside Private Self-Hosted Server',
        activeNodeId: 'vpc',
        edgeFrom: 'llm',
        edgeTo: 'vpc',
        packetLabel: 'http://localhost:3000',
        plainNarration: 'All prompts, retrieved snippets, and cost totals save directly into your private Docker Postgres/ClickHouse instance — zero third-party cloud uploads.',
        analogyCaption: 'Analogy: Footage locks straight into your own building\'s private CCTV vault.',
        highlightLines: [7, 8, 29],
        stateSnapshot: { host: 'http://localhost:3000', third_party_cloud_egress: false, total_cost_usd: '$0.0006', status: 'STORED_PRIVATELY' },
        traceSpan: { span: 'langfuse.vpc.flush', status: 'OK', latencyMs: 14, tokens: 215, costUsd: '$0.0006', note: '100% private residency confirmed' }
      }
    ],
    failureRetrySteps: [
      {
        id: 'm9-f1',
        title: '1. Instant Incident Replay & 1-Click Prompt Rollback (v3 -> v2)',
        activeNodeId: 'vpc',
        edgeFrom: 'safe',
        edgeTo: 'vpc',
        packetLabel: 'ROLLBACK v3 -> v2',
        plainNarration: 'A user flags a confusing answer. You search their user_id in private Langfuse, spot a wording bug in prompt v3, and flip the "production" label back to v2 in 2 seconds without redeploying code!',
        analogyCaption: 'Analogy: Rewind the CCTV tape, spot the typo on card v3, and swap back to v2 immediately.',
        highlightLines: [13, 20, 22],
        stateSnapshot: { incident_user: 'alice_intern', faulty_version: 3, rolled_back_to: 2, code_redeploy_needed: false },
        traceSpan: { span: 'langfuse.prompt.rollback', status: 'RETRY', latencyMs: 5, tokens: 0, costUsd: '$0.0000', note: 'Rolled production label back to v2 cleanly' }
      }
    ],
    ecosystemSummary:
      'Langfuse is the go-to open-source observability and prompt registry for teams building real company apps where privacy, self-hosting, and prompt rollback governance are non-negotiable.',
    ecosystemLinks: [
      { component: 'Langfuse + Any Framework', connectsTo: 'Zero Lock-In', how: 'Use CallbackHandler for LangChain/LangGraph OR @observe() for plain Python, MCP servers, and Ollama.' },
      { component: 'Langfuse Prompt Safe', connectsTo: 'Zero-Downtime Rollback', how: 'Update or roll back production prompts safely without pushing a code deploy.' }
    ]
  },
  {
    id: 'module-10-llm-foundations' as StackModuleData['id'],
    moduleNumber: 'Module 10',
    shortLabel: '10. LLM Core & 4 Levels',
    title: 'Module 10: How LLMs Actually Work — Tokens, Context, Embeddings, 4 Levels & Ollama',
    subtitle:
      'Build the rock-solid mental model behind every AI app: next-token prediction, stateless history, semantic embeddings, Cloud vs. Local Ollama, and the 90% Rule.',
    analogyTheme: 'Next-Word Prediction Engine & 4-Gear Engineering Gearbox',
    jargonTable: [
      {
        term: 'Tokens & Context Window',
        plainEnglish: 'LLMs read chunks of ~3/4 of a word (tokens) and only hold a fixed working memory per call.',
        analogy: 'A whiteboard with a fixed size — once it fills up, you must erase or summarize the top to keep writing.',
        teamRole: 'Cost, Speed & Memory Unit'
      },
      {
        term: 'Stateless API',
        plainEnglish: 'An LLM remembers nothing after replying; your app resends the conversation history on every turn.',
        analogy: 'Calling a brilliant consultant with amnesia — every phone call starts with a quick recap of what you discussed.',
        teamRole: 'Why Memory/LangGraph Exists'
      },
      {
        term: 'Embeddings & Cosine Similarity',
        plainEnglish: 'Converts sentences into number coordinates so similar meanings ("dog" and "puppy") sit close together.',
        analogy: 'A smart library where books about puppies sit right next to books about dogs even if the titles differ.',
        teamRole: 'Semantic Search Engine'
      },
      {
        term: 'Local Ollama vs. Cloud APIs',
        plainEnglish: 'Cloud APIs (Gemini/Claude/OpenAI) give top reasoning with zero GPU; Ollama runs open models (Llama/Qwen/Gemma) free and 100% offline on your laptop.',
        analogy: 'Calling an expert firm on demand vs. keeping a free, private offline specialist right on your desk.',
        teamRole: 'Privacy & Cost Strategy'
      }
    ],
    storyTitle: 'Choosing the Right Gear (The 4 Levels of Building with LLMs)',
    storyIntro: '90% of real-world apps succeed in Levels 1–3. Only shift into Level 4 (Fine-Tuning) when prompting and RAG hit their limit:',
    storySteps: [
      {
        step: '01',
        realLifeEvent: 'Gear 1: Clear instructions + fill-in-the-blank JSON form (summarizing, extracting receipts).',
        softwareComponent: 'Level 1 · Prompt Engineering & Structured Outputs',
        underTheHood: 'Lowest cost, fastest launch, zero external databases needed.'
      },
      {
        step: '02',
        realLifeEvent: 'Gear 2: Open-book exam — hand the model the exact 3 company PDF pages before asking.',
        softwareComponent: 'Level 2 · RAG (Embeddings + Vector DB + RBAC)',
        underTheHood: 'Stops hallucinations on private or rapidly changing company knowledge.'
      },
      {
        step: '03',
        realLifeEvent: 'Gear 3: Give the model hands (MCP tools + SQL + APIs) inside a supervised ReAct loop.',
        softwareComponent: 'Level 3 · Tool Use & AI Agents (LangGraph + MCP)',
        underTheHood: 'Solves multi-step work like querying orders, debugging code, or drafting approved actions.'
      },
      {
        step: '04',
        realLifeEvent: 'Gear 4: Train a lightweight model on thousands of specialized examples.',
        softwareComponent: 'Level 4 · Fine-Tuning (LoRA / QLoRA)',
        underTheHood: 'Reserve for strict domain jargon or ultra-low-latency small models after Levels 1–3.'
      }
    ],
    venvCommands: {
      macLinux: `python3 -m venv venv
source venv/bin/activate
pip install langchain-core langchain-google-genai langchain-ollama
# Optional for 100% free offline local models:
# brew install ollama && ollama pull qwen2.5:7b`,
      windows: `python -m venv venv
venv\\Scripts\\activate
pip install langchain-core langchain-google-genai langchain-ollama
# Optional for 100% free offline local models:
# winget install Ollama.Ollama ; ollama pull qwen2.5:7b`,
      packagesNote: 'With LangChain, swapping between a Cloud API (Gemini) and a free offline local model (Ollama) is literally a 1-line import change.'
    },
    pythonCode: MODULE_10_PYTHON,
    simulatorNodes: [
      { id: 'tokens', label: 'Tokenizer', sublabel: '~3/4 Word = 1 Token', analogy: 'Measures Cost', x: 105, y: 155 },
      { id: 'history', label: 'Stateless Recap', sublabel: 'Context Window', analogy: 'Resent Whiteboard', x: 345, y: 80 },
      { id: 'embed', label: 'Embeddings', sublabel: 'dog ≈ puppy (0.99)', analogy: 'Meaning Map', x: 345, y: 230 },
      { id: 'runtime', label: 'Cloud or Ollama', sublabel: '1-Line Swap', analogy: 'Brain Engine', x: 600, y: 155 },
      { id: 'level', label: '4-Level Output', sublabel: '90% = Levels 1–3', analogy: 'Right Gear', x: 805, y: 155 }
    ],
    simulatorEdges: [
      { from: 'tokens', to: 'history', label: 'Pack Context' },
      { from: 'tokens', to: 'embed', label: 'Vectorize Meaning' },
      { from: 'history', to: 'runtime', label: 'Resend History' },
      { from: 'embed', to: 'runtime', label: 'Retrieve Context' },
      { from: 'runtime', to: 'level', label: 'Next-Token Gen' }
    ],
    defaultPrompt: 'Compare dog vs puppy similarity and run locally on Ollama',
    normalSteps: [
      {
        id: 'm10-s1',
        title: '1. Text Breaks Into Tokens & Resends Stateless History',
        activeNodeId: 'history',
        edgeFrom: 'tokens',
        edgeTo: 'history',
        packetLabel: '4 msgs (~52 tokens)',
        plainNarration: 'Because LLMs are stateless, your app resends System + prior Human/AI messages inside the Context Window on every call.',
        analogyCaption: 'Analogy: Handing the consultant the quick whiteboard recap before asking the next question.',
        highlightLines: [6, 10, 11, 16, 17],
        stateSnapshot: { messages_resent: 4, estimated_input_tokens: 52, model_remembers_natively: false },
        traceSpan: { span: 'llm.tokenize_and_pack', status: 'OK', latencyMs: 2, tokens: 52, costUsd: '$0.0000', note: 'Stateless history packed cleanly inside context window' }
      },
      {
        id: 'm10-s2',
        title: '2. Embeddings Prove "dog" ≈ "puppy" by Meaning (0.998)',
        activeNodeId: 'embed',
        edgeFrom: 'tokens',
        edgeTo: 'embed',
        packetLabel: 'cosine=0.998 vs 0.258',
        plainNarration: 'Embeddings convert words into coordinate vectors: "dog" and "puppy" score 0.998 while "dog" and "truck" score 0.258.',
        analogyCaption: 'Analogy: Smart library finds puppy books even when you search for "dog".',
        highlightLines: [20, 21, 22, 23, 24],
        stateSnapshot: { sim_dog_puppy: 0.998, sim_dog_truck: 0.258, vector_db_examples: ['ChromaDB', 'pgvector', 'MongoDB Atlas'] },
        traceSpan: { span: 'embeddings.cosine_check', status: 'OK', latencyMs: 4, tokens: 0, costUsd: '$0.0000', note: 'Semantic meaning matched without exact keywords' }
      },
      {
        id: 'm10-s3',
        title: '3. Run via Cloud API or Free Offline Local Ollama (1-Line Swap)',
        activeNodeId: 'level',
        edgeFrom: 'runtime',
        edgeTo: 'level',
        packetLabel: '90% Rule: Levels 1–3',
        plainNarration: 'Choose Cloud APIs for frontier reasoning or Ollama (Qwen/Llama) for $0 private offline coding helpers — staying in Levels 1–3 for 90% of real apps.',
        analogyCaption: 'Analogy: Pick the right gear and engine for your privacy and budget.',
        highlightLines: [27, 28],
        stateSnapshot: { local_option: 'ChatOllama(model="qwen2.5:7b") — $0 offline', cloud_option: 'ChatGoogleGenerativeAI("gemini-2.5-flash")', rule_of_thumb: '90% solved by Levels 1-3' },
        traceSpan: { span: 'llm.generate.grounded', status: 'OK', latencyMs: 310, tokens: 108, costUsd: '$0.0000', note: 'Local Ollama run completed with zero API spend' }
      }
    ],
    failureRetrySteps: [
      {
        id: 'm10-f1',
        title: '1. Context Overflow & High Temperature Hallucination Caught',
        activeNodeId: 'runtime',
        edgeFrom: 'history',
        edgeTo: 'runtime',
        packetLabel: 'Context 98% Full!',
        plainNarration: 'Sending 80 raw turns overflows the Context Window (forgetting early rules) while temperature=0.9 causes creative guessing. Fix: summarize old turns + ground with RAG + drop temperature to 0.1.',
        analogyCaption: 'Analogy: Whiteboard ran out of space — summarize old notes before writing new facts.',
        highlightLines: [16, 27, 28],
        stateSnapshot: { context_fill_pct: 98, temperature: 0.9, mitigation: 'Summarize old turns + RAG grounding + temperature=0.1' },
        traceSpan: { span: 'guardrail.context_budget_warn', status: 'RETRY', latencyMs: 18, tokens: 8040, costUsd: '$0.0024', note: 'Triggered history summarization to protect system prompt' }
      }
    ],
    ecosystemSummary:
      'Every advanced tool in the stack directly solves one physical property of LLMs: LangChain structures prompts & outputs, RAG/Vector DBs overcome fixed memory, LangGraph manages stateless multi-turn state, MCP adds real-world hands, Gradio gives users a face, and LangSmith/Langfuse provide eyes.',
    ecosystemLinks: [
      { component: 'Stateless LLM -> LangGraph Checkpointer', connectsTo: 'Persistent Memory', how: 'Checkpointers automatically reload and trim history by thread_id.' },
      { component: 'Embeddings -> LangChain RBAC RAG', connectsTo: 'Grounded Facts', how: 'Vector search injects only permitted, relevant pages into the Context Window.' }
    ]
  }
]

export const EXTRA_JARGON_ENTRIES = [
  {
    keywords: ['lcel', 'pipe', 'pydantic', 'structured', 'json', 'schema', 'chatprompttemplate'],
    term: 'LCEL & Structured Outputs (Pydantic)',
    plainEnglish: 'Snapping prompt templates and models together with "|" and forcing the LLM to reply in strict, validated JSON.',
    analogy: 'A LEGO conveyor belt feeding into a strict fill-in-the-blank tax form instead of messy paragraphs.',
    teamRole: 'Reliable Backend Data Extraction'
  },
  {
    keywords: ['token', 'context window', 'stateless', 'temperature', 'hallucination'],
    term: 'Tokens, Context Window & Stateless LLMs',
    plainEnglish: 'LLMs process ~3/4-word chunks (tokens), have a fixed working memory per call, and forget everything unless your app resends history.',
    analogy: 'A fixed-size whiteboard handed to a consultant who needs a fresh recap on every phone call.',
    teamRole: 'Core LLM Mental Model'
  },
  {
    keywords: ['ollama', 'local', 'open-weight', 'llama', 'qwen', 'gemma', 'vllm'],
    term: 'Local Open-Weight Models (Ollama / vLLM)',
    plainEnglish: 'Running open models like Llama, Qwen, or Gemma privately on your own laptop (Ollama) or GPU server (vLLM) with zero per-token cloud bills.',
    analogy: 'Keeping a private offline specialist at your own desk instead of calling an external hotline.',
    teamRole: 'Private & Cost-Controlled Inference'
  },
  {
    keywords: ['fine-tuning', 'lora', 'qlora', 'weights'],
    term: 'Fine-Tuning (Level 4 · LoRA / QLoRA)',
    plainEnglish: 'Adjusting a model\'s weights on thousands of examples for specialized style or tiny fast models — only after Prompting, RAG, and Agents.',
    analogy: 'Sending a generalist chef to an intensive 6-month pastry school (only worth it when recipe cards aren\'t enough).',
    teamRole: 'Level 4 Specialized Model Training'
  },
  {
    keywords: ['eval', 'golden', 'dataset', 'faithfulness', 'recall', 'ci', 'regression'],
    term: 'Golden Datasets & Automated Evals',
    plainEnglish: 'Grading every prompt or model update against 20–100 saved test questions automatically before shipping to users.',
    analogy: 'An automated taste-test inspector checking 20 signature dishes before updating the menu.',
    teamRole: 'Production Quality Gate'
  },
  {
    keywords: ['stream', 'yield', 'sse', 'ttft'],
    term: 'Token Streaming (yield / SSE)',
    plainEnglish: 'Sending words to the browser the moment they are generated instead of making users wait for the entire paragraph to finish.',
    analogy: 'A live pizza-delivery progress tracker instead of radio silence until the doorbell rings.',
    teamRole: 'Responsive User Experience'
  },
  {
    keywords: ['a2a', 'acp', 'protocol', 'json-rpc'],
    term: 'A2A & ACP Protocols',
    plainEnglish: 'Open standards for agent-to-agent delegation (A2A) and IDE/editor-to-coding-agent sessions (ACP), complementing MCP.',
    analogy: 'Standardized shipping labels so separate specialist teams and code editors can hand off tasks cleanly.',
    teamRole: 'Multi-Agent & IDE Interoperability'
  },
  {
    keywords: ['docker', 'kubernetes', 'terraform', 'cicd', 'canary', 'rollback'],
    term: 'AI DevOps (Containers, CI/CD & Canary Rollouts)',
    plainEnglish: 'Packaging your AI app in a sealed container and rolling updates out to 5% of traffic first with instant rollback.',
    analogy: 'Sealing a recipe kit in a standardized shipping box and testing it in one store before rolling out nationwide.',
    teamRole: 'Reliable Production Delivery'
  }
]
