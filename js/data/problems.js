// Track B — HLD interview problems. Each is a walkthrough in the standard
// 4-step framework: Requirements -> Estimation -> High-level design -> Deep-dives.
// Ordered by how often they're asked (tier 1 = must know cold).

export const PROBLEMS = [
  // ================= TIER 1 =================
  {
    id: "p-urlshortener",
    tier: 1,
    title: "Design a URL Shortener (TinyURL / bit.ly)",
    tags: ["Hashing", "Key-value store", "Caching", "Read-heavy"],
    md: `
## 1. Requirements & scope
**Functional:** given a long URL, return a short one; visiting the short URL redirects to the long one. Optional: custom aliases, expiry, click analytics.
**Non-functional:** very **read-heavy** (redirects ≫ creations), low latency redirects, high availability, short links never break.

## 2. Estimation
- Say 100M new URLs/day → ~1,200 writes/sec. Reads maybe 100× → ~120k reads/sec. **Read-heavy → cache hard.**
- Storage: 100M/day × 500 bytes × 5 years ≈ ~90 TB. Fits in a sharded key-value store.
- Short code length: with **[a–z, A–Z, 0–9] = 62 chars**, 7 characters = 62⁷ ≈ 3.5 trillion combos. **7 chars is plenty.**

## 3. High-level design
- **API:** \`POST /shorten {long_url}\` → \`{short_url}\`; \`GET /{code}\` → 301/302 redirect.
- **How to make the code:** two clean options —
  1. **Counter + Base62**: a global counter (via a range-issuing service / Snowflake) → encode the number in base62. Guaranteed unique, short, no collisions.
  2. **Hash (MD5/SHA) of URL, take first 7 chars**: simple but can collide → must check & retry.
  Prefer the **counter + base62** approach in the interview (no collision handling).
- **Store:** key-value DB (\`code → long_url\`). Cassandra/DynamoDB scale well; it's a simple lookup.
- **Cache:** Redis in front for hot links (a few links get most traffic). Cache-aside.
- **Redirect:** 301 (permanent, cached by browser) vs **302 (temporary, lets you keep counting clicks)**.

## 4. Deep-dives & bottlenecks
- **Read scaling:** CDN + Redis absorb most redirects; DB is the fallback.
- **Custom alias:** check availability (unique constraint / Bloom filter first).
- **Analytics:** don't count synchronously — emit a click **event to a queue**, aggregate offline.
- **Expiry:** store a TTL; a cleanup job removes expired rows.

:::tip
Lead with "this is read-heavy, so caching and the base62 encoding are the heart of it." Interviewers want to see you identify the read/write imbalance immediately.
:::
`,
    followups: [
      { q: "How do you guarantee unique short codes without collisions?", a: "Use a global counter and Base62-encode it (each number maps to exactly one code). This avoids the collision-check-and-retry loop that hashing needs. The counter can be a range-issuing service so each app server grabs a block of IDs to avoid a single bottleneck." },
      { q: "301 vs 302 redirect — which and why?", a: "302 (temporary) if you want to keep counting every click, because browsers won't cache it and will keep hitting your server. 301 (permanent) is faster for users and offloads you (browser caches it) but you lose per-click counting." },
      { q: "How do you handle click analytics at 120k reads/sec?", a: "Never write to the DB on the redirect path. Fire an async event to a message queue (Kafka); a separate consumer aggregates counts. Keeps redirects fast and protects the DB." },
    ],
    mistakes: [
      "Using hashing and forgetting to handle collisions.",
      "Counting clicks synchronously in the redirect path (kills latency).",
      "Not mentioning caching for a read-heavy system.",
    ],
  },
  {
    id: "p-ratelimiter",
    tier: 1,
    title: "Design a Rate Limiter",
    tags: ["Token bucket", "Redis", "API gateway"],
    md: `
## 1. Requirements & scope
**Functional:** limit each client (by API key / user / IP) to N requests per time window; reject extras with HTTP **429**.
**Non-functional:** very low added latency, works across **many servers** (distributed), fail-open vs fail-closed decision.

## 2. Estimation
- If you gate 1M QPS, the limiter is on the hot path for **every** request → its own latency and storage must be tiny. A Redis counter per client is a few bytes; totally fine.

## 3. High-level design
- **Where:** at the **API gateway / load balancer**, before requests reach app servers.
- **Algorithm:** **token bucket** — each client has a bucket that refills at a fixed rate; a request spends a token; empty → 429. Allows short bursts. (Alternatives: sliding-window log/counter for smoothness; fixed window is simplest but has edge bursts.)
- **Shared state:** counters/tokens in **Redis** so all gateway nodes enforce the same limit. Use atomic ops (INCR / Lua script) to avoid race conditions.

## 4. Deep-dives & bottlenecks
- **Race conditions:** two nodes reading/writing the same counter → use Redis atomic INCR or a Lua script to make check-and-decrement atomic.
- **Redis as a bottleneck/SPOF:** replicate it; or keep a small local token estimate per node and sync periodically (approximate but fast).
- **Fail-open vs fail-closed:** if Redis is down, do you allow all traffic (fail-open, prioritize availability) or block (fail-closed, prioritize protection)? Usually **fail-open** for user-facing APIs.
- **Response:** return \`429\` with a \`Retry-After\` header so clients back off politely.

:::tip
Say "token bucket, state in Redis, atomic increments, at the gateway." Then discuss the race condition — that's the depth they're probing for.
:::
`,
    followups: [
      { q: "How do you avoid race conditions on the counter?", a: "Make check-and-decrement atomic: Redis INCR (atomic) or a small Lua script that reads, checks the limit, and updates in one server-side step so no two requests can both pass on the last token." },
      { q: "What if Redis (your limiter store) goes down?", a: "Decide fail-open vs fail-closed. For most user-facing APIs, fail-open (allow traffic) so a limiter outage doesn't take down the product. For abuse-critical paths, fail-closed. Also replicate Redis to reduce the chance." },
      { q: "Token bucket vs sliding window?", a: "Token bucket allows short bursts (good for real traffic) and is cheap. Sliding window is smoother and stricter but uses a bit more memory. Fixed window is simplest but allows 2× burst at the boundary between windows." },
    ],
    mistakes: [
      "Keeping counts in per-server memory (limit not enforced globally).",
      "Ignoring the race condition on the shared counter.",
      "Not deciding what happens when the limiter's datastore fails.",
    ],
  },
  {
    id: "p-twitter",
    tier: 1,
    title: "Design Twitter / News Feed",
    tags: ["Fan-out", "Caching", "Feed", "Read-heavy"],
    md: `
## 1. Requirements & scope
**Functional:** post a tweet; follow users; see a **home timeline** of tweets from people you follow, newest first.
**Non-functional:** timeline loads fast (< 200 ms), huge read volume, eventual consistency OK (a tweet appearing a few seconds late is fine).

## 2. Estimation
- 200M DAU, each opens feed 10×/day → 2B reads/day ≈ **~23k QPS avg, ~50k peak**.
- Writes (tweets) far fewer → ~1–5k/sec. So it's **read-heavy** → optimize timeline reads.

## 3. High-level design — the key decision: fan-out
How do you build a user's timeline?
- **Fan-out on write (push):** when you tweet, **push** the tweet ID into the precomputed timeline cache of every follower. Reads are then instant (just read your list). Great for reads. **Problem: celebrities** with 100M followers → one tweet = 100M writes.
- **Fan-out on read (pull):** build the timeline **when the user opens the app** by fetching recent tweets from everyone they follow and merging. No huge write storms, but reads are slower/expensive.
- **Hybrid (the winning answer):** push for normal users; for **celebrities**, don't fan-out — instead **pull** their recent tweets at read time and merge into the pushed timeline. Best of both.

Components: write service → tweet DB + fan-out workers (via a **queue**); timeline cache (Redis, list of tweet IDs per user); read service merges cache + celebrity pulls.

## 4. Deep-dives & bottlenecks
- **Timeline storage:** store tweet **IDs** in Redis lists, hydrate tweet content from cache/DB at read time (saves memory).
- **Ranking:** newest-first is simplest; real feeds rank by ML score (mention it).
- **Hot media:** images/video on a **CDN**.
- **Fan-out via queue:** async workers so posting is fast.

:::tip
The entire problem hinges on **fan-out on write vs read** and the **celebrity problem**. Get to the **hybrid** answer and you've basically passed.
:::
`,
    followups: [
      { q: "A celebrity has 100M followers. What breaks and how do you fix it?", a: "Pure fan-out-on-write means one tweet triggers 100M timeline writes — a write storm. Fix: hybrid. Skip fan-out for celebrities; at read time, pull their latest tweets and merge into each follower's pushed timeline. Trade a bit of read cost for avoiding the storm." },
      { q: "Where does the fan-out work happen so posting stays fast?", a: "Posting writes the tweet and drops a job on a message queue; background fan-out workers push the tweet ID into followers' timeline caches asynchronously. The user's POST returns immediately." },
      { q: "How do you keep timeline reads fast and memory-cheap?", a: "Store only tweet IDs (not full content) in per-user Redis lists; hydrate the actual tweet text/media from a separate cache/DB and CDN at read time. Cap the list length (e.g. latest 800)." },
    ],
    mistakes: [
      "Only proposing one fan-out strategy and not handling celebrities.",
      "Doing fan-out synchronously during the post request.",
      "Storing full tweet content per follower (memory explosion).",
    ],
  },
  {
    id: "p-chat",
    tier: 1,
    title: "Design a Chat App (WhatsApp / Messenger)",
    tags: ["WebSocket", "Message queue", "Real-time", "Storage"],
    md: `
## 1. Requirements & scope
**Functional:** 1:1 messaging, online/last-seen status, delivery + read receipts, message history, group chat, offline delivery.
**Non-functional:** real-time (low latency), messages never lost, ordering within a conversation, huge concurrent connections.

## 2. Estimation
- 500M DAU, 40 messages/day → 20B messages/day ≈ **~230k messages/sec avg**, higher at peak.
- Concurrent connections: tens of millions of open sockets → need many connection servers.

## 3. High-level design
- **Connection:** clients hold a **WebSocket** to a **chat/connection server** (persistent, enables server push). A load balancer with sticky routing or a session registry maps user → which server holds their socket.
- **Sending a message:** client → its connection server → look up recipient's connection server (via a registry in Redis) → deliver over that socket. Persist the message first.
- **Offline recipient:** store message in DB; on reconnect, client pulls undelivered messages. Trigger a **push notification** (APNs/FCM).
- **Storage:** a wide-column store (Cassandra) keyed by \`conversation_id\` + timestamp scales writes and supports history reads.
- **Ordering:** per-conversation sequence numbers or timestamps so messages display in order.

## 4. Deep-dives & bottlenecks
- **Which server holds the recipient's socket?** A presence/registry service (Redis) maps \`user_id → server\`. Servers talk to each other (or via a message bus) to route.
- **Delivery/read receipts:** small status messages sent back the same way; update message state (sent → delivered → read).
- **Groups:** fan-out the message to each member's connection (small groups: direct; large groups: via queue).
- **Reliability:** persist before ack; client retries with an idempotency/message ID to avoid duplicates.

:::tip
The heart is: **WebSocket for real-time push** + **a registry to find the recipient's connection server** + **persist-then-deliver** for reliability. Also mention **push notifications** for offline users.
:::
`,
    followups: [
      { q: "User A and B are connected to different chat servers. How does A's message reach B?", a: "A presence registry (Redis) maps each online user to the server holding their socket. A's server looks up B's server and forwards the message (directly or via an internal message bus), which pushes it down B's WebSocket. If B is offline, persist and send a push notification." },
      { q: "How do you guarantee messages aren't lost?", a: "Persist the message to the store before acknowledging the sender. If delivery fails or the recipient is offline, it's still saved and delivered on reconnect. Clients use a message ID for idempotent retries so nothing is duplicated." },
      { q: "Why WebSocket instead of the client polling?", a: "Chat needs the server to push messages instantly. Polling wastes requests and adds latency; a WebSocket keeps one open connection allowing instant bidirectional push. The cost is holding millions of open connections, so you need many connection servers." },
    ],
    mistakes: [
      "Using request/response polling instead of push (WebSocket).",
      "Forgetting offline delivery + push notifications.",
      "Not explaining how to locate the recipient's connection server.",
    ],
  },
  {
    id: "p-notifications",
    tier: 1,
    title: "Design a Notification System",
    tags: ["Queue", "Fan-out", "Third-party (APNs/FCM)", "Retries"],
    md: `
## 1. Requirements & scope
**Functional:** send notifications over multiple channels — **push** (APNs/FCM), **SMS**, **email**. Support user preferences (opt-out), templates, and scheduling.
**Non-functional:** high throughput, at-least-once delivery, don't spam users, handle third-party failures gracefully.

## 2. Estimation
- Could be millions to billions/day in bursts (e.g. a marketing blast). Must **absorb spikes** → queue-based.

## 3. High-level design
- **API / triggers:** services call \`POST /notify\` or emit events ("order shipped").
- **Notification service:** validates, applies **user preferences** (is this user opted in for this type/channel?), renders a **template**, then enqueues per-channel jobs.
- **Message queue (Kafka/SQS):** decouples producers from senders and absorbs bursts.
- **Channel workers:** separate worker pools per channel (push/SMS/email) call the third-party providers (APNs, FCM, Twilio, SES).
- **Store:** notification status (queued/sent/failed) + user device tokens + preferences.

## 4. Deep-dives & bottlenecks
- **Third-party failures:** providers rate-limit or fail. Use **retries with exponential backoff** and a **dead-letter queue** for permanently failing messages.
- **Deduplication / idempotency:** the same event might fire twice → dedupe by an idempotency key so users aren't double-notified.
- **Rate limiting per user:** cap how many notifications a user gets (don't spam).
- **Priority:** OTP/security codes must jump ahead of marketing → separate high-priority queue.
- **Analytics:** track delivered/opened via events.

:::tip
The clean structure — **preferences → template → queue → per-channel workers → retries + DLQ** — is what they want. Mention **priority queues** for OTPs vs marketing to stand out.
:::
`,
    followups: [
      { q: "APNs/Twilio is failing intermittently. How do you handle it?", a: "Retry with exponential backoff and jitter. Cap retries; after N failures move the message to a dead-letter queue for inspection. Use a circuit breaker so a fully-down provider doesn't tie up workers. Track status so you can report/replay." },
      { q: "How do you make sure a user isn't notified twice for the same event?", a: "Attach an idempotency/event key. The notification service records processed keys; a duplicate event with the same key is dropped. This matters because upstream events and queue retries can both cause duplicates." },
      { q: "Security OTP and a marketing blast are queued together — problem?", a: "The OTP could be stuck behind millions of marketing messages. Use separate priority queues (or dedicated worker pools) so time-critical transactional notifications are sent immediately regardless of bulk load." },
    ],
    mistakes: [
      "Sending synchronously instead of via a queue (can't absorb bursts).",
      "Ignoring user preferences/opt-out and rate limits (spam).",
      "No retry/DLQ strategy for flaky third-party providers.",
    ],
  },
  {
    id: "p-kvstore",
    tier: 1,
    title: "Design a Distributed Key-Value Store",
    tags: ["Consistent hashing", "Replication", "Quorum", "CAP"],
    md: `
## 1. Requirements & scope
**Functional:** \`get(key)\`, \`put(key, value)\` at massive scale. Think DynamoDB/Cassandra.
**Non-functional:** highly available, horizontally scalable, tunable consistency, fault-tolerant.

## 2. Estimation
- Designed for huge data (petabytes) and high throughput → data must be **spread and replicated** across many nodes.

## 3. High-level design
- **Partitioning:** spread keys across nodes with **consistent hashing** (ring) so adding/removing nodes moves few keys.
- **Replication:** each key stored on **N** nodes (the next N on the ring) for durability + availability.
- **Reads/writes with quorum:** tunable consistency via **W** (write quorum) and **R** (read quorum) with N replicas. If **W + R > N**, reads see the latest write (strong-ish). Smaller W/R → faster but weaker consistency. This is the **CAP knob**.
- **Coordinator:** any node can receive a request and route to the replicas.

## 4. Deep-dives & bottlenecks
- **Conflict resolution:** concurrent writes to the same key → resolve with **version vectors / vector clocks** or **last-write-wins** (simpler, can lose data). Mention the trade-off.
- **Failure detection:** nodes gossip health; a **hinted handoff** lets a temporary substitute hold writes for a down node until it returns.
- **Anti-entropy:** replicas sync using Merkle trees to repair drift.
- **CAP choice:** this design is **AP** (Dynamo-style) — always available, eventually consistent — but tunable toward CP via quorum.

:::tip
The magic words: **consistent hashing** (partitioning) + **replication factor N** + **quorum W/R with W+R>N** (tunable consistency). That trio is the whole answer.
:::
`,
    followups: [
      { q: "How do you make reads consistent with recent writes?", a: "Use quorums: with N replicas, require W + R > N. Then any read set overlaps any write set by at least one node, so a read sees the newest write. You trade latency/availability for consistency by tuning W and R." },
      { q: "Two clients write the same key at the same time on different nodes. What happens?", a: "You get a conflict. Resolve with version vectors/vector clocks to detect concurrent writes (and possibly surface both to the app), or use last-write-wins by timestamp — simpler but can silently drop one write. State the trade-off." },
      { q: "A replica node goes down during writes. How do you stay available?", a: "Hinted handoff: another node temporarily accepts the writes meant for the down node and holds a 'hint'. When the node returns, the hints are handed off to it. Combined with anti-entropy (Merkle-tree sync) to repair any drift." },
    ],
    mistakes: [
      "Not mentioning consistent hashing for partitioning.",
      "Treating consistency as all-or-nothing instead of the tunable W/R quorum.",
      "Ignoring conflict resolution for concurrent writes.",
    ],
  },
  {
    id: "p-crawler",
    tier: 1,
    title: "Design a Web Crawler",
    tags: ["BFS", "Queue", "Bloom filter", "Politeness"],
    md: `
## 1. Requirements & scope
**Functional:** start from seed URLs, download pages, extract links, and keep crawling — to build a search index or dataset.
**Non-functional:** massive scale (billions of pages), **be polite** (don't hammer sites), avoid re-crawling the same URL, handle traps.

## 2. Estimation
- 1B pages/month ≈ ~400 pages/sec. Page ~100 KB → ~100 TB storage. Needs many distributed crawler workers.

## 3. High-level design
- **URL frontier:** a big **queue** of URLs to crawl (essentially BFS over the web graph). Prioritized (important sites first) and **politeness-aware** (per-domain rate limits).
- **Workers:** pull URLs, fetch pages (respect \`robots.txt\`), store raw content, extract new links, push unseen links back to the frontier.
- **Seen-URL check:** before adding a URL, check if already crawled. At billions of URLs, a **Bloom filter** (+ a backing store) makes this memory-efficient.
- **Storage:** raw pages in blob storage (S3-like); metadata in a DB; extracted text → search index.

## 4. Deep-dives & bottlenecks
- **Politeness:** limit requests per domain (e.g. 1/sec/domain) and obey \`robots.txt\`, else you get IP-banned. Partition the frontier by domain.
- **Deduplication:** URL dedupe (Bloom filter) + content dedupe (hash the page; many URLs serve identical content).
- **Traps:** infinite calendars/URLs → cap depth, detect patterns.
- **Distributed coordination:** shard the frontier by domain hash so each domain is handled by one worker group (helps politeness + dedupe).
- **Freshness:** re-crawl popular/changing pages more often.

:::tip
Emphasize **politeness (per-domain rate limits + robots.txt)** and the **Bloom filter for seen-URLs** — those two show you understand real crawling, not just BFS.
:::
`,
    followups: [
      { q: "How do you avoid re-crawling the same URL among billions?", a: "Keep a 'seen' set. Storing every URL in memory is too big, so use a Bloom filter as a fast first check ('definitely not seen' → safe to add). Back it with a persistent store for confirmation. Also dedupe by content hash since different URLs can serve identical pages." },
      { q: "How do you stay polite and not get banned?", a: "Enforce per-domain rate limits (e.g. 1 request/sec/domain) and obey robots.txt. Partition the URL frontier by domain so a single worker/group controls the pace to each site, preventing accidental DoS." },
      { q: "What are crawler traps and how do you handle them?", a: "Pages that generate infinite links (endless calendar dates, session-ID URLs). Handle by capping crawl depth, detecting repetitive URL patterns, normalizing URLs, and limiting pages per domain." },
    ],
    mistakes: [
      "Ignoring politeness/robots.txt (real crawlers get banned).",
      "Trying to store all seen URLs in memory instead of a Bloom filter.",
      "No plan for duplicate content or crawler traps.",
    ],
  },

  // ================= TIER 2 =================
  {
    id: "p-youtube",
    tier: 2,
    title: "Design YouTube / Netflix (video streaming)",
    tags: ["Blob storage", "CDN", "Transcoding", "Queue"],
    md: `
## 1. Requirements & scope
**Functional:** upload video, process it, stream/watch smoothly on any device/network, search.
**Non-functional:** huge storage, global low-latency playback, handle varying bandwidth (adaptive quality).

## 2. Estimation
- Reads (views) ≫ writes (uploads). Video is huge: 500 hrs uploaded/min (YouTube) → petabytes. Streaming bandwidth dominates cost → **CDN is essential**.

## 3. High-level design
- **Upload:** client uploads raw video to **blob storage** (S3-like). Return fast; process async.
- **Transcoding pipeline:** a **queue** feeds workers that convert the video into multiple **resolutions/bitrates** (240p→4K) and split into small **chunks** (HLS/DASH segments). Store chunks in blob storage.
- **Delivery:** chunks pushed to a **CDN**; players stream from the nearest edge. **Adaptive bitrate streaming**: the player picks quality per-chunk based on current bandwidth.
- **Metadata DB:** title, uploader, video→chunk manifest, view counts.
- **Search:** inverted index (Elasticsearch) over titles/descriptions.

## 4. Deep-dives & bottlenecks
- **Why chunks + adaptive bitrate:** smooth playback on changing networks; only fetch what's watched.
- **CDN:** serves the vast majority of bytes near users; origin only for cache misses.
- **View count at scale:** don't increment DB per view — aggregate via events/queue (see Ad-click problem).
- **Transcoding scale:** it's embarrassingly parallel — scale workers with the queue.
- **Thumbnails/preview:** generated in the same pipeline.

:::tip
The two ideas that carry this: **async transcoding pipeline (queue + workers → multiple bitrates/chunks)** and **CDN + adaptive bitrate streaming**. Say those clearly.
:::
`,
    followups: [
      { q: "Why transcode into many resolutions and chunk the video?", a: "Devices and networks vary. Multiple bitrates let the player pick quality that fits current bandwidth (adaptive bitrate). Chunking (small segments) means the player fetches only what's being watched and can switch quality mid-stream without re-downloading, giving smooth playback." },
      { q: "How does the system handle billions of views cheaply?", a: "Serve video chunks from a CDN edge near each viewer — the origin/blob store only handles cache misses. This offloads almost all bandwidth (the dominant cost) and keeps latency low globally." },
      { q: "Upload is huge and slow — how do you keep the API responsive?", a: "Accept the upload to blob storage and return immediately; do transcoding asynchronously via a queue of worker jobs. The video becomes 'processing' then 'ready'. Use resumable/chunked uploads for reliability on big files." },
    ],
    mistakes: [
      "Streaming from your own servers instead of a CDN.",
      "Transcoding synchronously during upload.",
      "Storing video in a database instead of blob storage.",
    ],
  },
  {
    id: "p-uber",
    tier: 2,
    title: "Design Uber / Nearby Drivers (geo)",
    tags: ["Geo-index", "WebSocket", "Matching", "Real-time"],
    md: `
## 1. Requirements & scope
**Functional:** riders request a ride; find nearby available drivers; match; track locations live; update trip state.
**Non-functional:** real-time location updates, low-latency "nearby" search, high availability in a region.

## 2. Estimation
- Millions of drivers sending location every ~4s → high write volume of location updates. "Nearby" queries per ride request.

## 3. High-level design
- **Location ingestion:** drivers send GPS every few seconds over a lightweight channel (WebSocket/HTTP). Store **current** location in a fast in-memory geo store (**Redis Geo**), not the main DB.
- **Geo-indexing:** index driver locations with **geohash** or Redis Geo so "drivers within radius R of (lat,lng)" is fast (search only nearby cells, not all drivers).
- **Matching service:** on a ride request, query nearby available drivers, rank (distance/ETA/rating), offer to the best; handle accept/decline.
- **Trip service + DB:** persistent trip state (requested → matched → ongoing → completed) in SQL (needs transactions/consistency for payments).
- **Notifications/tracking:** push driver location to the rider via WebSocket during the trip.

## 4. Deep-dives & bottlenecks
- **Why a separate geo store:** location writes are massive and ephemeral — keep them in Redis Geo (fast, in-memory), not hammering the transactional DB.
- **Sharding by region:** partition by city/region (geohash prefix) — most queries are local, so this scales naturally and isolates failures.
- **Matching race:** two riders, one driver → use a lock/atomic claim so a driver is offered to one at a time.
- **Surge/ETA:** name-drop; ETA via a routing service.

:::tip
The core is **geo-indexing (geohash / Redis Geo) for fast nearby search** + **region-based sharding** + separating **ephemeral location data** from the **transactional trip data**.
:::
`,
    followups: [
      { q: "How do you find nearby drivers without scanning all of them?", a: "Index locations with a geohash (or Redis Geo). Nearby points share a geohash prefix, so you query only the cells around the rider's location plus neighbors — a small set — instead of computing distance to every driver globally." },
      { q: "Millions of location updates per second — where do you store them?", a: "In an in-memory geo store like Redis Geo, holding only each driver's current location (overwrite on each update). This ephemeral, high-write data should not go to the transactional DB. Trip records (which need durability/consistency) go to SQL." },
      { q: "How do you shard for scale?", a: "By geography (city/region via geohash prefix). Ride matching is inherently local, so most queries stay within one shard. This scales horizontally and isolates a region's load/failures from others." },
    ],
    mistakes: [
      "Scanning all drivers to compute distances (no geo-index).",
      "Writing every GPS ping to the main transactional DB.",
      "Not handling the match race (one driver, two requests).",
    ],
  },
  {
    id: "p-typeahead",
    tier: 2,
    title: "Design Typeahead / Autocomplete",
    tags: ["Trie", "Caching", "Top-K", "Read-heavy"],
    md: `
## 1. Requirements & scope
**Functional:** as the user types a prefix, suggest the top few most-likely completions, ranked by popularity. Fast (< ~100 ms per keystroke).
**Non-functional:** extremely read-heavy (a query per keystroke!), low latency, suggestions reasonably fresh.

## 2. Estimation
- Every keystroke = a request → enormous read volume. Must be cache/memory-served, never a DB scan per keystroke.

## 3. High-level design
- **Data structure:** a **Trie (prefix tree)** where each node stores the **top-K completions** for that prefix (precomputed). Lookup = walk to the prefix node, return its stored top-K. O(prefix length), instant.
- **Ranking:** by popularity/frequency (from search logs). Precompute counts offline.
- **Serving:** keep the Trie **in memory** on suggestion servers; replicate for scale. Front with a cache/CDN for the hottest prefixes.
- **Building the Trie:** a batch/streaming job aggregates query logs → frequencies → rebuilds/updates the Trie periodically.

## 4. Deep-dives & bottlenecks
- **Why store top-K at each node:** avoids computing top completions at query time — just read them. Trades memory/precompute for speed.
- **Updating popularity:** collect query events → aggregate (hourly/daily) → update counts. Real-time trends can use a streaming layer.
- **Huge Trie:** shard by first letter(s) across servers; each server holds part of the prefix space.
- **Personalization/typos:** name-drop (fuzzy matching, per-user boosts).

:::tip
Say **"Trie with precomputed top-K at each node, held in memory, ranked by popularity from logs."** That single sentence is the expected core.
:::
`,
    followups: [
      { q: "Why precompute and store top-K completions at each Trie node?", a: "A query fires on every keystroke, so you can't afford to search/sort at request time. Storing the top-K for each prefix means a lookup is just 'walk to the node, return its list' — O(prefix length). You pay memory and offline precompute to make reads instant." },
      { q: "How do suggestions reflect what's popular / trending?", a: "Collect search query events into logs, aggregate frequencies in a batch or streaming job, and periodically rebuild/update the Trie's stored counts and top-K lists. Trending terms need a faster streaming update path." },
      { q: "The Trie is too big for one machine — what do you do?", a: "Shard the prefix space across servers (e.g. by first character or hash of the prefix), so each server holds and serves a portion. Route each query to the server owning its prefix. Replicate hot shards." },
    ],
    mistakes: [
      "Hitting the database with a LIKE query on every keystroke.",
      "Computing/sorting suggestions at query time instead of precomputing.",
      "Not keeping the structure in memory (latency too high otherwise).",
    ],
  },
  {
    id: "p-dropbox",
    tier: 2,
    title: "Design Dropbox / Google Drive",
    tags: ["Blob storage", "Chunking", "Metadata", "Sync"],
    md: `
## 1. Requirements & scope
**Functional:** upload/download files, sync across a user's devices, share files, version history.
**Non-functional:** durable (never lose files), efficient sync (don't re-upload unchanged data), handle large files.

## 2. Estimation
- Storage-dominated. Many files unchanged between syncs → **only transfer diffs/changed chunks** to save bandwidth.

## 3. High-level design
- **Split files into chunks** (e.g. 4 MB). Store chunks in **blob storage** (S3-like). A file = an ordered list of chunk hashes.
- **Metadata service (DB):** file/folder structure, versions, chunk lists, permissions, device sync state.
- **Deduplication:** name each chunk by its **content hash**. Identical chunks (same file uploaded twice, or unchanged parts) are stored once. On upload, client asks "do you have these hashes?" and only sends missing chunks.
- **Sync:** a client watches for local changes, uploads changed chunks, updates metadata; other devices poll/subscribe for changes and pull new chunks. Use a **notification/long-poll** channel to push "something changed."
- **Download:** fetch chunk list from metadata, pull chunks from blob store/CDN, reassemble.

## 4. Deep-dives & bottlenecks
- **Efficient sync (the key insight):** only changed **chunks** move, not whole files. Editing 1 line of a big file re-uploads one chunk.
- **Conflict resolution:** two devices edit offline → keep both as versions / last-write-wins with a conflict copy.
- **Consistency of metadata:** metadata in SQL (needs transactions); files in blob storage.
- **Sharing & permissions:** ACLs in metadata service.

:::tip
The differentiator is **content-addressed chunking + dedup** → "editing part of a big file only syncs the changed chunk." That efficiency insight is what interviewers reward.
:::
`,
    followups: [
      { q: "How do you avoid re-uploading a whole large file when one part changes?", a: "Split files into fixed-size chunks, each identified by its content hash. Only chunks whose hash changed are uploaded; the file's metadata (ordered chunk-hash list) is updated. So a one-line edit transfers a single chunk, not the whole file." },
      { q: "How do you store the file itself vs its metadata?", a: "File bytes go in blob storage (S3-like) as content-hashed chunks — cheap, durable, scalable. Metadata (folder tree, versions, chunk lists, permissions, sync state) goes in a database (SQL for transactional consistency). Keeping them separate lets each scale on its own terms." },
      { q: "Two devices edit the same file offline. What happens on sync?", a: "You get a conflict. Common resolution: keep both versions (create a 'conflicted copy') or last-write-wins by version vector/timestamp while preserving history so nothing is silently lost. Version history makes recovery possible either way." },
    ],
    mistakes: [
      "Uploading/downloading whole files with no chunking or dedup.",
      "Storing file bytes in the database instead of blob storage.",
      "No conflict handling for concurrent edits.",
    ],
  },
  {
    id: "p-payment",
    tier: 2,
    title: "Design a Payment System",
    tags: ["ACID", "Idempotency", "Consistency", "Reconciliation"],
    md: `
## 1. Requirements & scope
**Functional:** charge a customer, pay a merchant, track balances/ledger, handle refunds. Integrate with payment providers (Stripe/banks).
**Non-functional:** **correctness above all** (never double-charge, never lose money), strong consistency, auditability.

## 2. Estimation
- Volume is lower than social systems but **every transaction must be exact**. This is a **CP / SQL / ACID** problem, not a "scale first" problem.

## 3. High-level design
- **Database:** **SQL with ACID transactions** — money movement must be atomic (debit + credit together). A **double-entry ledger** (every transaction = balanced debit and credit entries) is the professional answer.
- **Idempotency:** every payment request carries an **idempotency key**. Retries with the same key return the original result → **no double charge**. Essential because networks time out and clients retry.
- **Payment flow:** validate → reserve/authorize with provider → capture → record ledger entries in one transaction → emit \`PaymentCompleted\` event.
- **Async side-effects:** receipts, emails, analytics via events/queue (never in the money transaction).
- **State machine:** payment states (pending → authorized → captured → settled / failed / refunded) with clear transitions.

## 4. Deep-dives & bottlenecks
- **Idempotency implementation:** store processed keys with their result; check before acting.
- **Consistency with external provider:** the provider might succeed while your response is lost → **reconciliation**: periodically compare your records with the provider's and fix mismatches. Use webhooks + polling.
- **Exactly-once is impossible; aim for idempotent at-least-once.**
- **Auditability:** immutable ledger, never update/delete entries — append corrections.

:::tip
Say the three magic words up front: **ACID transactions, double-entry ledger, idempotency keys.** Then bring up **reconciliation** with the external provider — that's senior-level depth.
:::
`,
    followups: [
      { q: "A client times out and retries 'charge $50'. How do you prevent a double charge?", a: "Idempotency key on the request. The server records the key with its result; a retry carrying the same key returns the stored result instead of charging again. This is the single most important safeguard in a payment system." },
      { q: "Your call to Stripe succeeds but your server crashes before recording it. How do you recover?", a: "Reconciliation. You can't guarantee exactly-once across systems, so periodically compare your ledger against the provider's records (via webhooks + polling) and repair mismatches — record the missing capture, or refund an orphaned charge. Idempotency keys make replay safe." },
      { q: "Why a double-entry ledger and SQL here?", a: "Money requires correctness and audit. Double-entry (matching debit + credit) makes it impossible to create/destroy money by mistake and is auditable. SQL ACID transactions make the debit and credit atomic — they both happen or neither does. Scale is secondary to being exactly right." },
    ],
    mistakes: [
      "Choosing NoSQL 'for scale' when correctness/transactions matter most.",
      "No idempotency key → double charges on retry.",
      "Forgetting reconciliation with the external provider.",
    ],
  },
  {
    id: "p-scheduler",
    tier: 2,
    title: "Design a Distributed Job Scheduler",
    tags: ["Queue", "Leader election", "At-least-once", "Idempotency"],
    md: `
## 1. Requirements & scope
**Functional:** schedule jobs to run at a time (once) or on a recurring schedule (cron); run them reliably across many worker machines.
**Non-functional:** don't miss jobs, don't run a job twice (or make running twice safe), scale to millions of jobs, survive worker failures.

## 2. Estimation
- Millions of scheduled jobs; spikes at round times (many crons at midnight). Must spread load.

## 3. High-level design
- **Job store (DB):** job definition, schedule, next-run time, status. Index on \`next_run_time\`.
- **Scheduler:** periodically queries "jobs due now" and pushes them onto a **message queue**. Workers pull and execute.
- **Workers:** stateless, pull jobs, execute, report success/failure. Scale horizontally.
- **Avoiding duplicate dispatch:** only one scheduler should pick a due job → use **leader election** (etcd/ZooKeeper) or atomically claim jobs in the DB (\`UPDATE ... WHERE status='pending'\`).
- **Recurring jobs:** on completion, compute the next run time and reschedule.

## 4. Deep-dives & bottlenecks
- **At-least-once vs exactly-once:** guaranteeing exactly-once is very hard; deliver **at-least-once** and make jobs **idempotent** so a re-run is harmless.
- **Failure handling:** if a worker dies mid-job, a visibility timeout returns the job to the queue for retry; use a **dead-letter queue** for repeatedly failing jobs.
- **Thundering herd at midnight:** add jitter / spread execution to avoid all crons firing at once.
- **Time correctness:** rely on the scheduler's due-time query, not sleeping timers.

:::tip
Key tensions: **exactly-once is impractical → at-least-once + idempotent jobs**, and **who dispatches a due job once → leader election or atomic DB claim.** Nail those two.
:::
`,
    followups: [
      { q: "How do you ensure a due job is dispatched only once even with multiple schedulers?", a: "Either elect a single leader scheduler (etcd/ZooKeeper) that owns dispatch, or let any scheduler atomically claim a job in the DB (UPDATE ... SET status='claimed' WHERE id=? AND status='pending') so only one claim succeeds. Both prevent duplicate dispatch." },
      { q: "A worker crashes halfway through a job. What happens?", a: "The queue's visibility timeout expires (no ack received) and the job becomes visible again for another worker to retry. Because you can't guarantee exactly-once, jobs are designed idempotent so a retry after partial execution is safe. Repeated failures go to a dead-letter queue." },
      { q: "Thousands of cron jobs are set for midnight. Problem and fix?", a: "A thundering herd — a huge spike of simultaneous executions overloads workers/downstream. Fix by adding jitter to scheduled times, spreading execution across a window, and auto-scaling workers on queue depth." },
    ],
    mistakes: [
      "Assuming exactly-once execution instead of at-least-once + idempotency.",
      "Multiple schedulers dispatching the same job (no leader/claim).",
      "No retry path when a worker dies mid-job.",
    ],
  },

  // ================= TIER 3 =================
  {
    id: "p-ticketmaster",
    tier: 3,
    title: "Design Ticketmaster (flash-sale inventory)",
    tags: ["Locking", "Reservations", "Consistency", "Concurrency"],
    md: `
## 1. Requirements & scope
**Functional:** browse events, see available seats, book a specific seat, pay. The hard part: **thousands of people compete for the same seats at once** (flash sale).
**Non-functional:** **no double-booking** (strong consistency on seats), handle massive concurrent demand spikes, fair.

## 2. Estimation
- Reads (browsing) huge; the contention is on a **small hot set** of seats during onsale. This is a **concurrency correctness** problem.

## 3. High-level design
- **Inventory in SQL** with transactions — a seat has states \`available → reserved → booked\`.
- **Reservation with a hold:** when a user selects a seat, **reserve** it for a short window (e.g. 10 min) using an atomic conditional update: \`UPDATE seats SET status='reserved', hold_until=... WHERE seat_id=? AND status='available'\`. If it affects 1 row, you got it; 0 rows → someone beat you.
- **Timeout release:** if payment isn't completed before \`hold_until\`, a job frees the seat.
- **Queue/waiting room:** during huge onsales, put users in a **virtual waiting room** and admit them at a controlled rate so the system isn't crushed.
- **Payment:** on success, \`reserved → booked\`.

## 4. Deep-dives & bottlenecks
- **Preventing double-booking:** the atomic conditional update (or SELECT ... FOR UPDATE / distributed lock) ensures only one wins a seat. This is the crux.
- **Hot-row contention:** popular events hammer the same rows → the waiting room + short critical sections keep it manageable.
- **Consistency choice:** this is firmly **CP** — better to reject than double-sell.
- **Fairness:** queue order; prevent bots (rate limits, captcha).

:::tip
The whole problem is **atomic seat reservation to prevent double-booking** + **a waiting room to shed the flash-sale spike.** Lead with strong consistency (CP) — never suggest eventual consistency for seat inventory.
:::
`,
    followups: [
      { q: "Ten thousand people click the same seat simultaneously. How does exactly one get it?", a: "An atomic conditional update: UPDATE seats SET status='reserved' WHERE seat_id=? AND status='available'. The database serializes these; exactly one update affects a row (that user wins), the rest affect zero rows and are told the seat is taken. Alternatively SELECT ... FOR UPDATE or a distributed lock." },
      { q: "A user reserves a seat but never pays. How is it freed?", a: "The reservation carries a hold_until timestamp. A background job (or lazy check on next read) releases seats whose hold expired back to 'available'. This prevents inventory from being locked up by abandoned carts." },
      { q: "How do you survive the onsale traffic spike itself?", a: "A virtual waiting room queues users and admits them at a controlled rate the backend can handle, turning a spike into a steady stream. Combine with caching for browse traffic, rate limiting, and bot protection so real users get fair access." },
    ],
    mistakes: [
      "Suggesting eventual consistency for seat inventory (double-booking).",
      "Checking availability then booking in two steps (race condition) instead of one atomic update.",
      "No hold/timeout, so unpaid reservations lock seats forever.",
    ],
  },
  {
    id: "p-googledocs",
    tier: 3,
    title: "Design Google Docs (collaborative editing)",
    tags: ["WebSocket", "OT/CRDT", "Real-time", "Conflict"],
    md: `
## 1. Requirements & scope
**Functional:** multiple users edit the same document simultaneously; everyone sees changes in near real-time; no edits lost; cursors/presence.
**Non-functional:** low latency, converge to the same final document for everyone, work with brief disconnects.

## 2. Estimation
- Per-doc concurrency is small (a handful of editors) but there are millions of docs. The challenge is **conflict-free merging of concurrent edits**, not raw scale.

## 3. High-level design
- **Connection:** editors connect via **WebSocket** to a document server that coordinates that doc's session.
- **The core problem — concurrent edits:** two people type at the same position at once. You can't just overwrite. Two known solutions (name them):
  - **OT (Operational Transformation):** transform each edit against concurrent edits so they apply consistently (what Google Docs actually uses).
  - **CRDT (Conflict-free Replicated Data Type):** data structures designed so concurrent edits **always merge** deterministically without a central coordinator.
- **Model edits as operations** ("insert 'x' at pos 5", "delete pos 3"), not full-document saves. Broadcast ops to all editors; each applies them (after transform/merge) to converge.
- **Persistence:** store the op log + periodic snapshots so a doc can be rebuilt and late-joiners synced.

## 4. Deep-dives & bottlenecks
- **Convergence:** OT/CRDT guarantee everyone ends with the same document regardless of order/timing.
- **Offline edits:** buffer ops locally; on reconnect, merge via the same mechanism.
- **Presence/cursors:** lightweight ephemeral messages over the same channel.
- **Snapshots:** compact the op log periodically for fast load.

:::tip
You are **not** expected to implement OT/CRDT. You ARE expected to (1) model edits as **operations**, (2) name **OT or CRDT** as the conflict-resolution approach, and (3) say edits broadcast over **WebSocket** and converge. That's a pass.
:::
`,
    followups: [
      { q: "Two users insert text at the same position at the same time. How do you avoid losing an edit or diverging?", a: "Model each change as an operation and reconcile concurrent ops with OT (Operational Transformation) — transform one op against the other so both apply in a consistent order — or use a CRDT that merges concurrent edits deterministically. Both guarantee all replicas converge to the same document." },
      { q: "Why send operations instead of saving the whole document?", a: "Full-document saves would clobber each other and can't merge concurrent edits. Small operations ('insert x at 5') can be transformed/merged, broadcast cheaply in real time, replayed to rebuild the doc, and used to sync a user who was briefly offline." },
      { q: "How does a user who was offline for a minute catch up?", a: "Their local edits are buffered as operations; on reconnect they send those and receive the ops they missed. OT/CRDT merges both sides so everyone re-converges. Periodic snapshots + the op log let the server bring any client up to date quickly." },
    ],
    mistakes: [
      "Saving whole-document overwrites (last writer wins, edits lost).",
      "Not naming OT or CRDT as the conflict-resolution approach.",
      "Trying to fully implement OT on the whiteboard instead of describing it.",
    ],
  },
  {
    id: "p-adclick",
    tier: 3,
    title: "Design an Ad Click Aggregator (real-time analytics)",
    tags: ["Streaming", "Kafka", "Aggregation", "Idempotency"],
    md: `
## 1. Requirements & scope
**Functional:** record billions of ad clicks; show advertisers near-real-time aggregated metrics (clicks per ad per minute/hour); support queries by time range.
**Non-functional:** massive write volume, low-latency dashboards, accuracy (don't grossly over/under count), handle late/duplicate events.

## 2. Estimation
- Billions of clicks/day → **hundreds of thousands of writes/sec**. Can't update a DB row per click. This is a **streaming aggregation** problem.

## 3. High-level design
- **Ingest:** click events go to a **log/stream (Kafka)** — it absorbs the firehose and buffers.
- **Stream processing:** a processor (Flink/Spark Streaming/Kafka Streams) consumes events and **aggregates in time windows** (e.g. per-minute counts per ad). Writes rolled-up counts, not raw clicks, to a fast store.
- **Storage:** a time-series / OLAP store (e.g. Druid, ClickHouse) for fast range queries; pre-aggregated by minute → roll up to hour/day.
- **Query API:** dashboards read pre-aggregated counts → instant.
- **Raw events** also archived cheaply (S3) for reprocessing/audits.

## 4. Deep-dives & bottlenecks
- **Why pre-aggregate:** you can't scan billions of rows per dashboard load; aggregate on the way in (write time) so reads are cheap.
- **Duplicates/idempotency:** the same click may arrive twice (retries) → dedupe by click ID, or use approximate counting; exactly-once in streaming is hard — often "effectively once" with idempotent writes.
- **Late events:** a click arrives after its window closed → allow a grace period / update the window (watermarks).
- **Hot ads:** a viral ad skews one key → partition/shard the aggregation.

:::tip
The pattern is generic and reusable for ANY metrics system: **stream (Kafka) → windowed aggregation (Flink) → pre-aggregated OLAP store → fast reads.** Say "pre-aggregate on write so reads are cheap."
:::
`,
    followups: [
      { q: "Why not just increment a counter row in a database per click?", a: "At hundreds of thousands of clicks/sec, per-click DB writes and lock contention on hot counters would collapse. Instead, stream events into Kafka and aggregate in time windows with a stream processor, writing rolled-up counts. Reads hit small pre-aggregated tables, not billions of raw rows." },
      { q: "The same click event is delivered twice. How do you avoid over-counting?", a: "Give each click a unique ID and dedupe (idempotent aggregation), or accept approximate counts. True exactly-once is very hard in streaming; teams usually aim for 'effectively once' via idempotent writes keyed by event ID, plus reconciliation against archived raw events." },
      { q: "A click arrives 5 minutes late, after its minute-window was written. What happens?", a: "Use watermarks and a grace period: keep windows open a bit past their end to absorb late events, then finalize. Very late events can update the stored aggregate or be handled in a periodic batch correction from the archived raw logs." },
    ],
    mistakes: [
      "Incrementing a DB row per click (write bottleneck).",
      "Aggregating at read time by scanning raw events.",
      "Ignoring duplicate and late events entirely.",
    ],
  },
  {
    id: "p-metrics",
    tier: 3,
    title: "Design a Metrics / Logging / Monitoring System",
    tags: ["Time-series", "Streaming", "Retention", "Alerting"],
    md: `
## 1. Requirements & scope
**Functional:** collect metrics/logs from thousands of servers; store them; query/graph them; alert when thresholds break (think Datadog/Prometheus).
**Non-functional:** huge write volume, fast time-range queries, cost-efficient long-term storage, reliable alerting.

## 2. Estimation
- Thousands of hosts × hundreds of metrics × every 10s → millions of data points/sec. Write-heavy, append-only, time-ordered.

## 3. High-level design
- **Agents** on each host push metrics/logs to a **collection pipeline** (often via a stream/queue for buffering).
- **Storage:** a **time-series database (TSDB)** (Prometheus, InfluxDB, or columnar like ClickHouse) — optimized for append-only, time-ordered data and range queries. Logs → an index (Elasticsearch) or cheap object storage + index.
- **Downsampling / retention:** keep raw data short-term (high resolution), **roll up** to coarser resolution for long-term (1-min → 1-hour averages). Old raw data expires. Controls cost.
- **Query/dashboard:** query by metric + time range + tags; render graphs.
- **Alerting engine:** evaluates rules on the stream ("error rate > 5% for 5 min") → fires to the notification system.

## 4. Deep-dives & bottlenecks
- **Why a TSDB, not SQL:** time-series workloads are append-only and time-ranged; TSDBs compress and query them far more efficiently.
- **Cardinality explosion:** too many unique tag combinations blows up storage — a real gotcha; limit high-cardinality labels.
- **Percentiles:** store histograms to compute p95/p99, not just averages.
- **Alert reliability:** dedupe/group alerts, avoid storms, ensure the alert path itself is highly available.

:::tip
Reuse the streaming pattern from the ad-click problem, plus two specifics: **time-series DB** and **downsampling/retention for cost.** Mention **cardinality** as a gotcha to sound experienced.
:::
`,
    followups: [
      { q: "Why use a time-series database instead of a normal SQL table?", a: "Metrics are append-only, time-ordered, and queried by time range + tags. TSDBs exploit that: heavy compression of sequential points, fast range scans, and built-in downsampling. A general SQL table would bloat and query slowly at millions of points/sec." },
      { q: "How do you store years of metrics without exploding storage/cost?", a: "Downsampling + retention tiers: keep high-resolution raw data for a short window, roll it up into coarser aggregates (1-min → 1-hour → 1-day) for longer horizons, and expire raw data. You keep long-term trends cheaply while retaining recent detail." },
      { q: "What's the classic scaling gotcha in metrics systems?", a: "Cardinality explosion — each unique combination of metric + tag values is a separate series. Adding a high-cardinality tag (like user_id or request_id) can create millions of series and overwhelm storage/memory. Limit high-cardinality labels; put those in logs/traces instead." },
    ],
    mistakes: [
      "Using a general SQL DB instead of a time-series store.",
      "No downsampling/retention (unbounded cost).",
      "Adding high-cardinality tags that explode the series count.",
    ],
  },
  {
    id: "p-objectstore",
    tier: 3,
    title: "Design an Object Store (S3-like)",
    tags: ["Blob storage", "Replication", "Metadata", "Durability"],
    md: `
## 1. Requirements & scope
**Functional:** store and retrieve arbitrary **objects** (files/blobs) by key, organized in buckets; \`PUT\`, \`GET\`, \`DELETE\`. Handle tiny and huge objects.
**Non-functional:** extreme **durability** (never lose data — "11 nines"), high availability, virtually unlimited scale, cheap.

## 2. Estimation
- Exabytes of data, trillions of objects. Durability is the headline requirement — data loss is unacceptable.

## 3. High-level design
- **Split into two planes:**
  - **Metadata service:** maps \`bucket + key → where the object's data lives\` (which storage nodes/chunks), size, checksum, version. A scalable DB.
  - **Data storage:** the actual bytes on many commodity storage nodes, split into chunks for large objects.
- **Durability via redundancy:** either **replicate** each chunk N times across machines/racks/datacenters, or use **erasure coding** (split into k data + m parity fragments; survive losing m — far cheaper than 3× replication for the same durability). Mention erasure coding for big-object efficiency.
- **Large uploads:** multipart/chunked upload; assemble by chunk list.
- **Read path:** metadata lookup → fetch chunks → stream to client (CDN in front for hot public objects).

## 4. Deep-dives & bottlenecks
- **Durability mechanics:** spread copies/fragments across failure domains (racks, AZs); background scrubbing verifies checksums and re-replicates lost fragments.
- **Consistency:** modern S3 is read-after-write consistent for new objects; older designs were eventually consistent — mention the trade-off.
- **Deletes & versioning:** soft-delete/versioning to prevent accidental loss.
- **Small-object overhead:** metadata per object can dominate for tiny objects; pack them.

:::tip
Two ideas win this: **separate metadata plane from data plane**, and **durability via replication OR erasure coding across failure domains + background scrubbing.** Naming **erasure coding** signals depth.
:::
`,
    followups: [
      { q: "How do you achieve extreme durability (never lose an object)?", a: "Redundancy across failure domains: replicate each chunk to multiple nodes in different racks/datacenters, or use erasure coding (k data + m parity fragments) so you can lose up to m fragments and still rebuild. Background scrubbing continuously verifies checksums and re-creates any lost redundancy before more failures accumulate." },
      { q: "Replication vs erasure coding — when each?", a: "3× replication is simple and fast to read/recover but stores 3× the data. Erasure coding (e.g. 10+4) gives similar or better durability at ~1.4× overhead — much cheaper — at the cost of more CPU and complexity to reconstruct on read/repair. Use replication for hot/small objects, erasure coding for large/cold data." },
      { q: "Why separate metadata from the object data?", a: "They have different needs. Metadata (key → location, size, checksum, version) is small, frequently queried, and needs a scalable indexed database. Object bytes are huge and need cheap, durable, streamable blob storage. Separating them lets each scale and be optimized independently." },
    ],
    mistakes: [
      "Storing object bytes in a database instead of a dedicated data plane.",
      "Only saying '3x replication' without mentioning failure domains or erasure coding.",
      "Ignoring background scrubbing / checksum verification for durability.",
    ],
  },
  {
    id: "p-leaderboard",
    tier: 3,
    title: "Design a Leaderboard / Ranking System",
    tags: ["Redis sorted set", "Ranking", "Real-time", "Sharding"],
    md: `
## 1. Requirements & scope
**Functional:** track player scores; show the **top N** players; show a player's **rank**; update scores in real time. Optional: per-region/time-window boards (daily/weekly).
**Non-functional:** fast reads (top-N and rank), fast score updates, scale to millions of players.

## 2. Estimation
- Millions of players, frequent score updates, very frequent leaderboard reads. Computing rank by scanning/sorting the whole DB per request is far too slow.

## 3. High-level design
- **Use a Redis Sorted Set (ZSET).** It keeps members ordered by score automatically:
  - Update score: \`ZADD board <score> <player>\` — O(log n).
  - Top N: \`ZREVRANGE board 0 N-1\` — instant.
  - A player's rank: \`ZREVRANK board <player>\` — O(log n).
  This single data structure solves the whole problem elegantly — say it early.
- **Durability:** Redis is the fast serving layer; also persist scores in a durable DB (source of truth) and rebuild the ZSET if needed.
- **Time-windowed boards:** separate ZSETs per window (daily/weekly), expire old ones.

## 4. Deep-dives & bottlenecks
- **Why not SQL ORDER BY?** Ranking millions of rows per request is expensive; a sorted set maintains order incrementally so rank/top-N are logarithmic/instant.
- **Scale beyond one Redis:** shard by region/segment; for a global rank across shards, approximate or merge top-N from each shard.
- **Ties:** break by timestamp (encode into the score or use a secondary sort).
- **Hot updates:** batching / write-behind to the durable store.

:::tip
This is the one problem with a near-perfect off-the-shelf answer: **Redis Sorted Set** gives top-N and rank in O(log n). Lead with it, then discuss durability (DB as source of truth) and sharding for global scale.
:::
`,
    followups: [
      { q: "Why is a Redis sorted set better than SELECT ... ORDER BY score LIMIT N?", a: "A sorted set maintains order incrementally as scores change, so top-N is an instant range read and a player's rank is O(log n). SQL ORDER BY must sort (or scan an index over) millions of rows per query, and computing an arbitrary player's rank is especially expensive. The ZSET is purpose-built for exactly these two operations." },
      { q: "Redis is in-memory — what if it loses data?", a: "Keep the durable database as the source of truth for scores (every update writes there too, possibly write-behind). Redis is the fast serving/index layer; if it's lost, rebuild the sorted set from the DB. You can also enable Redis persistence (AOF/RDB) and replication to reduce recovery time." },
      { q: "How do you scale a global leaderboard beyond one Redis node?", a: "Shard players across multiple sorted sets (by region or hash). Per-shard top-N and rank stay fast. For a global top-N, fetch top-N from each shard and merge. Exact global rank across shards is expensive, so it's often approximated or computed periodically rather than per request." },
    ],
    mistakes: [
      "Computing ranks with SQL ORDER BY over millions of rows per request.",
      "Treating in-memory Redis as the only copy (no durable source of truth).",
      "Not addressing global ranking when sharded.",
    ],
  },
];
