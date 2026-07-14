// AI, GenAI and agentic-system design content for senior AI/ML interviews.

export const AI_LESSONS = [
  {
    id: "ai-framework",
    module: "E1. AI System Design Framework",
    title: "The Senior AI System Design Answer Framework",
    read: 12,
    md: `
Use one repeatable structure for ML, GenAI and agentic questions.

:::diagram ml-lifecycle

## 1. Business goal and decision
Clarify the user, the decision being improved, the cost of a wrong answer, and whether AI is genuinely needed.

## 2. Success metrics and constraints
Cover product metrics, model quality, latency, throughput, cost, privacy, explainability and regulatory needs.

## 3. Data and feedback
Identify sources, labels, quality checks, lineage, consent, retention, feature freshness and feedback loops.

## 4. Model or AI approach
Start with a baseline. Explain model choice, retrieval, prompting, tools, fine-tuning or traditional ML only when justified.

## 5. Online and offline architecture
Separate ingestion/training/evaluation from serving. Add cache, queues, model registry, feature/vector stores and fallbacks only where needed.

## 6. Evaluation and release
Use offline evaluation, shadow or canary deployment, A/B tests, rollback and human review for risky changes.

## 7. Monitoring and improvement
Monitor service health, data/model drift, hallucination, safety, cost, tool failures and business outcomes.

## 8. Risk and governance
For banking, explicitly discuss PII, access control, audit, model/version lineage, explainability, approvals and incident response.

:::say
"I will first define the business decision and failure cost, then design the data, model and production loop. I will finish with evaluation, operations and governance."
:::

## Seniority signal
At 9 years, do not only choose a model. Own the operating model: team boundaries, rollout, risk acceptance, fallback, observability and cost.

## Research basis
This structure aligns with production MLOps guidance, enterprise GenAI architecture, agent design guidance and AI risk-management practices.
`,
    quiz: [
      { q: "What should come before model selection?", options: ["Business decision and failure cost", "Vector database choice", "GPU brand"], answer: 0 },
      { q: "What distinguishes a senior answer?", options: ["Only model accuracy", "Rollout, operations, governance and ownership", "More buzzwords"], answer: 1 },
    ],
  },
  {
    id: "ai-rag-production",
    module: "E2. GenAI and Retrieval",
    title: "Production RAG Beyond the Basic Diagram",
    read: 13,
    md: `
The basic RAG pattern is necessary but not enough for a senior interview.

:::diagram rag

## Ingestion path
Connectors → parsing/OCR → cleaning → chunking → metadata and access tags → embeddings → vector and keyword indexes → versioned publication.

## Query path
Authenticate → classify intent → rewrite query if needed → hybrid retrieval → permission filtering → reranking → context assembly → model generation → citation verification → response.

## Decisions interviewers probe
- chunk size and overlap
- vector-only versus hybrid retrieval
- metadata and entitlement filtering
- reranker placement
- stale document handling
- context limits and prompt construction
- citation correctness
- evaluation datasets
- cache safety for user-specific answers

## Failure handling
- Retrieval returns nothing: ask a clarifying question or state that evidence is insufficient.
- Documents conflict: prefer authoritative/versioned sources and expose the conflict.
- Model is unavailable: return retrieved passages or route to an approved fallback.
- Index is stale: show freshness and prevent high-risk actions.

## Metrics
Retrieval recall, precision at k, answer correctness, groundedness, citation accuracy, refusal quality, latency, token cost and user success.

:::tip
For enterprise banking RAG, mention document entitlements before vector similarity. A relevant document is still forbidden if the user is not allowed to see it.
:::
`,
    quiz: [
      { q: "What must happen before returning retrieved bank documents?", options: ["Permission filtering", "Random sampling", "Model fine-tuning"], answer: 0 },
      { q: "Why use hybrid retrieval?", options: ["Combine lexical precision with semantic similarity", "Avoid all indexes", "Remove metadata"], answer: 0 },
    ],
  },
  {
    id: "ai-agentic",
    module: "E3. Agentic Applications",
    title: "Designing a Reliable Agentic Application",
    read: 12,
    md: `
An agent is useful when the system must choose actions across multiple steps, use tools, and react to observations. Do not use an agent for a fixed deterministic workflow that ordinary code can express clearly.

:::diagram agent-loop

## Core architecture
- **Client and session service**
- **Agent orchestrator** holding the run state
- **Model gateway** for model selection, limits and fallbacks
- **Tool registry and policy engine**
- **Retrieval and memory stores**
- **Approval service** for sensitive actions
- **Trace, evaluation and audit pipeline**

## A safe execution loop
Understand request → plan next step → select tool → validate policy and arguments → obtain approval if required → execute with timeout → observe result → continue or stop.

## Reliability controls
- maximum steps, time and cost
- structured tool inputs and outputs
- deterministic authorization outside the model
- idempotency for write tools
- resumable state after approval or failure
- loop and repeated-call detection
- fallback to a human or deterministic workflow

## When not to use multi-agent
Start with one agent. Split only when there is a clear boundary: separate permissions, specialist context, independent scaling, or parallel work that measurably helps.

:::say
"The model may propose an action, but a deterministic policy layer decides whether the action is allowed."
:::
`,
    quiz: [
      { q: "Who should make the final authorization decision?", options: ["The language model", "A deterministic policy layer", "The user interface theme"], answer: 1 },
      { q: "When is an agent justified?", options: ["A fixed two-step form", "A multi-step task requiring tool choice and adaptation", "Every API call"], answer: 1 },
    ],
  },
  {
    id: "ai-multi-agent",
    module: "E3. Agentic Applications",
    title: "Multi-Agent Patterns and Their Trade-offs",
    read: 11,
    md: `
Multi-agent design is a trade-off, not an automatic upgrade.

## Patterns to know
| Pattern | Use it when | Main risk |
|---|---|---|
| Sequential | One specialist hands a result to the next | Error propagation and latency |
| Parallel | Independent analyses can run together | Cost and result reconciliation |
| Handoff | Ownership moves to the best specialist | Context loss and routing errors |
| Supervisor | A coordinator delegates and reviews | Central bottleneck and extra tokens |
| Debate/reviewer | High-value output benefits from critique | Expensive and may not improve truth |

## Design questions
- What state is shared?
- Who owns the final answer?
- How are conflicts resolved?
- Which agent can call which tool?
- How do you trace the full run?
- What stops circular handoffs?
- What is the single-agent baseline?

## Strong interview position
Use the simplest architecture that reaches the required quality. Propose a multi-agent system only after naming the measurable benefit and the extra cost, latency and governance burden.

:::tip
A supervisor plus specialist tools is often easier to govern than unrestricted peer-to-peer agents.
:::
`,
    quiz: [
      { q: "What should you compare a multi-agent system against?", options: ["A single-agent baseline", "A CSS framework", "A larger database"], answer: 0 },
      { q: "What is a supervisor pattern risk?", options: ["Central bottleneck and extra cost", "No traceability", "It cannot call tools"], answer: 0 },
    ],
  },
  {
    id: "ai-model-gateway",
    module: "E4. Serving, Cost and Scale",
    title: "LLM / Model Gateway and Inference Scaling",
    read: 12,
    md: `
A model gateway creates one controlled entry point for hosted models, internal models and embedding services.

:::diagram request-flow

## Gateway responsibilities
- authentication and tenant quotas
- request validation and PII handling
- task-based model routing
- timeout, retry and fallback policy
- streaming and cancellation
- semantic or exact cache where safe
- cost and token accounting
- safety filters
- unified tracing and audit

## Scaling decisions
- horizontal gateway instances with stateless request handling
- queues for batch or long-running work
- dynamic batching for self-hosted inference
- separate pools by model size and hardware
- admission control under overload
- precomputed embeddings and cached prefixes
- autoscaling using queue depth, throughput and latency

## Routing examples
- small model for classification or extraction
- stronger model for complex reasoning
- private model for restricted data
- fallback based on health, not only cost

## Metrics
Time to first token, tokens per second, end-to-end latency, error rate, queue time, cache hit rate, cost per successful task and quality by route.

:::warn
Blind retries can multiply cost and duplicate side effects. Retry only transient failures, with a deadline and idempotency where required.
:::
`,
    quiz: [
      { q: "What metric best reflects streaming responsiveness?", options: ["Time to first token", "Training epoch count", "Disk size"], answer: 0 },
      { q: "What should drive autoscaling for queued inference?", options: ["Queue depth and latency", "Number of CSS files", "Random intervals"], answer: 0 },
    ],
  },
  {
    id: "ai-evals-observability",
    module: "E5. Evaluation and Operations",
    title: "Evals, Observability and Continuous Improvement",
    read: 12,
    md: `
A production AI system needs both software observability and quality evaluation.

## Three layers
1. **System health:** latency, throughput, errors, saturation and availability.
2. **AI behaviour:** task success, groundedness, hallucination, tool selection, safety and refusal quality.
3. **Business outcome:** resolution rate, fraud prevented, analyst time saved, conversion or customer satisfaction.

## Evaluation stack
- a versioned golden dataset
- deterministic checks for schemas, citations and policies
- model-based graders for carefully defined rubrics
- human review for high-value or ambiguous cases
- online experiments and shadow traffic
- slice analysis by customer, language, product and risk class

## Trace every important step
Prompt/version → retrieval results → model route → tool calls → approvals → response → user feedback. Redact sensitive content and control retention.

## Release strategy
Offline gate → shadow → small canary → monitored ramp → rollback. Compare quality, cost and latency, not just one metric.

:::say
"I will version prompts, models, retrieval indexes and evaluation datasets together so a regression can be reproduced."
:::
`,
    quiz: [
      { q: "What should be versioned together?", options: ["Model, prompt, retrieval index and eval data", "Only UI icons", "Only the final response"], answer: 0 },
      { q: "What is a good release path?", options: ["Full rollout immediately", "Offline gate, shadow, canary and ramp", "No monitoring"], answer: 1 },
    ],
  },
  {
    id: "ai-bank-governance",
    module: "E6. Banking AI Risk and Governance",
    title: "Designing AI for a Regulated Bank",
    read: 13,
    md: `
For banks, governance is part of the architecture—not a slide added at the end.

:::diagram bank-ai

## Controls to discuss
- identity, least privilege and tenant/data entitlements
- PII detection, masking, encryption and retention
- approved models and providers
- model, prompt, data and index lineage
- explainability appropriate to the decision
- human approval for material customer or financial impact
- immutable audit trail
- red-team and abuse testing
- rollback, kill switch and incident response
- vendor and concentration risk

## Risk-tier the use case
A document summariser and an autonomous payment action should not share the same control level. Define risk based on data sensitivity, autonomy, reversibility and customer impact.

## Human-in-the-loop
Use review for low-confidence, high-value, novel or policy-sensitive cases. The reviewer needs evidence: retrieved sources, model reasoning summary, tool results and policy flags—not only a final answer.

## Questions likely at senior level
1. How do you prove which model and data produced a decision?
2. How do you prevent data crossing business or regional boundaries?
3. What is the fallback when the AI system is unavailable?
4. Which actions require approval?
5. How do you detect and contain a prompt-injection incident?

:::tip
Tie every control to a failure mode. That keeps the answer practical and avoids a generic compliance checklist.
:::
`,
    quiz: [
      { q: "How should controls vary?", options: ["Same controls for every use case", "By data sensitivity, autonomy, reversibility and impact", "Only by team size"], answer: 1 },
      { q: "What should an audit record include?", options: ["Only user name", "Versions, inputs/decisions, tools, approvals and outcome", "Only model temperature"], answer: 1 },
    ],
  },
];

export const AI_PROBLEMS = [
  {
    id: "aip-bank-rag",
    tier: 1,
    title: "Design a Secure Bank Policy and Research Assistant",
    tags: ["RAG", "Entitlements", "Citations", "Audit"],
    md: `
## 1. Requirements & scope
Employees ask questions over policies, research and procedures. Answers must cite approved sources and never reveal documents outside the employee's entitlement. No autonomous financial action.

**Non-functional:** high trust, access isolation, freshness, auditability, predictable cost and useful latency.

## 2. Estimation
Assume 30k employees, 10 questions/day and a 10x peak: about 35 average QPS and 350 peak QPS. Estimate document volume, ingestion frequency, average context size and model cost per successful answer.

## 3. High-level design
Identity provider → chat API → policy/entitlement service → query understanding → hybrid retrieval with metadata filters → reranker → context builder → model gateway → citation verifier → response.

Offline: connectors → malware scan → parse/OCR → classify sensitivity → chunk → embed → keyword/vector indexes → publish a version. Keep an immutable audit stream and a feedback/evaluation pipeline.

:::diagram rag

## 4. Deep-dives & bottlenecks
- Apply entitlements before and after retrieval.
- Prefer authoritative and current policy versions.
- Refuse when evidence is insufficient or conflicting.
- Cache public/common content only; key private cache entries by entitlement context.
- Use shadow and canary rollout with a golden question set.
- Log identifiers and decisions; redact unnecessary sensitive text.

:::say
"Relevance never overrides authorization. I will filter by document entitlements before the model sees the context."
:::
`,
    followups: [
      { q: "How do you stop one employee seeing another business unit's documents?", a: "Carry the authenticated identity and entitlement claims into retrieval, filter candidate documents by access metadata, recheck before context assembly, and audit the policy decision." },
      { q: "What if the top documents disagree?", a: "Rank by authority and effective date, expose the conflict, and avoid synthesising a definitive answer when the evidence is not resolvable." },
      { q: "How do you evaluate this system?", a: "Use a versioned set of representative questions with expected sources and answer criteria; measure retrieval recall, grounded correctness, citation accuracy, refusal quality, latency and cost." },
    ],
    mistakes: [
      "Doing vector search before access control and assuming the prompt will hide forbidden data.",
      "Measuring only answer fluency.",
      "Caching private answers without entitlement-aware keys.",
    ],
  },
  {
    id: "aip-fraud-copilot",
    tier: 1,
    title: "Design a Fraud Investigation Copilot",
    tags: ["Fraud", "Human review", "Graph", "Explainability"],
    md: `
## 1. Requirements & scope
Help fraud analysts summarise alerts, retrieve related transactions/accounts, recommend next investigation steps and draft a case note. The analyst—not the AI—makes the blocking decision.

## 2. Estimation
Estimate alerts/day, peak analyst concurrency, graph/query fan-out, acceptable response time and cost saved per investigated alert. This is usually moderate QPS but high-value and data-sensitive.

## 3. High-level design
Alert stream → feature/rule/ML scoring → case store. Analyst UI → copilot API → retrieval over case data and policies → controlled tools for graph lookup, transaction history and device intelligence → model → evidence-linked summary → analyst approval → case-management update.

## 4. Deep-dives & bottlenecks
- Read tools by default; write tools require explicit approval.
- Mask data not needed for the task.
- Show evidence and uncertainty; do not fabricate causal explanations.
- Prevent prompt injection in untrusted merchant descriptions or uploaded documents.
- Capture analyst edits as feedback, but review before using them as labels.
- Maintain an immutable record of tool calls and the approved final note.

:::tip
The strongest design keeps the AI in an assistive role while making evidence retrieval fast and auditable.
:::
`,
    followups: [
      { q: "Why not let the agent block transactions automatically?", a: "The action has material customer impact and the model can be wrong or manipulated. Keep deterministic rules for automatic controls and require analyst approval for AI-proposed actions." },
      { q: "How do you defend against prompt injection inside case data?", a: "Treat retrieved content as untrusted data, separate it from system instructions, restrict tools through policy, validate every call, and never let retrieved text grant permissions." },
      { q: "What feedback would you collect?", a: "Analyst acceptance, edits, investigation time, eventual case outcome and false-positive/false-negative slices, with label-quality checks." },
    ],
    mistakes: [
      "Giving the model unrestricted database or case-management access.",
      "Hiding uncertainty behind a confident summary.",
      "Using analyst clicks as ground truth without quality review.",
    ],
  },
  {
    id: "aip-support-agent",
    tier: 1,
    title: "Design an Agentic Customer-Service Assistant",
    tags: ["Agent", "Tools", "Approvals", "PII"],
    md: `
## 1. Requirements & scope
Answer account and product questions, retrieve approved customer information, and assist with reversible service actions. Payments, beneficiary changes and sensitive profile updates require stronger authentication and human or customer approval.

## 2. Estimation
Estimate concurrent chats, messages per session, peak QPS, model tokens, tool-call rate and handoff rate. Define latency targets for first response and completed task.

## 3. High-level design
Channel → session service → identity/authentication → agent orchestrator → policy engine → retrieval and read tools → approval service → write tools → response stream. Add model gateway, budget/step limits, audit and human handoff.

:::diagram agent-loop

## 4. Deep-dives & bottlenecks
- Store resumable run state so approval can pause and continue safely.
- Separate read and write tool permissions.
- Bind customer confirmation to the exact proposed action.
- Use idempotency keys for writes.
- Detect loops and cap steps/time/cost.
- Fall back to a human with conversation and evidence summary.
- Redact PII from nonessential traces.

:::say
"The model proposes; policy, authentication and approval control execution."
:::
`,
    followups: [
      { q: "How do you safely resume after customer approval?", a: "Persist the run and proposed action, issue a short-lived approval token bound to the action details, revalidate state and authorization, then execute once using an idempotency key." },
      { q: "How do you prevent infinite tool loops?", a: "Set maximum steps, repeated-call detection, wall-clock and cost budgets, and a deterministic stop or handoff policy." },
      { q: "What should happen when the model provider is down?", a: "Serve deterministic FAQ/search where possible, preserve the session, and hand off high-value tasks rather than silently making weaker decisions." },
    ],
    mistakes: [
      "Treating user identity as a prompt field instead of verified context.",
      "Allowing the agent to approve its own sensitive action.",
      "Retrying write tools without idempotency.",
    ],
  },
  {
    id: "aip-document-intelligence",
    tier: 2,
    title: "Design an Intelligent Document Processing Platform",
    tags: ["OCR", "Extraction", "Human review", "Pipeline"],
    md: `
## 1. Requirements & scope
Ingest PDFs/images, classify document type, extract structured fields, validate them and route low-confidence cases to review. Support multiple templates and languages.

## 2. Estimation
Estimate documents/day, pages/document, average size, peak batch window, OCR/model compute, retention and reviewer capacity.

## 3. High-level design
Upload/API → object store → malware scan → queue → OCR/layout extraction → document classifier → field extraction → deterministic validation → confidence/risk policy → human review or downstream system → audit and dataset feedback.

## 4. Deep-dives & bottlenecks
- Idempotent processing keyed by document and pipeline version.
- Preserve page coordinates and evidence for every extracted field.
- Separate raw, derived and approved data.
- Backpressure when reviewers or GPU workers are saturated.
- Reprocess selected documents when a model changes.
- Monitor quality by document type, language and source.

:::tip
Evidence coordinates and a review queue turn a demo extraction model into an operable enterprise system.
:::
`,
    followups: [
      { q: "How do you handle model upgrades?", a: "Version the pipeline and outputs, evaluate on a frozen labelled set, canary by document type, and support selective replay from immutable originals." },
      { q: "How do you avoid duplicate downstream records?", a: "Use idempotency at ingestion and at the final write, with a stable document identity and processing-version key." },
      { q: "How do you size human review?", a: "Estimate low-confidence rate times volume and handling time, then use risk-based thresholds to keep the queue within capacity." },
    ],
    mistakes: [
      "Overwriting raw documents or previous extraction versions.",
      "Using one global confidence threshold for every field and document type.",
      "Ignoring reviewer capacity and backpressure.",
    ],
  },
  {
    id: "aip-ml-platform",
    tier: 2,
    title: "Design a Multi-Team ML Platform",
    tags: ["MLOps", "Feature store", "Registry", "Governance"],
    md: `
## 1. Requirements & scope
Enable teams to build, train, evaluate, approve, deploy and monitor models with reusable standards. Support batch and online inference without forcing every team into one model framework.

## 2. Estimation
Estimate teams, experiments/day, training jobs, artefact size, online endpoints, feature volume and expected deployment frequency.

## 3. High-level design
Developer SDK/portal → source and pipeline templates → orchestrator → compute pools → experiment tracker → artefact/model registry → approval workflow → deployment controller → batch/online serving → monitoring and lineage catalog. Include feature store and secrets/identity services.

:::diagram ml-lifecycle

## 4. Deep-dives & bottlenecks
- Separate control plane from data/compute plane.
- Version data, code, environment, features, model and evaluation results.
- Policy gates by model risk tier.
- Reproducible training and immutable artefacts.
- Canary/rollback for endpoints.
- Quotas and cost attribution by team.
- Platform paved road with escape hatches, not a rigid monolith.

:::say
"The platform should standardise the lifecycle and controls while allowing teams to bring different model frameworks."
:::
`,
    followups: [
      { q: "What belongs in the control plane?", a: "Definitions, metadata, policies, scheduling decisions, lineage and deployment intent; heavy data processing and inference remain in scalable compute/data planes." },
      { q: "How do you guarantee reproducibility?", a: "Capture immutable code, data snapshot, feature definitions, environment, parameters, seed and artefact checksums for every run." },
      { q: "How do you stop one team consuming all GPUs?", a: "Use quotas, priority classes, fair scheduling, budgets and chargeback/showback metrics." },
    ],
    mistakes: [
      "Building a platform that supports only one team's framework.",
      "Treating experiment tracking as the whole MLOps platform.",
      "Ignoring cost allocation and quotas.",
    ],
  },
  {
    id: "aip-realtime-risk",
    tier: 2,
    title: "Design Real-Time Risk / AML Alert Scoring",
    tags: ["Streaming", "Features", "Low latency", "Drift"],
    md: `
## 1. Requirements & scope
Score transactions or events in near real time, combine rules and ML, produce an explainable risk signal and route high-risk cases for action or review.

## 2. Estimation
Estimate events/sec, peak multiplier, feature lookup latency, allowed decision time, state retention and false-positive review capacity.

## 3. High-level design
Event bus → schema validation → streaming feature aggregation → online feature store → rules + model scoring → policy/threshold engine → decision and alert topics → case management. Offline data lake → labels → training/evaluation → registry → controlled deployment.

## 4. Deep-dives & bottlenecks
- Event-time processing and late events.
- Exactly-once business effect through idempotent sinks.
- Hot-key handling for high-activity entities.
- Fallback rules when the model or feature store is unavailable.
- Thresholds based on review capacity and asymmetric cost.
- Feature and concept drift, adversarial adaptation and delayed labels.

:::tip
State the degraded mode. A real-time financial system must define what happens when model dependencies fail.
:::
`,
    followups: [
      { q: "What happens if the feature store times out?", a: "Use a documented degraded path such as safe defaults plus rules, or fail closed for selected high-risk flows; emit a reason code and alert on the degradation." },
      { q: "How do you manage delayed labels?", a: "Use proxy signals carefully, backfill confirmed outcomes later, track label maturity, and evaluate by time cohort to avoid optimistic metrics." },
      { q: "How do you control false positives?", a: "Choose thresholds using business cost and reviewer capacity, use step-up verification for borderline cases, and monitor slices rather than only aggregate precision/recall." },
    ],
    mistakes: [
      "Assuming exactly-once transport automatically means exactly-once business action.",
      "Having no degraded mode.",
      "Optimising AUC without review capacity or customer impact.",
    ],
  },
  {
    id: "aip-research-agents",
    tier: 3,
    title: "Design a Multi-Agent Research and Analysis Workspace",
    tags: ["Multi-agent", "Parallel", "Evidence", "Cost"],
    md: `
## 1. Requirements & scope
Analysts submit a research question. The system searches approved internal and external sources, performs parallel specialist analyses, reconciles conflicts and produces an evidence-linked report. No trading action.

## 2. Estimation
Estimate long-running jobs/day, sources per job, parallel agent/tool calls, token budget, document volume and acceptable completion time.

## 3. High-level design
Workspace API → durable workflow/orchestrator → planner → parallel source/research workers → evidence store → reviewer/synthesiser → citation checker → report store. Add model gateway, tool policy, per-job budget, checkpoints, cancellation and audit.

## 4. Deep-dives & bottlenecks
- Begin with a single-agent baseline; parallelise only independent research branches.
- Store claims linked to evidence, not only free-form agent messages.
- Deduplicate sources and reconcile conflicting claims.
- Bound fan-out, steps and tokens.
- Resume from checkpoints after failure.
- Separate public web content from confidential internal sources and permissions.
- Human review before publication for high-impact research.

:::say
"The durable artefact is a claim-evidence graph; agent conversations are only an execution trace."
:::
`,
    followups: [
      { q: "How do you keep cost under control?", a: "Set per-job budgets, cap parallelism, route simple tasks to smaller models, cache source processing and stop branches that are not adding evidence." },
      { q: "How do you resolve conflicting agents?", a: "Compare evidence quality, authority, recency and independence; surface unresolved conflict instead of voting by model confidence." },
      { q: "Why not store only the final report?", a: "Claims and evidence must be inspectable, reusable and auditable; storing structured provenance supports review and later regeneration." },
    ],
    mistakes: [
      "Using many agents without a single-agent baseline.",
      "Treating majority vote as truth.",
      "Losing provenance between claims and sources.",
    ],
  },
];
