// Flashcards — the facts you must recall instantly in interviews.
// Grouped by tag; front = prompt, back = answer.

export const FLASHCARDS = [
  // Numbers
  { id: "f1", tag: "Numbers", front: "RAM read vs SSD read — how much faster is RAM?", back: "~1,000× faster (RAM ~100 ns, SSD ~100 µs). This is why we cache in memory." },
  { id: "f2", tag: "Numbers", front: "Round-trip latency: same datacenter vs cross-continent?", back: "Same DC ~0.5 ms; cross-continent ~100–150 ms. Keep chatty calls local; cache near users." },
  { id: "f3", tag: "Numbers", front: "1 million requests/day ≈ how many QPS?", back: "~12 QPS (1,000,000 ÷ 86,400)." },
  { id: "f4", tag: "Numbers", front: "Seconds in a day (for QPS math)?", back: "86,400 — round to 100,000 for quick estimation." },
  { id: "f5", tag: "Numbers", front: "Estimation recipe for QPS?", back: "DAU × actions/user/day ÷ 86,400 = avg QPS; × 2–3 = peak QPS." },

  // Databases
  { id: "f6", tag: "Databases", front: "When SQL over NoSQL?", back: "Need transactions, strong consistency, complex queries/JOINs (e.g. payments). NoSQL: massive scale, simple key lookups, high write volume, flexible schema." },
  { id: "f7", tag: "Databases", front: "Index trade-off?", back: "Faster reads, slower writes, more storage. Index columns you filter/sort by." },
  { id: "f8", tag: "Databases", front: "Leader–follower replication: where do writes go?", back: "All writes to the leader; followers replicate and serve reads. Watch replication lag." },
  { id: "f9", tag: "Databases", front: "Why consistent hashing for sharding?", back: "Adding/removing a node moves only a small fraction of keys (not everything like hash % N)." },
  { id: "f10", tag: "Databases", front: "CAP during a partition — the real choice?", back: "Consistency vs Availability (P is mandatory). CP for money/inventory; AP for feeds/likes." },
  { id: "f11", tag: "Databases", front: "Quorum rule for consistent reads?", back: "With N replicas, W + R > N guarantees a read overlaps the latest write." },
  { id: "f12", tag: "Databases", front: "ACID — what does Atomicity mean?", back: "All operations in a transaction succeed or none do (no half-done money transfer)." },

  // Caching
  { id: "f13", tag: "Caching", front: "Cache-aside on a miss?", back: "App reads the DB, then writes the value into the cache (lazy loading)." },
  { id: "f14", tag: "Caching", front: "Default cache eviction policy to name?", back: "LRU (Least Recently Used) — evict what hasn't been touched longest." },
  { id: "f15", tag: "Caching", front: "Cache stampede + fix?", back: "A hot key expires → many requests hit the DB at once. Fix: lock/single-flight rebuild + TTL jitter." },
  { id: "f16", tag: "Caching", front: "What is a CDN for?", back: "Serve static content (images/video/JS) from edge servers near users; offloads origin." },

  // Reliability
  { id: "f17", tag: "Reliability", front: "Idempotency key — what problem does it solve?", back: "Retried requests (e.g. 'charge card') don't repeat the effect — no double charge." },
  { id: "f18", tag: "Reliability", front: "Circuit breaker 'open' state does what?", back: "Stops calling a failing service and fails fast, giving it time to recover; prevents cascading failure." },
  { id: "f19", tag: "Reliability", front: "Rate limiter algorithm that allows short bursts?", back: "Token bucket — refills at a steady rate; a request spends a token; empty → 429." },
  { id: "f20", tag: "Reliability", front: "SLI vs SLO vs SLA?", back: "SLI = measured number; SLO = your internal target; SLA = customer promise (with penalties)." },
  { id: "f21", tag: "Reliability", front: "Report p99 latency instead of average — why?", back: "Averages hide the slow tail that real users feel." },
  { id: "f22", tag: "Reliability", front: "Dead-letter queue?", back: "Side queue for messages that failed repeatedly, so one poison message can't block the pipeline." },

  // Messaging
  { id: "f23", tag: "Messaging", front: "Queue vs Pub/Sub — consumers per message?", back: "Queue: one consumer per message (task distribution). Pub/Sub: many subscribers each get a copy (broadcast events)." },
  { id: "f24", tag: "Messaging", front: "Why put slow work on a queue?", back: "API responds instantly; heavy work (video encode, email) done async by workers; absorbs spikes." },

  // Building blocks
  { id: "f25", tag: "Building blocks", front: "Snowflake ID structure?", back: "64-bit: timestamp + machine ID + sequence. Unique without coordination, roughly time-sortable." },
  { id: "f26", tag: "Building blocks", front: "Bloom filter — what errors can it make?", back: "False positives ('maybe present') but never false negatives. Saves memory; skip expensive lookups on 'no'." },
  { id: "f27", tag: "Building blocks", front: "Inverted index maps what?", back: "Each word → list of documents containing it. Core of full-text search (Elasticsearch)." },
  { id: "f28", tag: "Building blocks", front: "Geohash key property?", back: "Nearby locations share a common string prefix → efficient 'nearby' search with a normal index." },

  // HLD patterns
  { id: "f29", tag: "HLD patterns", front: "Twitter feed: fan-out on write vs read + the fix?", back: "Push (fast reads, breaks for celebrities) vs pull (cheap writes, slow reads). Hybrid: push for normal users, pull for celebrities." },
  { id: "f30", tag: "HLD patterns", front: "Recsys / search architecture in two words?", back: "Retrieve then rank: cheap candidate generation → precise ranking model." },
  { id: "f31", tag: "HLD patterns", front: "Prevent double-booking a seat?", back: "Atomic conditional update (UPDATE ... WHERE status='available') / SELECT FOR UPDATE — exactly one wins." },
  { id: "f32", tag: "HLD patterns", front: "Massive counting (ad clicks/views) pattern?", back: "Stream (Kafka) → windowed aggregation (Flink) → pre-aggregated store. Never per-event DB writes." },
  { id: "f33", tag: "HLD patterns", front: "Leaderboard data structure?", back: "Redis Sorted Set (ZSET): top-N and rank in O(log n)." },
  { id: "f34", tag: "HLD patterns", front: "Dropbox efficient sync trick?", back: "Content-hashed chunks + dedup: only changed chunks are transferred, not whole files." },

  // ML system design
  { id: "f35", tag: "ML design", front: "Two metric types to mention in ML design?", back: "Offline (AUC, NDCG) to pick the model; online (CTR, watch time) validated via A/B test." },
  { id: "f36", tag: "ML design", front: "What is RAG?", back: "Retrieval-Augmented Generation: embed docs into a vector DB, retrieve relevant chunks by similarity, ground the LLM's answer in them." },
  { id: "f37", tag: "ML design", front: "Feature store prevents what?", back: "Training/serving skew — same feature logic used in both training and serving." },
  { id: "f38", tag: "ML design", front: "Data drift vs concept drift?", back: "Data drift: input distribution changes. Concept drift: input→output relationship changes. Both degrade models → monitor + retrain." },
  { id: "f39", tag: "ML design", front: "First model to propose in an ML interview?", back: "A simple baseline (logistic regression / gradient-boosted trees), then justify going deeper." },
  { id: "f40", tag: "ML design", front: "Fraud detection: three phrases that impress?", back: "Class imbalance, precision/recall trade-off with asymmetric costs (step-up auth), adversarial drift." },
];

// One-page cheat sheets (rendered as markdown).
export const CHEATSHEETS = [
  {
    id: "cs-numbers",
    title: "The Numbers",
    md: `
## Latency ladder (memorize the order)
| Operation | Time |
| RAM read | ~100 ns |
| SSD read | ~100 µs (~1,000× RAM) |
| Same-datacenter round trip | ~0.5 ms |
| Disk (HDD) seek | ~10 ms |
| Cross-continent round trip | ~100–150 ms |

## Estimation shortcuts
- Seconds/day = **86,400** (≈100k for quick math).
- **1M req/day ≈ 12 QPS.**
- Avg QPS = DAU × actions ÷ 86,400. Peak = avg × 2–3.
- Sizes: char ≈ 1 byte, tweet ≈ 300 B, photo ≈ 1–2 MB, video ≈ MBs–GBs.
`,
  },
  {
    id: "cs-framework",
    title: "The 4-Step HLD Framework",
    md: `
Say these steps out loud, in order, every time:

1. **Requirements & scope** — functional (features) + non-functional (scale, latency, consistency). Ask clarifying questions. State assumptions.
2. **Estimation** — QPS (read vs write!), storage, bandwidth. Round aggressively.
3. **High-level design** — draw boxes: clients → LB → services → DB/cache/queue. Define the **API** and **data model**. Identify read-heavy vs write-heavy.
4. **Deep-dives & bottlenecks** — scale the hotspots: caching, sharding, replication, queues. Discuss trade-offs and failure handling.

:::tip
Spend the most time on step 4 — that's where senior signal is. But never skip step 1; jumping to design without scoping is the #1 failure.
:::
`,
  },
  {
    id: "cs-dbpicker",
    title: "Database & Storage Picker",
    md: `
| Need | Use |
| Transactions, money, strong consistency | **SQL** (PostgreSQL/MySQL) |
| Massive scale, key lookups, high writes | **NoSQL wide-column** (Cassandra/DynamoDB) |
| Flexible/nested documents | **Document DB** (MongoDB) |
| Caching, sessions, leaderboards, rate limits | **Redis** |
| Files, images, video, backups | **Blob/object storage** (S3) |
| Full-text search | **Inverted index** (Elasticsearch) |
| Time-series metrics | **TSDB** (Prometheus/InfluxDB/ClickHouse) |
| Nearby/geo queries | **Redis Geo / PostGIS / geohash** |
| Semantic / embedding search (ML) | **Vector DB** (Pinecone/pgvector) |
| Streaming events / logs | **Kafka** |
`,
  },
  {
    id: "cs-blocks",
    title: "Which Problem Uses Which Building Block",
    md: `
| Building block | Shows up in |
| Consistent hashing | Key-value store, sharding, caches, CDNs |
| Fan-out (push/pull/hybrid) | Twitter/feed, notifications |
| WebSocket | Chat, Uber tracking, Google Docs, live feeds |
| Message queue | Notifications, video encoding, job scheduler, decoupling |
| Streaming + windowed aggregation | Ad clicks, metrics, analytics |
| Bloom filter | Web crawler (seen URLs), DB read-skipping |
| Atomic conditional update / lock | Ticketmaster seats, job claim, inventory |
| Redis sorted set | Leaderboard, ranking, rate limiting |
| Content-hashed chunks + dedup | Dropbox/Drive, object store |
| Retrieve-then-rank | Recsys, search, feed ranking |
| RAG + vector DB | ChatGPT-style app, semantic search |
| Idempotency key | Payments, job scheduler, any retryable write |
`,
  },
];
