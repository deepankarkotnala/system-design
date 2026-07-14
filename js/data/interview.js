// Web-researched, curated question bank. Public reports are directional, not guarantees.

export const INTERVIEW_BANK = [
  {
    id: "iq-how-to-use",
    module: "G1. Start Here",
    title: "How to Use This Question Bank for a 9-Year Profile",
    read: 7,
    md: `
This section is deliberately placed at the end: learn the concepts first, then use these questions for mocks and gap-finding.

## Your likely target level
Senior AI/ML Engineer, Lead Engineer, Applied AI/ML Lead, AI Platform Engineer, ML Platform Engineer, GenAI Engineer, or an equivalent Associate/VP/Director title depending on the company.

## What interviewers should hear from you
- strong Python and practical software engineering
- end-to-end ownership, not only modelling
- HLD plus enough Python LLD to lead implementation
- data, MLOps, serving, observability and incident handling
- GenAI/RAG/agent design with safety and governance
- business and risk judgment for financial services
- mentoring, stakeholder management and delivery trade-offs

## How to practise
1. Pick one scenario question.
2. Spend 5 minutes clarifying and structuring.
3. Spend 25 minutes on architecture and trade-offs.
4. Spend 10 minutes on failures, security, observability and cost.
5. Spend 5 minutes summarising decisions and alternatives.

## Question labels
- **Must:** prepare a crisp answer.
- **Likely:** common across senior loops.
- **Differentiator:** helps with higher-seniority and higher-compensation roles.

:::note
The lists are curated from current role descriptions, public interview reports and established interview-preparation sources. No public list can guarantee the exact questions used by a company or team.
:::
`,
    quiz: [
      { q: "What is the purpose of this section?", options: ["Replace learning", "Mocks and gap-finding after concepts", "Memorise answers word for word"], answer: 1 },
      { q: "What should a 9-year answer include?", options: ["Only algorithms", "Architecture, delivery, operations and leadership", "Only model names"], answer: 1 },
    ],
  },
  {
    id: "iq-india",
    module: "G2. India Interview Questions",
    title: "India: Senior AI/ML and Banking Interview Questions",
    read: 16,
    md: `
Public India interview reports and current roles commonly combine coding/DSA, project depth, Python/SQL, CS fundamentals, HLD/LLD, ML production and behavioural judgment. The exact mix varies by team.

## Python, coding and review
1. **Must:** Implement an LRU cache or TTL cache in Python. Explain complexity and thread safety.
2. **Must:** Given transactions, find duplicates or suspicious velocity patterns efficiently.
3. **Must:** Review code that retries every exception. What would you change?
4. **Likely:** Design a producer-consumer pipeline with bounded queues and graceful shutdown.
5. **Likely:** Explain generators, iterators, decorators, context managers and when they help production code.
6. **Likely:** Threading vs multiprocessing vs asyncio for data and inference workloads.
7. **Differentiator:** How would you package, test and release a shared Python ML library used by many teams?

## SQL and data
1. **Must:** Find top-N or rolling metrics by customer with window functions.
2. **Must:** Diagnose a slow join over large transaction tables.
3. **Likely:** Design an incremental pipeline and handle late or duplicate events.
4. **Likely:** Explain partitioning, indexing and data-skew trade-offs.
5. **Differentiator:** How would you enforce data quality, lineage and replay in a regulated environment?

## HLD and LLD
1. **Must:** Design a flash-sale or high-traffic event system; cover happy and unhappy paths.
2. **Must:** Design a payment or transaction-processing workflow with idempotency.
3. **Must:** Design a notification or alerting platform.
4. **Likely:** Design a logging/metrics platform.
5. **Likely:** Design an inference gateway or model-serving API.
6. **Likely:** LLD a job scheduler, rate limiter, cache, feature-store client or agent tool executor.
7. **Differentiator:** Design multi-region recovery and explain RTO/RPO, reconciliation and audit.

## ML, GenAI and banking
1. **Must:** Walk through one production ML project end to end. What failed after launch?
2. **Must:** Design fraud/AML or risk scoring with delayed labels and class imbalance.
3. **Must:** Design secure RAG over internal bank documents.
4. **Likely:** Explain training-serving skew, drift and feature freshness.
5. **Likely:** How do you evaluate an LLM or agent before release?
6. **Likely:** How do you stop prompt injection and data leakage?
7. **Differentiator:** Design an approval workflow for an agent that can perform a sensitive action.
8. **Differentiator:** How would you prove lineage from a customer-impacting decision to data, model, prompt and policy versions?

## Resume and leadership
1. Why did you choose this design and what would you change now?
2. Tell me about a production incident you owned.
3. How did you disagree with a senior stakeholder?
4. How do you mentor engineers and review ML-system designs?
5. How do you prioritise latency, accuracy, risk and delivery time?
6. Why this bank and why this role now?

:::tip
India loops often go deep into whatever is written on your resume. Prepare architecture, code, data, model, metrics, failures and your exact contribution for each major project.
:::

## Public research signals
- JPMC public reports include coding/code review, HLD and situational rounds.
- Morgan Stanley public reports frequently mention CS fundamentals, system design, resume depth, testing and Python role questions.
- Bank of America reports show coding, projects, fundamentals and behavioural evaluation; current senior roles emphasise architecture, risk, data and delivery.
`,
    quiz: [
      { q: "What is especially important for India interviews?", options: ["Knowing every framework", "Deep command of resume projects plus coding and fundamentals", "Ignoring SQL"], answer: 1 },
      { q: "What should a flash-sale design include?", options: ["Only happy path", "Happy/unhappy paths, overload and recovery", "Only a database name"], answer: 1 },
    ],
  },
  {
    id: "iq-global",
    module: "G3. Global Interview Questions",
    title: "Global: Senior AI/ML System Design Questions",
    read: 16,
    md: `
Global senior loops tend to test end-to-end judgment: product framing, scale, ML/AI quality, software architecture, experimentation, operations and cross-team leadership. Coding remains relevant, but design trade-offs often carry more weight at senior levels.

## Product and problem framing
1. **Must:** How do you decide whether a problem needs ML, an LLM, rules or ordinary software?
2. **Must:** Define success metrics for a recommendation, fraud, search or GenAI product.
3. **Likely:** How do you estimate the value and cost of false positives and false negatives?
4. **Differentiator:** How would you de-risk a vague AI idea before committing a platform team?

## ML system design
1. **Must:** Design a recommendation or ranking system at scale.
2. **Must:** Design real-time fraud/abuse detection.
3. **Must:** Design search ranking with offline and online evaluation.
4. **Likely:** Design a feature platform for many teams.
5. **Likely:** Design continuous training and safe model rollout.
6. **Likely:** Handle delayed labels, feedback loops and adversarial drift.
7. **Differentiator:** Design a globally distributed inference platform with data-residency constraints.

## GenAI and agentic design
1. **Must:** Design enterprise RAG with permissions, citations and freshness.
2. **Must:** Design an agent that uses tools and requires approvals.
3. **Likely:** Design a model gateway that optimises quality, latency and cost.
4. **Likely:** Design evaluation for an AI assistant without a perfect ground truth.
5. **Likely:** Design memory and context for a long-running assistant.
6. **Differentiator:** Decide when multi-agent architecture is justified and design conflict resolution.
7. **Differentiator:** Design safe recovery from partial tool execution.

## Production and platform
1. How do you debug an offline-online metric gap?
2. What do you monitor beyond latency and error rate?
3. How do you perform shadow, canary and rollback for model changes?
4. How do you reduce inference cost without silently reducing quality?
5. How do you version code, data, prompts, features, models and evaluation sets?
6. What is your degraded mode when a model, feature store or vector index fails?
7. How do you design for tenant isolation and regional data boundaries?

## Leadership and influence
1. Tell me about a technical strategy you set across teams.
2. How did you simplify an over-engineered platform?
3. How do you make build-versus-buy decisions?
4. Describe a time you changed direction after new evidence.
5. How do you handle a model-risk, privacy or security disagreement?
6. How do you measure whether a platform is helping product teams?

:::tip
For global senior interviews, finish each design with ownership: rollout, on-call, incident response, cost, governance and how teams will use the system.
:::
`,
    quiz: [
      { q: "What often carries more weight at senior global levels?", options: ["Only syntax", "End-to-end judgment and trade-offs", "Memorised vendor services"], answer: 1 },
      { q: "How should a design finish?", options: ["At the model choice", "With rollout, operations, risk and ownership", "With a logo"], answer: 1 },
    ],
  },
  {
    id: "iq-hld-concepts",
    module: "G4. Questions by System Design Concept",
    title: "HLD Questions by Concept",
    read: 17,
    md: `
Use this page to find weak concepts quickly.

## Scale and estimation
- Estimate QPS, storage, bandwidth and peak capacity for your design.
- What changes if traffic grows 10x?
- Which component saturates first and how would you know?
- How do you apply admission control and graceful degradation?

## APIs and service boundaries
- REST vs gRPC vs asynchronous messaging for this flow?
- How do you version an API used by many clients?
- How do you handle long-running and streaming operations?
- Where should idempotency be enforced?

## Databases and consistency
- SQL vs key-value vs document vs graph vs vector store?
- What is the partition key and what creates hot partitions?
- Strong vs eventual consistency for each operation?
- How do you handle schema evolution and backfills?
- How do you reconcile after a partial multi-service failure?

## Caching
- What is cached, where and for how long?
- Cache-aside vs write-through?
- How do you prevent stampede, stale reads and hot keys?
- Can this response be shared across users or entitlements?

## Messaging and streaming
- Queue vs pub/sub vs event stream?
- At-most-once, at-least-once and exactly-once business effect?
- How do you handle duplicate, late and out-of-order events?
- What is the dead-letter and replay strategy?
- How do you apply backpressure?

## Reliability
- Timeouts, retries, circuit breakers and bulkheads: where and why?
- What is the degraded mode?
- How do you remove a single point of failure?
- Define RTO, RPO, backup and restore testing.
- How do you roll back a bad deployment or model?

## Security and governance
- Authentication vs authorization?
- How do you enforce least privilege and tenant isolation?
- What data is encrypted, masked, tokenised or not logged?
- What audit and lineage must be retained?
- How do you handle regional data residency?

## Observability and cost
- What are the golden signals and business signals?
- Which trace context crosses asynchronous boundaries?
- How do you set SLOs and error budgets?
- What is the unit cost per request, prediction or successful task?
- How do you find noisy neighbours?
`,
    quiz: [
      { q: "What is stronger than saying exactly-once delivery?", options: ["Exactly-once business effect using idempotency", "More partitions", "A larger message"], answer: 0 },
      { q: "What should every system define?", options: ["A degraded mode", "A specific cloud vendor", "A mobile app"], answer: 0 },
    ],
  },
  {
    id: "iq-lld-python",
    module: "G4. Questions by System Design Concept",
    title: "Python LLD and Code-Review Questions",
    read: 15,
    md: `
## Core design prompts
1. Design a model inference client with provider fallback.
2. Design a feature-store SDK.
3. Design an experiment tracker.
4. Design an agent tool registry with approvals.
5. Design a job scheduler with retries and dependencies.
6. Design a TTL cache with pluggable eviction.
7. Design a notification workflow.
8. Design a rate limiter.
9. Design a document-processing pipeline.
10. Design an audit logger that cannot block the main request.

## Questions interviewers ask while you design
- Which classes are entities, services, policies and adapters?
- What changes often and deserves an interface?
- Why composition rather than inheritance?
- How do you validate and type inputs?
- Which errors are retryable?
- How do you keep writes idempotent?
- What state transitions are legal?
- How do you test without calling real vendors?
- How does the design behave with concurrent callers?
- What would you simplify for version one?

## Python depth
- ABC vs Protocol and duck typing
- dataclass, frozen objects and enums
- iterators/generators for streaming
- context managers for resources
- async cancellation and timeouts
- threads, processes and the GIL
- dependency injection without a heavy framework
- packaging, semantic versioning and backwards compatibility

## Code-review scenarios
1. A broad exception handler retries indefinitely.
2. A global dictionary is mutated by many threads.
3. An async endpoint performs CPU-heavy inference.
4. A model client logs prompts containing customer data.
5. A write tool is retried after a timeout with no idempotency key.
6. Business logic imports a vendor SDK everywhere.
7. Tests mock internal methods instead of observable behaviour.
8. A state machine allows any status to move to any other status.

:::say
"I will write the smallest code that demonstrates the contracts and difficult behaviour, then discuss extensions instead of coding every class."
:::
`,
    quiz: [
      { q: "What should deserve an interface?", options: ["Every class", "A dependency or policy likely to vary", "Only data objects"], answer: 1 },
      { q: "What is a strong code-review concern?", options: ["Unlimited retry of broad exceptions", "Using type hints", "Small functions"], answer: 0 },
    ],
  },
  {
    id: "iq-ml-concepts",
    module: "G5. AI/ML Questions by Concept",
    title: "ML and MLOps Questions by Concept",
    read: 17,
    md: `
## Data and labels
- How are labels created and when do they mature?
- How do you detect leakage and train/serve skew?
- How do you handle imbalance, bias and missing values?
- How do you make historical features point-in-time correct?
- How do you version datasets and reproduce a run?

## Features and models
- What is the baseline and why is ML better?
- How do you choose a model under latency and explainability constraints?
- How do you prevent feedback loops?
- How do you calibrate probabilities and thresholds?
- When would you use graph, sequence or embedding features?

## Training platform
- Batch vs streaming data preparation?
- How do you orchestrate dependencies and retries?
- How do you isolate experiments and manage compute quotas?
- What artefacts and metadata are registered?
- How do you support distributed training and checkpoint recovery?

## Serving
- Batch, online, streaming or hybrid inference?
- How do you manage feature freshness?
- How do you autoscale and protect an endpoint under overload?
- How do you route among model versions?
- What is the fallback when the model is unavailable?

## Evaluation and rollout
- Offline metrics vs business metrics?
- How do you create representative slices?
- Shadow vs canary vs A/B test?
- How do you detect drift before labels arrive?
- What triggers rollback or retraining?

## Monitoring and incidents
- Data drift vs concept drift?
- How do you debug a sudden precision drop?
- What if latency is fine but business outcome degrades?
- How do you manage delayed ground truth?
- What does the on-call runbook contain?

## Responsible ML
- Explainability for whom and for what decision?
- How do you test fairness across relevant groups?
- How do you document model limitations?
- What requires human review?
- How do you retire a model and preserve evidence?
`,
    quiz: [
      { q: "What prevents future-data leakage in feature joins?", options: ["Point-in-time correctness", "Round robin", "A bigger cache"], answer: 0 },
      { q: "What should trigger rollout decisions?", options: ["Offline quality plus online business and safety signals", "Only training loss", "Only model size"], answer: 0 },
    ],
  },
  {
    id: "iq-genai-agentic",
    module: "G5. AI/ML Questions by Concept",
    title: "GenAI, RAG and Agentic Interview Questions",
    read: 18,
    md: `
## RAG
1. How do you choose chunking and overlap?
2. Vector, lexical or hybrid retrieval?
3. Where do permissions and metadata filters run?
4. When is reranking worth the latency?
5. How do you handle stale, duplicated or conflicting documents?
6. How do you evaluate retrieval separately from generation?
7. How do you verify citations and groundedness?
8. How do you cache safely for private data?

## Prompting and model choice
1. When is prompting enough, and when do you fine-tune?
2. How do you version prompts and model parameters?
3. How do you route tasks among models?
4. How do you control context length and cost?
5. How do you handle structured output failures?
6. How do you make output deterministic enough for workflows?

## Agents and tools
1. When should this be an agent rather than deterministic code?
2. How does the tool schema reduce errors?
3. Who authorizes a tool call?
4. Which actions require human approval?
5. How do you resume a paused run?
6. How do you make write tools idempotent?
7. How do you prevent loops and runaway cost?
8. How do you handle partial tool success?
9. How do you defend against prompt injection from tool or retrieved content?

## Multi-agent
1. What measurable benefit justifies multiple agents?
2. Sequential, parallel, handoff or supervisor pattern?
3. Who owns final synthesis?
4. How are conflicts resolved using evidence?
5. How do permissions differ by agent?
6. How do you trace and replay the full run?

## Evals and safety
1. What is the golden dataset and who owns it?
2. Which checks are deterministic, model-graded or human-reviewed?
3. How do you measure refusal quality and false refusals?
4. How do you red-team data exfiltration and unsafe tool use?
5. What is the kill switch and incident response?
6. How do you monitor quality before ground truth arrives?

:::tip
The strongest agent answer separates model reasoning from deterministic policy, authorization, approvals and audit.
:::
`,
    quiz: [
      { q: "Who should authorize an agent tool?", options: ["The model itself", "A deterministic policy and identity layer", "The vector store"], answer: 1 },
      { q: "How should conflicting agents be resolved?", options: ["Majority vote only", "Evidence quality, authority and recency", "Longest answer wins"], answer: 1 },
    ],
  },
  {
    id: "iq-leadership",
    module: "G6. Seniority, Behavioural and Offer",
    title: "Leadership, Banking Judgment and Offer Questions",
    read: 15,
    md: `
At 9 years, a strong technical answer is necessary but not sufficient. Prepare stories that show scope, judgment and influence.

## STAR stories to prepare
1. A production incident you led through diagnosis, communication and prevention.
2. A system you scaled or simplified.
3. A model that performed well offline but failed or changed online.
4. A disagreement on architecture, risk or delivery.
5. A cross-team dependency you unblocked.
6. A junior engineer you mentored.
7. A project where you changed direction after evidence.
8. A security, privacy or compliance risk you identified.
9. A costly design you made more efficient.
10. A project with ambiguous requirements and measurable outcome.

## Senior questions
- What technical area do you own today?
- How do you review architecture without becoming a bottleneck?
- How do you balance speed and control in a bank?
- How do you influence product, risk, security and platform teams?
- How do you decide build versus buy?
- How do you communicate a model limitation to executives?
- How do you define success for an internal platform?
- What would your first 90 days look like?

## Company-fit preparation
For each target company, prepare:
- why its business and technology problems interest you
- two relevant AI/ML or platform use cases
- how your experience maps to the posted role
- questions about team mandate, production ownership, architecture scope and promotion level

## Compensation positioning
Focus first on level and scope. Demonstrate that you can own a production AI system, influence multiple teams and operate in a regulated environment. Ask for the complete compensation structure: fixed pay, variable/bonus, joining or retention components, benefits and review cycle.

## Questions to ask the interviewer
1. What system and business outcome will this role own?
2. How much is hands-on engineering versus architecture and coordination?
3. What are the hardest production or governance problems today?
4. How are model, platform and product responsibilities divided?
5. What distinguishes strong performance at this level?
6. What is the on-call and incident ownership model?

:::avoid
Do not anchor your value only to years of experience. Anchor it to scope, systems owned, measurable outcomes and leadership behaviour.
:::
`,
    quiz: [
      { q: "What should compensation positioning start with?", options: ["Only current salary", "Level, scope and demonstrated ownership", "A random number"], answer: 1 },
      { q: "What makes a strong STAR story?", options: ["Only team achievements", "Your decisions, actions, trade-offs and measurable result", "A long project description"], answer: 1 },
    ],
  },
  {
    id: "iq-research-sources",
    module: "G7. Research Notes",
    title: "Research Sources and How the Questions Were Curated",
    read: 8,
    md: `
The bank is built from three kinds of public evidence:

## Current role expectations
- Bank of America Principal Engineer, GenAI: agentic solutions, multi-tier/microservices architecture, advanced Python OOP, REST APIs, databases, messaging, scalability and availability.
- JPMorgan Applied AI/ML and Python roles: software-engineering fundamentals, Python, ML frameworks, prompt/chatbot applications and structured/unstructured data pipelines.
- Morgan Stanley India GenAI roles: Python engineering, GenAI solutions, agents and enterprise risk use cases.

## Public interview reports
- JPMC reports include coding, code review, high-level design for heavy traffic, happy/unhappy paths and situational rounds.
- Morgan Stanley reports include CS fundamentals, LRU/system design, resume depth, testing and Python-role questions.
- Bank of America India reports include coding, project/fundamental discussions and behavioural evaluation.

## Production architecture guidance
- Google Cloud architecture guidance for MLOps and production ML lifecycles.
- OpenAI guidance for tools, guardrails, tracing and agent orchestration.
- Microsoft architecture guidance for sequential, concurrent, handoff and supervisor multi-agent patterns.
- NIST AI Risk Management Framework and GenAI profile for trustworthy AI risk controls.

## Important limitation
Public interview experiences are self-reported, uneven and may describe different levels or teams. Therefore the portal does **not** claim that a named company will ask a particular question. It uses recurring patterns to create a role-relevant practice set.

## Source links
- [Bank of America Principal Engineer — GenAI Team](https://careers.bankofamerica.com/en-us/job-detail/26009617/principal-engineer-genai-team-new-york-new-york-united-states-esomprank-y7olet9jsk-14)
- [JPMorgan Applied AI/ML Lead](https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001/job/210615720)
- [Morgan Stanley Python GenAI VP role](https://morganstanley.eightfold.ai/careers/job/549796712012-python-gen-ai-developer-vice-president-software-engineering-mumbai-maharashtra-india)
- [JPMC India interview report: code review and HLD](https://leetcode.com/discuss/post/6830133/jpmc-sde-2-interview-exp-by-no_one19-2pp7/)
- [Morgan Stanley interview preparation reports](https://www.geeksforgeeks.org/interview-experiences/morgan-stanley-interview-preparation/)
- [Bank of America interview reports](https://www.geeksforgeeks.org/interview-experiences/bank-of-america-interview-experience/)
- [Google Cloud AI/ML Architecture Center](https://docs.cloud.google.com/architecture/ai-ml)
- [OpenAI practical guide to building agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)
- [Microsoft AI agent orchestration patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)
`,
    quiz: [
      { q: "Why are company-specific questions not guaranteed?", options: ["Teams, levels and self-reported experiences vary", "The portal has no questions", "System design never changes"], answer: 0 },
      { q: "How were questions selected?", options: ["Randomly", "Recurring role and interview signals plus production guidance", "Only one blog"], answer: 1 },
    ],
  },
];
