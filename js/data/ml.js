// Track C — ML System Design (the DS/ML candidate's edge) + a short behavioral track.
// Framed the interview way: leverage existing ML knowledge, learn the "systems" wrapper.

export const ML_LESSONS = [
  {
    id: "ml-framework",
    module: "C. ML System Design",
    title: "The ML System Design Framework",
    read: 12,
    md: `
ML system design interviews have their **own framework** — different from generic HLD. Memorize these steps and walk through them out loud every time.

## The 7 steps
1. **Clarify the problem & framing.** What are we predicting? Is it classification, regression, ranking, recommendation? What's the business goal? What does "good" mean?
2. **Define success metrics.** Two kinds: **offline** (AUC, precision/recall, NDCG) to pick models, and **online** (click-through rate, watch time, revenue) measured via **A/B tests**. Say both.
3. **Data.** Where does training data come from? Labels? Volume? How do you handle imbalance, bias, missing data?
4. **Features.** What signals? User features, item features, context (time/device), interaction history. Mention a **feature store** for consistency between training and serving.
5. **Model.** Start simple (logistic regression / gradient-boosted trees) as a **baseline**, then justify going deeper (neural nets) only if needed. Interviewers love a baseline-first mindset.
6. **Training pipeline.** Offline batch training, retraining frequency, validation, versioning.
7. **Serving + monitoring.** Batch vs real-time inference, latency budget, and **monitoring for drift** (the model silently getting worse as the world changes).

:::tip
Your DS/ML background is a huge advantage here — you already know steps 3–6. Interviewers switching you into this are testing steps 1, 2, and 7 (**framing, metrics, and production serving/monitoring**). Over-prepare those.
:::

:::say
"Let me start by framing the prediction task and success metrics — both an offline metric to select the model and an online metric we'd validate with an A/B test — then talk data, features, model, and serving."
:::
`,
    quiz: [
      { q: "In ML system design, you should mention which TWO kinds of metrics?", options: ["Only accuracy", "Offline (e.g. AUC) and online (e.g. CTR via A/B test)", "CPU and memory"], answer: 1 },
      { q: "What model do interviewers like you to propose first?", options: ["The biggest neural network", "A simple baseline (logistic regression / GBDT), then justify complexity", "Whatever is trendiest"], answer: 1 },
    ],
  },
  {
    id: "ml-recsys",
    module: "C. ML System Design",
    title: "Design a Recommendation System",
    read: 12,
    md: `
The **#1** ML system design question (feeds, "you may also like", Netflix, Spotify). Learn this pattern cold.

## Framing
Given a user, rank items by how likely the user is to engage. Success: online engagement (clicks, watch time, purchases) via A/B test; offline: ranking metrics (NDCG, recall@k).

## The two-stage architecture (the key idea)
You can't score millions of items per user in real time. Split it:
1. **Candidate generation (retrieval):** cheaply narrow millions → a few hundred candidates. Techniques: **collaborative filtering**, **embeddings + approximate nearest neighbor (ANN)** search in a **vector database**, popularity, recent items.
2. **Ranking:** a heavier model scores those few hundred precisely using rich features (user history, item features, context) → final ordered list.

## Features
User (history, demographics), item (category, popularity, embeddings), context (time, device), and interaction/cross features.

## Serving
- Precompute user/item embeddings in batch; do ANN retrieval + real-time ranking at request time within a latency budget.
- **Feature store** ensures the same features are used in training and serving (prevents training/serving skew).

## Monitoring
- Watch online metrics + **drift** (distribution of inputs/outputs changing). Retrain regularly. Guard against **feedback loops** (recommending only popular items makes them more popular).

:::tip
The phrase "**two-stage: candidate generation then ranking**" is the single most important thing to say. It shows you understand recsys at scale, not just "train a model."
:::

:::say
"I'll use a two-stage design: cheap retrieval (embeddings + ANN in a vector DB) to get a few hundred candidates, then a richer ranking model. A feature store keeps training and serving consistent, and I'll monitor for drift and feedback loops."
:::
`,
    quiz: [
      { q: "Why use a two-stage (retrieval + ranking) recsys architecture?", options: ["It's simpler to code", "You can't score millions of items in real time, so retrieve a few hundred cheaply, then rank precisely", "Rankers can't use features"], answer: 1 },
      { q: "A feature store primarily prevents…", options: ["Slow databases", "Training/serving skew (same features in both)", "Model overfitting"], answer: 1 },
    ],
  },
  {
    id: "ml-search",
    module: "C. ML System Design",
    title: "Design Search Ranking",
    read: 9,
    md: `
Given a query, return the most relevant results, best first (web search, product search, in-app search).

## Framing
Rank documents/items by relevance to the query + user context. Offline: NDCG, MRR. Online: click-through, conversions.

## Architecture (mirrors recsys: retrieve then rank)
1. **Retrieval:** get candidate documents fast. Classic **inverted index (Elasticsearch)** for keyword match, and/or **semantic retrieval** with embeddings + **vector search** (ANN) for meaning-based match. Modern systems combine both ("hybrid search").
2. **Ranking (learning to rank):** an ML model re-orders candidates using features: text-match scores (BM25), semantic similarity, popularity, freshness, personalization, user context.

## Features & signals
Query-document match, historical click data (which results people actually clicked for similar queries), freshness, authority, personalization.

## Serving & monitoring
- Latency budget is tight (users expect instant results) → retrieval must be fast, ranking model lightweight or well-optimized.
- Monitor click metrics and query success; watch for drift and gaming/SEO spam.

:::tip
Note the pattern: **search ranking and recommendations share the retrieve-then-rank shape.** Point that out — it shows you see the underlying structure.
:::
`,
    quiz: [
      { q: "Modern search retrieval often combines…", options: ["Only SQL LIKE queries", "Keyword (inverted index) + semantic (embeddings/vector) retrieval", "Only random sampling"], answer: 1 },
      { q: "'Learning to rank' uses which kind of signal heavily?", options: ["Server CPU temperature", "Historical click data on results", "The time of day only"], answer: 1 },
    ],
  },
  {
    id: "ml-ctr",
    module: "C. ML System Design",
    title: "Design Ad Click Prediction (CTR)",
    read: 9,
    md: `
Predict the probability a user clicks a given ad (**CTR = click-through rate**). Used to rank ads and price them (bid × predicted CTR).

## Framing
Binary classification: click or not → output a **probability**. Offline metric: **AUC / log-loss** (calibrated probabilities matter — the number itself is used for pricing). Online: actual CTR & revenue via A/B test.

## Data & the big challenge: scale + imbalance
- Billions of impressions, but clicks are **rare** (CTR often < 1–2%) → heavy **class imbalance**. Handle via negative sampling / weighting.
- Massive **sparse categorical features** (user ID, ad ID, site) → use embeddings / hashing.

## Model
- Baselines: **logistic regression** (with feature crosses) or **gradient-boosted trees** — genuinely strong for CTR. Then deep models (Wide & Deep, DeepFM) if justified.
- **Calibration** matters: predicted probability must reflect true likelihood because it feeds pricing.

## Serving & monitoring
- **Real-time, low-latency** inference (the ad auction happens in milliseconds).
- Retrain frequently (user behavior/ads change fast). Monitor CTR drift and calibration.

:::tip
Two things score points here: recognizing **class imbalance** (rare clicks) and that **calibration** matters because the probability is used downstream for bidding — not just ranking.
:::
`,
    quiz: [
      { q: "What data challenge is central to CTR prediction?", options: ["Too few features", "Severe class imbalance — clicks are rare", "No labels available"], answer: 1 },
      { q: "Why does probability calibration matter for ads?", options: ["It makes training faster", "The predicted probability feeds bidding/pricing, so it must reflect true likelihood", "It doesn't matter"], answer: 1 },
    ],
  },
  {
    id: "ml-feed",
    module: "C. ML System Design",
    title: "Design Feed Ranking (ML-driven)",
    read: 9,
    md: `
Order a user's feed (posts/videos) to maximize engagement — the ML layer on top of the Twitter-feed HLD problem.

## Framing
Rank candidate posts by predicted engagement (like/comment/share/dwell). Multi-objective: you often blend several predicted actions into one score. Online metric: engagement/time-spent (watch for harmful over-optimization); offline: per-action AUC.

## Architecture
1. **Candidate generation:** posts from followed accounts + recommended posts (from a recsys) → a few hundred candidates.
2. **Ranking model:** predicts P(like), P(comment), P(share), P(dwell)… then combines: \`score = w1·P(like) + w2·P(comment) + …\`. Weights tuned to business goals.
3. Apply business rules/filters (freshness, diversity, don't show the same author repeatedly, integrity/safety filters).

## Features
User-author affinity, post features (media type, topic), recency, past interactions, context.

## Serving & monitoring
- Real-time ranking within a latency budget; heavy caching of candidates/features.
- Monitor engagement + guard against **feedback loops** and integrity issues (clickbait optimization). A/B test every change.

:::tip
Mention **multi-objective ranking** (blending predicted like/comment/share) and **guardrails/diversity filters**. It shows maturity beyond "predict clicks."
:::
`,
    quiz: [
      { q: "Feed ranking is often 'multi-objective' meaning…", options: ["It uses many servers", "It blends several predicted actions (like, comment, share) into one score", "It has no metric"], answer: 1 },
      { q: "A risk to explicitly guard against in feed ranking?", options: ["Feedback loops / optimizing for clickbait", "Too little data", "Using a feature store"], answer: 0 },
    ],
  },
  {
    id: "ml-fraud",
    module: "C. ML System Design",
    title: "Design Fraud / Abuse Detection",
    read: 9,
    md: `
Detect fraudulent transactions or abusive accounts in real time and block them.

## Framing
Binary classification (fraud / not) — but with special constraints: **extreme imbalance** (fraud is rare), **adversarial** (attackers adapt), and **asymmetric costs** (missing fraud vs annoying a real user differ a lot).

## Data & labels
- Very few positive (fraud) examples → imbalance handling (sampling, weighting, anomaly detection).
- Labels are **delayed** (chargebacks arrive weeks later) → label latency is a real issue.

## Model & rules
- **Hybrid:** fast **rules** for known patterns (velocity checks, blocklists) + an **ML model** for subtle/novel fraud. Rules catch the obvious cheaply; ML catches the rest.
- Features: transaction amount/velocity, device/IP, account age, behavioral patterns, graph features (linked accounts).

## Serving & the precision/recall trade-off
- **Real-time** scoring in the transaction path (low latency, fail-safe).
- Tune the threshold for the **cost trade-off**: blocking a real customer is costly (friction/lost sale), so you may send borderline cases to **manual review / step-up auth (2FA)** instead of hard-blocking.
- **Adversarial drift:** attackers change tactics → monitor and retrain often.

:::tip
Three phrases that impress: **class imbalance**, **precision/recall trade-off with asymmetric costs** (step-up auth for borderline cases), and **adversarial drift** (constant retraining). These show you understand fraud specifically, not just classification.
:::
`,
    quiz: [
      { q: "Why combine rules with an ML model for fraud?", options: ["Rules are decorative", "Rules cheaply catch known patterns; ML catches subtle/novel fraud", "ML can't score in real time"], answer: 1 },
      { q: "For a borderline transaction, a good alternative to hard-blocking is…", options: ["Ignore it", "Step-up authentication / manual review", "Delete the account"], answer: 1 },
    ],
  },
  {
    id: "ml-llm",
    module: "C. ML System Design",
    title: "Design a ChatGPT-style App (RAG + LLM serving)",
    read: 12,
    md: `
Very current and increasingly asked. Design an app where users chat with an LLM that can answer using **your** data (docs, knowledge base).

## Framing
Users ask questions; the system answers accurately using a large language model **grounded in a private knowledge source** (to reduce hallucination and use fresh/proprietary info). This grounding technique is **RAG — Retrieval-Augmented Generation**.

## RAG architecture (the core pattern)
1. **Ingestion (offline):** split your documents into chunks → convert each to an **embedding** (a vector) → store in a **vector database** (Pinecone, Weaviate, pgvector).
2. **Query time:** embed the user's question → **vector search (ANN)** for the most similar chunks → stuff those chunks into the LLM prompt as context → LLM answers grounded in them → cite sources.

## Serving concerns (LLM-specific)
- **Inference is expensive & slow.** Use **streaming** (token-by-token responses), **GPU-backed inference servers**, batching, and **caching** of common answers/embeddings.
- **Latency budget:** retrieval is fast; the LLM generation dominates → stream to keep UX responsive.
- **Cost control:** cache, use smaller models where possible, limit context length.

## Quality & safety
- **Hallucination:** RAG + "answer only from context" prompting + show citations.
- **Guardrails:** filter unsafe inputs/outputs; rate-limit.
- **Evaluation:** hard to measure — use human eval, LLM-as-judge, and track thumbs-up/down feedback.

:::tip
The winning phrase is "**RAG: embed docs into a vector DB, retrieve relevant chunks by vector similarity, and ground the LLM's answer in them.**" Then mention **streaming**, **caching**, and **hallucination/guardrails**. This is a hot topic — knowing it well sets you apart.
:::

:::say
"I'll use RAG: chunk and embed the knowledge base into a vector database; at query time, embed the question, retrieve the top-k similar chunks, and pass them as grounding context to the LLM. I'll stream tokens for responsiveness, cache common queries, and show citations to curb hallucination."
:::
`,
    quiz: [
      { q: "What does RAG do?", options: ["Trains a new LLM from scratch", "Retrieves relevant documents (via vector search) and grounds the LLM's answer in them", "Compresses the model"], answer: 1 },
      { q: "Where are document embeddings stored for retrieval?", options: ["A vector database, queried by similarity (ANN)", "A message queue", "The CDN"], answer: 0 },
    ],
  },
  {
    id: "ml-serving",
    module: "C. ML System Design",
    title: "ML Serving Infrastructure (batch vs real-time, A/B, monitoring)",
    read: 10,
    md: `
The "production" half interviewers probe hardest when you come from a modeling background. Know the serving vocabulary.

## Batch vs real-time (online) inference
- **Batch:** precompute predictions on a schedule, store them, serve instantly (e.g. daily recommendations). Simple, cheap, but predictions are stale.
- **Real-time:** compute at request time. Fresh and context-aware, but needs low-latency infra.
- **Hybrid:** precompute expensive parts (embeddings) in batch; do light real-time scoring. Very common — say this.

## Feature store
A central place for features so **training and serving use identical feature logic** — prevents **training/serving skew** (a top cause of models that look great offline but fail live).

## A/B testing
Never ship a model on offline metrics alone. Roll out to a small % of traffic, compare online metrics against control, check significance, then ramp up. This is how you *prove* a model helps.

## Monitoring & drift
- **Data drift:** input distribution changes. **Concept drift:** the relationship shifts. Both quietly degrade the model.
- Monitor input distributions, prediction distributions, and live metrics; **retrain** on a schedule or when drift is detected.
- **Shadow deployment:** run the new model alongside prod without serving its output, to compare safely.

:::tip
The four terms that make you sound production-ready: **feature store (training/serving skew)**, **A/B test**, **drift (data & concept)**, and **shadow deployment**. Sprinkle these into any ML design.
:::
`,
    quiz: [
      { q: "'Training/serving skew' is best prevented by…", options: ["A bigger model", "A feature store shared by training and serving", "More GPUs"], answer: 1 },
      { q: "Before fully shipping a new model, you should…", options: ["Trust offline AUC and deploy to 100%", "A/B test on a small % of traffic and compare online metrics", "Delete the old model first"], answer: 1 },
    ],
  },
];

export const BEHAVIORAL = [
  {
    id: "b-story",
    module: "D. Behavioral & Switch",
    title: "Framing 9 Years of DS/ML for a System-Design Role",
    read: 8,
    md: `
You're switching domains — that's a **strength** if you frame it right. Don't apologize for "not having done pure backend." Position your experience as transferable.

## The reframe
- You've shipped **real systems** for 9 years — data pipelines, model serving, dealing with scale and reliability. That IS systems experience.
- ML pipelines already involve queues, batch jobs, storage, caching, and monitoring — the same building blocks. Map your past work onto the vocabulary you're learning here.

## What to say when asked "you haven't done system design before?"
:::say
"In my ML work I've built data pipelines that ingest millions of events, batch and real-time inference services, and monitoring for model drift. I'm now formalizing the distributed-systems vocabulary around what I've already been doing in production."
:::

## Prepare 3–4 concrete stories
Pick projects where you dealt with **scale, reliability, a hard trade-off, or a failure you fixed.** Each should map to concepts here (caching, queues, sharding, monitoring).

:::warn
Don't undersell with "I only did ML." Interviewers value someone who's shipped production systems and is clearly filling the one gap deliberately.
:::
`,
  },
  {
    id: "b-star",
    module: "D. Behavioral & Switch",
    title: "STAR Stories Template",
    read: 6,
    md: `
Behavioral rounds decide many offers. Use the **STAR** structure so answers are crisp, not rambling.

## STAR
- **S — Situation:** brief context (1–2 sentences).
- **T — Task:** what you specifically needed to achieve.
- **A — Action:** what **you** did (use "I", not "we") — the bulk of the answer.
- **R — Result:** the outcome, ideally **quantified** ("cut latency 40%", "handled 5× traffic").

## Prepare stories for these common prompts
- A time you handled a major technical challenge.
- A conflict/disagreement with a teammate.
- A failure and what you learned.
- Leading a project / influencing without authority.
- Handling ambiguity or a tight deadline.

:::tip
Write out 5–6 STAR stories once; most behavioral questions are variations you can map to a prepared story. Quantify results — numbers stick.
:::
`,
  },
  {
    id: "b-questions",
    module: "D. Behavioral & Switch",
    title: "Questions to Ask Your Interviewer",
    read: 4,
    md: `
Always have questions ready — "no questions" reads as low interest. Good questions also help **you** evaluate the role.

## Strong questions
- "What does success look like in this role in the first 6 months?"
- "How does the team balance shipping speed with system reliability?"
- "How are technical decisions and trade-offs made and documented?"
- "What's the biggest technical challenge the team is facing right now?"
- "How does the team support someone growing into deeper system-design work?" (natural for your switch)

:::avoid
Don't ask only about perks/vacation in a technical round. Save logistics for the recruiter; use technical rounds to show curiosity about the work.
:::
`,
  },
  {
    id: "b-negotiation",
    module: "D. Behavioral & Switch",
    title: "Offer & Negotiation One-Pager",
    read: 5,
    md: `
You got the offer — don't leave money on the table. Negotiation is expected, not rude.

## Principles
- **Never accept on the spot.** "Thank you, I'm excited — can I have a few days to review?"
- **Know your numbers:** research market range for the role/level/location. Have a target and a walk-away.
- **Negotiate the whole package:** base, bonus, equity, sign-on, level. Level matters most long-term.
- **Use leverage politely:** competing offers help; be honest, never bluff clumsily.
- **Get it in writing** before resigning your current job.

## Simple script
:::say
"I'm really excited about the role and the team. Based on my 9 years of experience and the market for this level, I was hoping for a base closer to [X]. Is there flexibility on base or equity?"
:::

:::tip
With 9 years of experience, push on **level** — being placed one level higher often outweighs a base bump and compounds over your tenure.
:::
`,
  },
];
