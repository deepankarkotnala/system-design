// Assembles all content into one navigable tree and study plan.

import { CONCEPTS } from "./concepts.js";
import { PROBLEMS } from "./problems.js";
import { ML_LESSONS, BEHAVIORAL } from "./ml.js";
import { LLD_LESSONS } from "./lld.js";
import { AI_LESSONS, AI_PROBLEMS } from "./ai.js";
import { INTERVIEW_BANK } from "./interview.js";
import { FLASHCARDS, CHEATSHEETS } from "./flashcards.js";

// Tag each item with a type so the app knows how to render it.
CONCEPTS.forEach((c) => (c.type = "concept"));
PROBLEMS.forEach((p) => (p.type = "problem"));
ML_LESSONS.forEach((m) => (m.type = "concept"));
LLD_LESSONS.forEach((m) => (m.type = "concept"));
AI_LESSONS.forEach((m) => (m.type = "concept"));
AI_PROBLEMS.forEach((p) => (p.type = "problem"));
BEHAVIORAL.forEach((b) => (b.type = "concept"));
INTERVIEW_BANK.forEach((b) => (b.type = "concept"));

export {
  CONCEPTS, PROBLEMS, ML_LESSONS, LLD_LESSONS, AI_LESSONS, AI_PROBLEMS,
  BEHAVIORAL, INTERVIEW_BANK, FLASHCARDS, CHEATSHEETS,
};

// All learnable items (for progress math), excluding flashcards/cheatsheets.
export const ALL_ITEMS = [
  ...CONCEPTS,
  ...PROBLEMS,
  ...ML_LESSONS,
  ...LLD_LESSONS,
  ...AI_LESSONS,
  ...AI_PROBLEMS,
  ...BEHAVIORAL,
  ...INTERVIEW_BANK,
];
export const BY_ID = Object.fromEntries(ALL_ITEMS.map((it) => [it.id, it]));
export const TOTAL = ALL_ITEMS.length;

function groupByModule(items) {
  const modules = [];
  const seen = {};
  items.forEach((it) => {
    if (!seen[it.module]) {
      seen[it.module] = { name: it.module, items: [] };
      modules.push(seen[it.module]);
    }
    seen[it.module].items.push(it);
  });
  return modules;
}

export const TRACKS = [
  {
    key: "concepts", label: "Core Concepts", icon: "▦", route: "concepts",
    description: "Distributed-system vocabulary and building blocks.",
    modules: groupByModule(CONCEPTS), count: CONCEPTS.length,
  },
  {
    key: "problems", label: "HLD Problems", icon: "◈", route: "problems",
    description: "Classic high-level system-design walkthroughs and timed practice.",
    tiers: [1, 2, 3], items: PROBLEMS, count: PROBLEMS.length,
  },
  {
    key: "lld", label: "Python LLD", icon: "◇", route: "lld",
    description: "Practical low-level design for a senior Python AI/ML engineer.",
    modules: groupByModule(LLD_LESSONS), count: LLD_LESSONS.length,
  },
  {
    key: "ml", label: "ML System Design", icon: "◉", route: "ml",
    description: "Classical ML design: data, features, training, serving and monitoring.",
    modules: groupByModule(ML_LESSONS), count: ML_LESSONS.length,
  },
  {
    key: "ai", label: "AI, GenAI & Agents", icon: "✦", route: "ai",
    description: "Production RAG, agentic apps, evaluation, serving and banking governance.",
    modules: groupByModule(AI_LESSONS), count: AI_LESSONS.length,
  },
  {
    key: "ai-scenarios", label: "AI Scenario Designs", icon: "⬡", route: "ai-scenarios",
    description: "Senior scenario-based AI/ML designs with a 45-minute practice mode.",
    tiers: [1, 2, 3],
    tierLabels: {
      1: "Tier 1 — Must prepare",
      2: "Tier 2 — Very relevant",
      3: "Tier 3 — Senior differentiator",
    },
    items: AI_PROBLEMS, count: AI_PROBLEMS.length,
  },
  {
    key: "behavioral", label: "Behavioral & Switch", icon: "◆", route: "behavioral",
    description: "Position your experience, leadership stories and negotiation.",
    modules: groupByModule(BEHAVIORAL), count: BEHAVIORAL.length,
  },
  {
    key: "interviews", label: "Interview Question Bank", icon: "?", route: "interviews",
    description: "India, global and concept-wise questions curated from public research.",
    modules: groupByModule(INTERVIEW_BANK), count: INTERVIEW_BANK.length,
  },
];

export const TIER_LABEL = {
  1: "Tier 1 — Must know cold",
  2: "Tier 2 — Very common",
  3: "Tier 3 — Differentiators",
};

// Focused 6-week path. The full portal remains available; this selects the highest-ROI items.
export const STUDY_PLAN = [
  {
    week: "Week 1",
    title: "Core vocabulary + Python LLD essentials",
    focus: "Learn scaling, databases and the Python design depth expected at senior level.",
    items: [
      "c-apis", "c-latency", "c-estimation", "c-scaling", "c-lb", "c-stateless",
      "c-sqlnosql", "c-index", "c-replication", "c-sharding", "c-cap", "c-acid",
      "lld-relevance", "lld-python-oop", "lld-solid",
    ],
  },
  {
    week: "Week 2",
    title: "Reliability, messaging and profile-relevant LLD",
    focus: "Finish core building blocks and practise inference, features, tools and jobs in Python.",
    items: [
      "c-cache", "c-eviction", "c-cdn", "c-stampede", "c-queue", "c-backpressure",
      "c-eventdriven", "c-ratelimit", "c-idempotency", "c-circuit", "c-monitoring",
      "lld-inference-gateway", "lld-feature-store", "lld-agent-tools", "lld-scheduler", "lld-quality",
    ],
  },
  {
    week: "Week 3",
    title: "HLD fundamentals — make the framework automatic",
    focus: "Read each walkthrough, then redo it in Practice Mode with the timer.",
    items: ["p-urlshortener", "p-ratelimiter", "p-twitter", "p-chat", "p-notifications", "p-kvstore", "p-crawler"],
  },
  {
    week: "Week 4",
    title: "ML system design + AI architecture",
    focus: "Connect your ML background to production, RAG, agents, serving and evaluation.",
    items: [
      "ml-framework", "ml-recsys", "ml-search", "ml-fraud", "ml-serving",
      "ai-framework", "ai-rag-production", "ai-agentic", "ai-model-gateway", "ai-evals-observability", "ai-bank-governance",
    ],
  },
  {
    week: "Week 5",
    title: "Scenario-based senior design mocks",
    focus: "Do timed designs for banking, GenAI, agentic and ML-platform scenarios.",
    items: [
      "aip-bank-rag", "aip-fraud-copilot", "aip-support-agent", "aip-document-intelligence",
      "aip-ml-platform", "aip-realtime-risk", "aip-research-agents",
    ],
  },
  {
    week: "Week 6",
    title: "India + global question bank, leadership and reruns",
    focus: "Use questions as mocks, revisit weak concepts and sharpen senior/leadership stories.",
    items: [
      "iq-how-to-use", "iq-india", "iq-global", "iq-hld-concepts", "iq-lld-python",
      "iq-ml-concepts", "iq-genai-agentic", "iq-leadership",
      "b-story", "b-star", "b-questions", "b-negotiation",
    ],
  },
];
