// Python-first low-level design for senior AI/ML engineers.
// Intentionally practical: interfaces, boundaries, testing, concurrency and extensibility.

export const LLD_LESSONS = [
  {
    id: "lld-relevance",
    module: "D1. LLD for Your Profile",
    title: "Is LLD Relevant for a Senior AI/ML Engineer?",
    read: 7,
    md: `
Yes — but you do **not** need a giant Java design-pattern course.

For a 9-year AI/ML profile, LLD is used to check whether you can turn an architecture into maintainable production code. Expect questions around:

- clean Python classes and interfaces
- API and service boundaries
- extensibility when models, providers or tools change
- retries, timeouts, idempotency and error handling
- concurrency, testing and observability
- explaining trade-offs without over-engineering

:::diagram lld

## Your target depth
You should be able to design a small component in 30–40 minutes, explain the class responsibilities, write a few important methods in Python, and show how the design changes when requirements grow.

## High-value LLD problems for you
1. Model inference gateway
2. Feature-store client
3. Agent tool registry and executor
4. Experiment tracker
5. Batch job scheduler
6. Notification or approval workflow
7. Cache with TTL and eviction
8. Rate limiter

:::say
"I will keep the first version small, define stable interfaces around changing dependencies, and add patterns only where a concrete requirement needs them."
:::

:::avoid
Do not spend weeks memorising every Gang of Four pattern. Interviewers care more about readable boundaries, failure handling and your reasoning.
:::
`,
    quiz: [
      { q: "For this profile, what is the best LLD focus?", options: ["Memorise every Java pattern", "Python interfaces, boundaries, failures and testability", "Only database schemas"], answer: 1 },
      { q: "What is a strong senior-level signal?", options: ["Many classes", "A small design that evolves cleanly", "Using inheritance everywhere"], answer: 1 },
    ],
  },
  {
    id: "lld-python-oop",
    module: "D1. LLD for Your Profile",
    title: "Python OOP You Actually Need",
    read: 10,
    md: `
Python is fully acceptable for LLD. Use its strengths instead of writing Java in Python.

## Core tools
- **dataclass** for simple data objects
- **ABC** or **Protocol** for stable interfaces
- composition over deep inheritance
- dependency injection through constructors
- enums for controlled states
- custom exceptions for meaningful failures
- context managers for resources
- type hints to make contracts visible

## A clean answer shape
1. Identify the main use cases.
2. Name the core entities and services.
3. Define the interfaces that may vary.
4. Show one happy flow and two failure flows.
5. Add concurrency and persistence only where needed.

## Python-specific talking points
- Duck typing is useful, but explicit protocols improve large-team readability.
- Keep domain logic independent of frameworks such as FastAPI, Django or a particular vector database.
- Prefer immutable request/result objects when practical.
- Use async only for I/O-bound concurrency; explain that CPU-heavy model work belongs in workers or separate inference services.

:::tip
In an interview, a concise typed interface plus two concrete implementations is usually stronger than a large class diagram.
:::
`,
    code: {
      statement: "Implement a provider-neutral model router. It should use a small interface, choose the requested provider, and return a response without coupling callers to provider classes.",
      fn: "run_demo",
      starter: `from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class ModelRequest:
    prompt: str
    provider: str = "primary"

class ModelProvider(Protocol):
    def generate(self, request: ModelRequest) -> str:
        ...

class PrimaryProvider:
    def generate(self, request: ModelRequest) -> str:
        return f"primary:{request.prompt}"

class BackupProvider:
    def generate(self, request: ModelRequest) -> str:
        return f"backup:{request.prompt}"

class ModelRouter:
    def __init__(self, providers: dict[str, ModelProvider]):
        self.providers = providers

    def generate(self, request: ModelRequest) -> str:
        provider = self.providers.get(request.provider)
        if provider is None:
            raise ValueError("unknown provider")
        return provider.generate(request)

def run_demo():
    router = ModelRouter({
        "primary": PrimaryProvider(),
        "backup": BackupProvider(),
    })
    return router.generate(ModelRequest("hello", "backup"))`,
      tests: [{ args: [], expected: "backup:hello" }],
    },
    quiz: [
      { q: "What is usually preferable in Python LLD?", options: ["Deep inheritance", "Composition and small protocols", "Global mutable state"], answer: 1 },
      { q: "When is async most useful?", options: ["I/O-bound work", "Every function", "CPU-heavy training inside the web process"], answer: 0 },
    ],
  },
  {
    id: "lld-solid",
    module: "D2. Design Principles",
    title: "SOLID Without Over-Engineering",
    read: 9,
    md: `
Use SOLID as a reasoning aid, not as a checklist that creates unnecessary classes.

| Principle | Practical Python meaning | AI/ML example |
|---|---|---|
| Single responsibility | One clear reason to change | Retrieval, prompt building and model calls are separate |
| Open/closed | Add a provider without rewriting callers | New embedding provider behind an interface |
| Liskov substitution | Implementations honour the same contract | Local and remote model clients return the same result shape |
| Interface segregation | Small capability-specific interfaces | Retriever is separate from Writer |
| Dependency inversion | Domain code depends on contracts | Evaluation service receives a repository interface |

## Patterns worth knowing
- **Strategy:** choose ranking, routing or retry policy.
- **Factory:** build providers from configuration.
- **Adapter:** wrap vendor SDKs behind your interface.
- **Observer / event:** publish model or job status changes.
- **State:** model a workflow with controlled transitions.
- **Repository:** isolate persistence from business logic.

:::say
"I am using Strategy here because the selection algorithm changes independently. I would not introduce it if there were only one stable implementation."
:::
`,
    quiz: [
      { q: "When should you introduce a pattern?", options: ["Whenever you remember its name", "When a real variation or change pressure exists", "Before understanding requirements"], answer: 1 },
      { q: "What does an adapter protect?", options: ["Your domain from vendor-specific SDK details", "The database from indexes", "The UI from CSS"], answer: 0 },
    ],
  },
  {
    id: "lld-inference-gateway",
    module: "D3. Profile-Relevant Designs",
    title: "LLD: Model Inference Gateway",
    read: 12,
    md: `
Design a Python component that accepts prediction or generation requests and routes them to one of several model providers.

:::diagram lld

## Requirements to clarify
- synchronous, streaming or batch response?
- multiple model providers or model versions?
- latency and cost budget?
- fallback allowed?
- PII, audit and approval requirements?

## Core objects
- **InferenceRequest:** input, tenant, task, latency budget, metadata
- **InferenceResult:** output, model, latency, token or compute usage
- **Provider:** stable generate or predict interface
- **RoutingPolicy:** selects a provider/model
- **Guardrail:** validates input and output
- **InferenceService:** orchestrates the flow
- **AuditSink:** records decisions without blocking the request

## Important flow
Validate → select model → enforce timeout → call provider → validate output → emit audit event → return result.

## Senior-level extensions
- circuit breaker around unhealthy providers
- idempotency for expensive requests
- streaming as an iterator or async generator
- per-tenant limits and budgets
- fallback only when the operation is safe to repeat
- metrics by model, tenant and error class

## Follow-up questions
1. How would you add a new provider without changing the service?
2. How do you prevent a fallback from doubling a side effect?
3. Where do retries belong?
4. How do you test timeouts and partial streaming failures?
`,
    quiz: [
      { q: "Which component should choose the model?", options: ["RoutingPolicy", "AuditSink", "Result object"], answer: 0 },
      { q: "Why can fallback be dangerous?", options: ["It changes CSS", "The first call may have produced a side effect", "It always reduces latency"], answer: 1 },
    ],
  },
  {
    id: "lld-feature-store",
    module: "D3. Profile-Relevant Designs",
    title: "LLD: Feature Store Client",
    read: 10,
    md: `
Design a client used by both training and online inference to retrieve consistent features.

## Core responsibilities
- resolve a named feature view and version
- fetch online features with a strict latency budget
- fetch historical point-in-time correct features for training
- validate schema and freshness
- cache safe metadata, not uncontrolled stale values
- expose metrics and meaningful errors

## Suggested interfaces
- **FeatureRegistry** for definitions and versions
- **OnlineFeatureSource** for low-latency reads
- **OfflineFeatureSource** for historical datasets
- **FeatureValidator** for schema, nulls and freshness
- **FeatureStoreClient** as the small façade used by callers

## Failure decisions
- Missing critical feature: reject, use an explicit default, or route to a baseline model.
- Stale feature: allow only within a stated tolerance.
- Store timeout: use a fallback only if its business risk is acceptable.

:::tip
Mention point-in-time correctness. It prevents training data from accidentally using future information and is a strong ML-system signal.
:::

## Follow-up questions
1. How do you prevent training-serving skew?
2. How do you version features and schemas?
3. What should be cached?
4. How do you test freshness policies?
`,
    quiz: [
      { q: "What prevents future information leaking into training data?", options: ["Point-in-time correct joins", "Round-robin routing", "A CDN"], answer: 0 },
      { q: "What is a safe fallback policy?", options: ["Silently use any old value", "Use an explicit business-approved default or baseline", "Retry forever"], answer: 1 },
    ],
  },
  {
    id: "lld-agent-tools",
    module: "D3. Profile-Relevant Designs",
    title: "LLD: Agent Tool Registry and Executor",
    read: 11,
    md: `
Design a safe way for an AI agent to discover and call tools such as search, database lookup, ticket creation or payment investigation.

:::diagram agent-loop

## Core objects
- **ToolSpec:** name, description, input schema, risk level
- **Tool:** execute interface
- **ToolRegistry:** registers and resolves tools
- **PolicyEngine:** checks user, tenant, risk and allowed action
- **ApprovalService:** pauses high-impact actions for human confirmation
- **ToolExecutor:** validates, executes with timeout, and records the outcome
- **AuditLog:** append-only record of request, decision and result

## Rules that matter
- Validate arguments before execution.
- Separate read tools from write/side-effect tools.
- Require approval for high-impact operations.
- Use idempotency keys for retryable writes.
- Return structured errors the agent can reason about.
- Redact secrets and sensitive values from traces.

## Follow-up questions
1. How do you stop prompt injection from calling a privileged tool?
2. How do you resume after human approval?
3. How do you make a write tool safe to retry?
4. How do you test policy rules independently from the LLM?
`,
    code: {
      statement: "Implement a minimal tool registry that rejects duplicate tools and executes a registered tool by name.",
      fn: "run_demo",
      starter: `from typing import Callable, Any

class ToolRegistry:
    def __init__(self):
        self._tools: dict[str, Callable[..., Any]] = {}

    def register(self, name: str, fn: Callable[..., Any]) -> None:
        if not name or name in self._tools:
            raise ValueError("invalid or duplicate tool")
        self._tools[name] = fn

    def execute(self, name: str, **kwargs: Any) -> Any:
        fn = self._tools.get(name)
        if fn is None:
            raise KeyError(name)
        return fn(**kwargs)

def run_demo():
    registry = ToolRegistry()
    registry.register("add", lambda a, b: a + b)
    return registry.execute("add", a=2, b=3)`,
      tests: [{ args: [], expected: 5 }],
    },
    quiz: [
      { q: "Which tools need the strongest controls?", options: ["Side-effecting write tools", "Pure formatting tools", "Static labels"], answer: 0 },
      { q: "What should be independent of the LLM?", options: ["Authorization and policy checks", "Every natural-language explanation", "Token streaming"], answer: 0 },
    ],
  },
  {
    id: "lld-scheduler",
    module: "D3. Profile-Relevant Designs",
    title: "LLD: ML Job Scheduler and Pipeline",
    read: 11,
    md: `
Design a scheduler for feature jobs, training, evaluation and deployment tasks.

## Main entities
- **JobDefinition:** command, resources, retry policy, timeout
- **Run:** one execution with status and timestamps
- **DependencyGraph:** validates a DAG and finds runnable tasks
- **Scheduler:** decides what can start
- **Executor:** submits work to local, container or cloud workers
- **RunRepository:** persists state
- **EventPublisher:** emits status changes

## State machine
Created → Queued → Running → Succeeded or Failed → Retrying or Terminal.

Only allow valid transitions. Persist the transition before publishing an event, or use an outbox pattern so state and events do not disagree.

## Senior-level discussion
- leader election so only one scheduler makes decisions
- leases and heartbeats for worker failure
- idempotent task execution
- exponential backoff and retry budgets
- resource-aware scheduling
- cancellation and partial DAG reruns
- immutable artefact and model versions

:::tip
A clear state machine and failure recovery are more important than drawing many classes.
:::
`,
    quiz: [
      { q: "What prevents two schedulers from assigning the same work?", options: ["Leader election or an atomic lease", "A larger UI", "More inheritance"], answer: 0 },
      { q: "Why use an outbox pattern?", options: ["Keep state changes and emitted events consistent", "Compress models", "Create embeddings"], answer: 0 },
    ],
  },
  {
    id: "lld-quality",
    module: "D4. Concurrency, Testing and Review",
    title: "Concurrency, Testing and Code Review Signals",
    read: 10,
    md: `
Senior interviews often turn a design into a code-review discussion.

## Concurrency
- Protect shared mutable state with a lock or avoid sharing it.
- Use queues to decouple producers and consumers.
- Use async for many waiting I/O operations.
- Use processes, native model servers or distributed workers for CPU/GPU-heavy work.
- Make operations idempotent before adding retries.

## Tests worth naming
- unit tests for policies and state transitions
- contract tests for provider adapters
- integration tests for database, queue and cache boundaries
- property tests for invariants
- load tests for latency and saturation
- fault tests for timeouts, duplicate events and partial failures

## Code review checklist
1. Is the responsibility clear?
2. Are inputs and outputs typed and validated?
3. Are errors specific and observable?
4. Are retries bounded and safe?
5. Is sensitive data protected?
6. Can changing a vendor or model be isolated?
7. Are tests checking behaviour, not implementation details?

## Practice prompts
- Review an inference client that retries all exceptions five times.
- Review an async endpoint that performs CPU-heavy inference directly.
- Review a singleton feature cache shared by threads.
- Review an agent tool that logs full customer records.
`,
    quiz: [
      { q: "What must come before retries?", options: ["Idempotency and bounded policy", "More threads", "A factory class"], answer: 0 },
      { q: "Where should CPU-heavy inference run?", options: ["Directly in every async web handler", "A dedicated worker or inference service", "Inside the browser"], answer: 1 },
    ],
  },
];
