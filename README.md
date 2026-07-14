# System Design Portal — Senior Python AI/ML Interview Prep

A clean, interview-first learning portal for a professional with about **9 years of IT experience**, an **AI/ML background**, and **Python as the primary language**. It is designed for senior/lead interviews in India and globally, including technology roles at banks and financial-services firms.

The portal stays practical: short lessons, reusable answer frameworks, high-value questions, Python examples, and lightweight animated SVG diagrams.

## What is inside

**8 focused tracks, 90 learnable items:**

1. **Core Concepts (28)** — APIs, estimation, scaling, databases, caching, queues, reliability, observability and common distributed-system building blocks.
2. **HLD Problems (19)** — classic high-level designs with a 4-step framework, follow-ups, mistakes and a timed practice mode.
3. **Python LLD (8)** — practical low-level design for AI/ML engineers: Python interfaces, SOLID without over-engineering, inference gateway, feature-store client, agent tools, scheduler, concurrency and testing.
4. **ML System Design (8)** — recommendations, ranking, fraud, serving, feature stores, A/B testing and monitoring.
5. **AI, GenAI & Agents (7)** — production RAG, agentic applications, multi-agent patterns, model gateways, evaluation, observability and banking AI governance.
6. **AI Scenario Designs (7)** — secure bank RAG, fraud copilot, customer-service agent, document intelligence, ML platform, real-time risk and multi-agent research. Each has a 45-minute practice mode.
7. **Behavioral & Switch (4)** — positioning a senior profile, STAR stories, interviewer questions and negotiation.
8. **Interview Question Bank (9)** — India, global, HLD, Python LLD, ML/MLOps, GenAI/agentic, leadership and research notes.

## Profile fit

- **HLD:** covered in depth.
- **LLD:** included, but limited to the Python and production-design depth relevant to a senior AI/ML engineer. It deliberately avoids a large Java-centric pattern syllabus.
- **Python:** all runnable examples and LLD exercises use Python.
- **AI applications:** covers classical ML, MLOps, RAG, LLM serving, agentic workflows, multi-agent orchestration, evaluation, safety and banking governance.
- **India and global interviews:** separate question-bank sections, plus concept-wise segregation.
- **Senior-level preparation:** questions emphasise ownership, architecture, failures, rollout, cost, governance and leadership—not only model theory.

## Research approach

The question bank is curated from:

- current public AI/ML and GenAI role descriptions from major financial institutions;
- public interview-experience reports for India and global roles;
- production architecture guidance from Google Cloud, OpenAI and Microsoft;
- the NIST AI Risk Management Framework and GenAI profile.

Public interview reports are directional, not guarantees. The portal uses recurring patterns and current role expectations rather than claiming that a company will ask an exact question.

## Study and practice features

- 6-week high-ROI study path
- 45-minute practice mode for HLD and AI scenario designs
- runnable Python examples through Pyodide
- quizzes, progress tracking and notes
- flashcards and cheat sheets
- JSON export/import for progress
- inline animated SVG diagrams with reduced-motion support

## Run locally

```bash
cd system-design-portal
python -m http.server 8000
# open http://localhost:8000
```

The content can be browsed by opening `index.html`; use a local server for the Python runner and reliable module loading.

## Deploy to GitHub Pages

1. Push the contents of the `system-design-portal` folder to a GitHub repository.
2. Open **Settings → Pages**.
3. Select **Deploy from a branch**, then choose `main` and the repository root.

Everything is static. Progress is stored in the browser, so use Export when moving between machines.
