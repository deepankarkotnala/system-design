// Track A — Core Concepts. Interview-first: every lesson says how it shows up
// in interviews and what to say / avoid. Simple language on purpose.

export const CONCEPTS = [
  // ===== A1. Foundations =====
  {
    id: "c-apis",
    module: "A1. Foundations",
    title: "Client–Server & APIs (REST, gRPC, WebSocket)",
    read: 10,
    md: `
Almost every system is a **client** (phone, browser) talking to a **server** over the network. The rules for that conversation are the **API**.

## The three you must know

| Style | One-line mental model | Use when |
| REST (HTTP) | "Ask for a thing by URL, get JSON back" | Default for almost everything |
| gRPC | "Faster, binary REST for server-to-server" | Internal microservices, low latency |
| WebSocket | "Keep the line open, both sides can talk" | Chat, live feeds, notifications |

## REST in 30 seconds
- \`GET /users/42\` → read. \`POST /users\` → create. \`PUT/PATCH\` → update. \`DELETE\` → delete.
- **Stateless**: each request carries everything the server needs (like an auth token). The server remembers nothing between calls.

:::tip
When asked "how do client and server talk?", answer: **"REST over HTTP with JSON for the public API; gRPC between internal services; WebSocket if we need the server to push updates in real time."** That one sentence covers 90% of cases.
:::

:::avoid
Don't say "WebSocket for everything." Interviewers hear that as *"doesn't understand it costs an open connection per user."* Use it only when the server must **push** data.
:::
`,
    quiz: [
      { q: "A chat app needs the server to instantly push new messages to online users. Best choice?", options: ["REST polling every second", "WebSocket", "gRPC only"], answer: 1 },
      { q: "What does 'stateless' mean for a REST server?", options: ["It has no database", "Each request carries all info needed; server keeps no memory between requests", "It never crashes"], answer: 1 },
    ],
  },
  {
    id: "c-latency",
    module: "A1. Foundations",
    title: "Latency vs Throughput (+ the numbers to quote)",
    read: 8,
    md: `
Two words interviewers love.

- **Latency** = how long *one* request takes (e.g. 50 ms). "Speed."
- **Throughput** = how *many* requests per second you handle (e.g. 10,000 QPS). "Volume."

They are different. A system can be fast (low latency) but handle few users, or slow but massive. You optimize each differently.

## Numbers worth memorizing (order of magnitude)
| Operation | Time |
| Read from memory (RAM) | ~100 nanoseconds |
| Read from SSD | ~100 microseconds (1,000× slower than RAM) |
| Network round trip, same datacenter | ~0.5 ms |
| Network round trip, cross-continent | ~100–150 ms |
| Read from disk (HDD) | ~10 ms |

**The lesson:** memory ≫ SSD ≫ network ≫ disk. This is *why caching exists* and *why we keep data close to users*.

:::say
"A cross-region round trip is ~100 ms, so I'll cache hot data near the user and avoid chatty cross-region calls." Quoting one real number makes you sound experienced.
:::
`,
    quiz: [
      { q: "Reading from RAM vs SSD — roughly how much faster is RAM?", options: ["Same", "~10×", "~1,000×"], answer: 2 },
      { q: "You handle 50,000 requests/second. That is a measure of…", options: ["Latency", "Throughput", "Bandwidth"], answer: 1 },
    ],
  },
  {
    id: "c-estimation",
    module: "A1. Foundations",
    title: "Back-of-the-Envelope Estimation",
    read: 12,
    md: `
Interviewers ask you to estimate scale **out loud**. They're checking you can reason with numbers, not that you're exact.

## The recipe
1. **Users** → Daily Active Users (DAU).
2. **Actions per user per day** → total actions/day.
3. **÷ 86,400** (seconds/day) → average QPS.
4. **× 2 to 3** → peak QPS (traffic isn't flat).
5. **Storage** = items/day × size/item × retention.

## Worked example: a Twitter-like feed
- 200M DAU, each reads feed 10×/day → 2B reads/day.
- 2B ÷ 86,400 ≈ **~23,000 QPS average**, peak ~**50,000 QPS**.
- Tweets: 200M users × 0.5 tweets/day = 100M tweets/day. At 300 bytes each → **30 GB/day** → ~11 TB/year.

## Round numbers to know
- 1 day ≈ **86,400 s** (≈ 100k for quick math).
- 1 million requests/day ≈ **~12 QPS**. (Handy shortcut.)
- Char/short text ≈ 1 byte; a tweet ≈ 300 bytes; a photo ≈ 1–2 MB.

:::tip
Say "**I'll round 86,400 to 100,000 for easy math**" — interviewers *love* this; it shows you optimize for speed under pressure.
:::

:::warn
Don't get lost in precise arithmetic. "About 50k QPS, so I need multiple servers behind a load balancer" is the point — the exact digit is not.
:::
`,
    quiz: [
      { q: "1 million requests per day is roughly how many QPS?", options: ["~12 QPS", "~1,000 QPS", "~100 QPS"], answer: 0 },
      { q: "Why multiply average QPS by 2–3?", options: ["For safety margin against peak traffic", "Because servers are slow", "To count failures"], answer: 0 },
    ],
  },

  // ===== A2. Scaling Basics =====
  {
    id: "c-scaling",
    module: "A2. Scaling Basics",
    title: "Vertical vs Horizontal Scaling",
    read: 8,
    md: `
Your one server is overloaded. Two ways out:

- **Vertical scaling ("scale up")**: buy a bigger server (more CPU/RAM). Easy, but has a ceiling and one machine = one point of failure.
- **Horizontal scaling ("scale out")**: add *more* servers and split the work. Nearly unlimited, survives a machine dying — but you now need a **load balancer** and your servers must be **stateless**.

| | Vertical | Horizontal |
| Effort | Low (just upgrade) | Higher (LB, coordination) |
| Ceiling | Hardware limit | Practically none |
| Failure | Single point | Survives node loss |

:::say
"I'll scale horizontally behind a load balancer so we have no single point of failure and can grow by adding cheap machines." This is the expected answer at scale.
:::

:::tip
Horizontal scaling only works if servers are **stateless** (next lesson). If a server stores user session in memory, you can't freely add/remove servers.
:::
`,
    quiz: [
      { q: "Main advantage of horizontal scaling over vertical?", options: ["Cheaper hardware always", "No hard ceiling + survives a server dying", "No load balancer needed"], answer: 1 },
      { q: "What must be true for horizontal scaling to work smoothly?", options: ["Servers are stateless", "Servers share one hard drive", "Only one database"], answer: 0 },
    ],
  },
  {
    id: "c-lb",
    module: "A2. Scaling Basics",
    title: "Load Balancers",
    read: 9,
    md: `
A **load balancer (LB)** sits in front of your servers and spreads incoming requests across them. It's the traffic cop that makes horizontal scaling possible.

## What it does
- Distributes requests so no server is overloaded.
- **Health checks**: stops sending traffic to a dead server.
- Gives clients one address; hides how many servers exist behind it.

## How it decides where to send (algorithms)
- **Round robin**: take turns. Simple default.
- **Least connections**: send to the least-busy server. Good for uneven work.
- **IP hash / consistent hash**: same client → same server (useful for sticky sessions or caching).

## L4 vs L7
- **L4** (transport): routes by IP/port. Fast, dumb.
- **L7** (application): reads the HTTP request, can route by URL path (\`/images\` → image servers). Smarter, slightly slower.

:::tip
Mention **health checks** unprompted — "the LB health-checks servers and routes around failures." It shows you think about reliability, not just speed.
:::
`,
    quiz: [
      { q: "An L7 load balancer can do what an L4 cannot?", options: ["Route based on the URL path", "Handle more traffic", "Run without servers"], answer: 0 },
      { q: "What lets the LB avoid sending traffic to a crashed server?", options: ["Round robin", "Health checks", "IP hashing"], answer: 1 },
    ],
  },
  {
    id: "c-stateless",
    module: "A2. Scaling Basics",
    title: "Stateless Services & Sessions",
    read: 8,
    md: `
A **stateless** service keeps no per-user memory between requests. Any server can handle any request. This is the secret that makes horizontal scaling easy.

## The problem with state
If server A remembers "user 42 is logged in" in its own memory, and the load balancer later sends user 42 to server B, server B has no idea who they are. Login breaks.

## Fixes
1. **Store session in a shared place** — a fast store like Redis. All servers read from it. (Most common.)
2. **Put state in the client** — a signed token (JWT) the client sends every request. Server verifies it, stores nothing.
3. **Sticky sessions** — LB always sends a user to the same server. Works, but breaks when that server dies, and unbalances load. Avoid if possible.

:::say
"I'll keep app servers stateless and put session data in Redis (or a JWT), so any server can serve any request and I can add/remove servers freely."
:::

:::avoid
Don't rely on **sticky sessions** as your main design — interviewers see it as a crutch that hurts scalability and failure recovery.
:::
`,
    quiz: [
      { q: "Best way to keep app servers stateless but still track logged-in users?", options: ["Store session in shared Redis or a JWT token", "Save it to each server's local memory", "Restart servers often"], answer: 0 },
      { q: "Why avoid sticky sessions as the primary approach?", options: ["They're illegal", "They unbalance load and break when a server dies", "They need more RAM"], answer: 1 },
    ],
  },

  // ===== A3. Databases =====
  {
    id: "c-sqlnosql",
    module: "A3. Databases",
    title: "SQL vs NoSQL — When to Say Which",
    read: 11,
    md: `
The most common database question. You don't need deep expertise — you need to pick correctly and justify it in one sentence.

## SQL (relational: PostgreSQL, MySQL)
- Data in **tables** with a fixed schema. Rows relate to each other.
- **Strong consistency** and **transactions** (ACID) — great when correctness matters (money!).
- Powerful queries with JOINs.
- Scales **up** easily; scaling **out** (sharding) is harder.

## NoSQL (Cassandra, DynamoDB, MongoDB)
- Flexible schema; types: key-value, document, wide-column, graph.
- Built to **scale out** across many machines.
- Super fast for simple lookups by key; usually **eventually consistent**.
- Weak/no JOINs — you design tables around your queries.

## The picker
| Need | Pick |
| Transactions, money, complex queries | **SQL** |
| Massive scale, simple key lookups, high write volume | **NoSQL** |
| Flexible/changing data shape | **NoSQL (document)** |
| Relationships & reporting | **SQL** |

:::say
"I'll use PostgreSQL for the core data because I need transactions, and a NoSQL store like Cassandra for the high-volume feed/timeline where I only look up by key." Mixing both is a strong, realistic answer.
:::

:::warn
"NoSQL because it's web-scale" with no reason is a red flag. Always tie the choice to **consistency needs** and **access pattern**.
:::
`,
    quiz: [
      { q: "You're designing a payments ledger. Which database and why?", options: ["NoSQL for scale", "SQL for transactions/consistency", "Either, doesn't matter"], answer: 1 },
      { q: "NoSQL databases are usually designed to…", options: ["Scale out across many machines", "Run only on one server", "Replace all SQL"], answer: 0 },
    ],
  },
  {
    id: "c-index",
    module: "A3. Databases",
    title: "Indexing",
    read: 8,
    md: `
An **index** is like the index at the back of a book: instead of scanning every page (every row), you jump straight to what you want.

## Why it matters
- Without an index, finding a user by email scans the **whole table** (slow: O(n)).
- With an index on \`email\`, the DB uses a sorted structure (usually a **B-tree**) to find it in ~O(log n). Huge speedup on reads.

## The trade-off (this is the interview point)
- Indexes make **reads faster** but **writes slower** — every insert/update must also update the index.
- Indexes take **extra storage**.
- So: index the columns you **search/filter/sort by**, not everything.

:::say
"I'll add an index on the columns we query most — like \`user_id\` and \`created_at\` — knowing it speeds reads but slightly slows writes and uses more space."
:::

:::tip
If asked "this query is slow, what do you do?" — **"add an index on the filtered column"** is often the first, correct answer.
:::
`,
    quiz: [
      { q: "What's the main trade-off of adding an index?", options: ["Faster reads but slower writes + more storage", "Slower reads", "Nothing, always add them"], answer: 0 },
      { q: "A query filtering by 'email' is slow. First fix?", options: ["Add more RAM", "Add an index on email", "Delete rows"], answer: 1 },
    ],
  },
  {
    id: "c-replication",
    module: "A3. Databases",
    title: "Replication (Leader–Follower)",
    read: 9,
    md: `
**Replication** = keeping copies of your database on multiple machines. Two big reasons: **survive failures** and **handle more reads**.

## Leader–follower (most common)
- **Leader** (primary) handles all **writes**.
- **Followers** (replicas) copy the leader's data and serve **reads**.
- If the leader dies, a follower is promoted (**failover**).

## What it buys you
- **Read scaling**: send reads to many followers.
- **High availability**: a copy survives if one machine dies.
- **Geo**: put replicas near users for faster reads.

## The catch: replication lag
Followers are slightly behind the leader. A user might write data, then read from a follower that hasn't caught up and *not see their own change*. This is **eventual consistency**.
- Fix for "read your own writes": read from the leader right after a write.

:::say
"Leader handles writes, followers serve reads and give us failover. I'll watch out for replication lag — for read-your-own-writes, I'll route that user's reads to the leader briefly."
:::
`,
    quiz: [
      { q: "In leader–follower replication, writes go to…", options: ["Any replica", "Only the leader", "The load balancer"], answer: 1 },
      { q: "'Replication lag' can cause what user-visible problem?", options: ["Data loss always", "Reading a follower that hasn't caught up, missing your own recent write", "Slower writes"], answer: 1 },
    ],
  },
  {
    id: "c-sharding",
    module: "A3. Databases",
    title: "Sharding & Consistent Hashing",
    read: 12,
    md: `
When one database can't hold all your data or handle all writes, you **shard**: split the data across multiple machines. Each shard holds a slice.

## How to split?
- By **hash of a key** (e.g. \`hash(user_id) % N\`): spreads data evenly. But if N changes, almost everything moves. 😱
- By **range** (e.g. users A–M / N–Z): easy, but can create hotspots (one shard too busy).

## Consistent hashing (the fix for the % N problem)
Imagine a **ring** of positions 0→max. Place servers on the ring. To find a key's shard, hash the key and walk clockwise to the next server.
- **Add or remove a server → only the neighboring keys move**, not everything.
- Used by Cassandra, DynamoDB, CDNs, distributed caches.

\`\`\`
      [S1]
   k3      k1
 [S3]  ● ring ●  [S2]
   k2      key→ walks clockwise to next server
\`\`\`

:::say
"I'll shard by \`user_id\` using **consistent hashing** so adding capacity only remaps a small fraction of keys, avoiding a full reshuffle."
:::

:::warn
Picking a bad **shard key** causes hotspots (e.g. sharding by country when 80% of users are in one country). Choose a key with **high cardinality and even distribution**.
:::

Try the code (see the Python tab): a minimal consistent-hash ring.
`,
    quiz: [
      { q: "Why is consistent hashing better than hash % N for sharding?", options: ["It's faster to compute", "Adding/removing a server moves only a few keys, not all of them", "It needs no key"], answer: 1 },
      { q: "A 'hotspot' shard usually comes from…", options: ["Too much RAM", "A poorly chosen shard key with uneven distribution", "Using SSDs"], answer: 1 },
    ],
    code: {
      statement: "Implement a consistent-hash ring. add_node places nodes on the ring; get_node(key) returns which node a key maps to by walking clockwise. Use the provided stable_hash.",
      fn: "run_demo",
      starter: `import bisect, hashlib

def stable_hash(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16) % 3600

class HashRing:
    def __init__(self):
        self.ring = {}       # position -> node
        self.sorted_pos = [] # sorted positions

    def add_node(self, node):
        pos = stable_hash(node)
        self.ring[pos] = node
        bisect.insort(self.sorted_pos, pos)

    def get_node(self, key):
        if not self.sorted_pos:
            return None
        h = stable_hash(key)
        # walk clockwise: first position >= h, else wrap to first
        i = bisect.bisect_left(self.sorted_pos, h)
        if i == len(self.sorted_pos):
            i = 0
        return self.ring[self.sorted_pos[i]]

def run_demo():
    r = HashRing()
    for n in ["S1", "S2", "S3"]:
        r.add_node(n)
    return r.get_node("user_42") in ("S1", "S2", "S3")`,
      tests: [{ args: [], expected: true }],
    },
  },
  {
    id: "c-cap",
    module: "A3. Databases",
    title: "CAP Theorem (in one page)",
    read: 8,
    md: `
When your data is spread across machines and the network between them breaks (a **partition**), you can only keep **one** of two things:

- **C — Consistency**: everyone sees the same latest data.
- **A — Availability**: every request still gets an answer.
- **P — Partition tolerance**: the system keeps working despite network splits.

Since network failures *will* happen, **P is mandatory**. So the real choice under a partition is **C or A**.

## Plain-English choice
- **CP (choose consistency)**: refuse/queue requests rather than serve stale data. → banks, inventory. "Better to say 'try again' than give a wrong balance."
- **AP (choose availability)**: always answer, even if slightly stale, and reconcile later. → social feeds, likes count. "Better to show a slightly old like-count than an error."

:::say
"Under a network partition I must choose C or A. For money I go **CP**; for a social feed I go **AP** because a slightly stale count is fine but downtime isn't."
:::

:::warn
CAP only applies **during a partition**. Don't say "my system is CA" — that basically means "I assume the network never fails," which interviewers won't accept.
:::
`,
    quiz: [
      { q: "During a network partition, which two letters are you really choosing between?", options: ["C and A", "A and P", "C and P"], answer: 0 },
      { q: "A banking balance system should lean…", options: ["AP (availability)", "CP (consistency)", "Neither"], answer: 1 },
    ],
  },
  {
    id: "c-acid",
    module: "A3. Databases",
    title: "Transactions & ACID (just enough)",
    read: 7,
    md: `
A **transaction** groups several operations so they all succeed or all fail together. Classic example: transfer money = *subtract from A* **and** *add to B*. You must never do one without the other.

## ACID (know the words)
- **A — Atomicity**: all-or-nothing. No half-done transfers.
- **C — Consistency**: the DB moves from one valid state to another (rules/constraints hold).
- **I — Isolation**: concurrent transactions don't step on each other.
- **D — Durability**: once committed, it survives crashes (it's on disk).

SQL databases give you ACID out of the box. Many NoSQL stores relax it (especially isolation/consistency) for speed and scale.

:::say
"Money movement needs a transaction — atomicity so we never debit without crediting. That's a reason I'd pick a SQL database here."
:::

:::note
You rarely need to explain isolation levels in depth. Knowing **atomicity** + "SQL gives ACID" covers most interviews.
:::
`,
    quiz: [
      { q: "The 'A' in ACID (atomicity) means…", options: ["The DB is fast", "All operations in a transaction succeed or none do", "Data is encrypted"], answer: 1 },
      { q: "Which need most clearly calls for ACID transactions?", options: ["Counting page views", "Transferring money between accounts", "Caching images"], answer: 1 },
    ],
  },

  // ===== A4. Caching =====
  {
    id: "c-cache",
    module: "A4. Caching",
    title: "Caching Strategies",
    read: 10,
    md: `
A **cache** is a small, fast store (usually in-memory, like Redis) that holds hot data so you don't hit the slow database every time. Caching is the #1 tool for making systems fast.

## Read strategies
- **Cache-aside (lazy)** — most common. App checks cache; on a **miss**, reads DB, then puts it in cache. Simple; cache only holds what's actually requested.
- **Read-through** — the cache itself loads from DB on a miss. App only talks to cache.

## Write strategies
- **Write-through** — write to cache **and** DB together. Cache always fresh; writes a bit slower.
- **Write-back (write-behind)** — write to cache now, DB later (async). Fast writes, but risk losing data if cache dies.

## Key ideas
- **TTL** (time to live): entries expire so stale data doesn't live forever.
- **Hit rate**: % of requests served from cache. Higher = better.

:::say
"I'll use **cache-aside with Redis** and a TTL. On a miss we read the DB and backfill the cache. This handles the read-heavy traffic and protects the database."
:::
`,
    quiz: [
      { q: "In cache-aside, what happens on a cache miss?", options: ["Return an error", "App reads the DB, then writes the value into the cache", "The DB updates the cache automatically"], answer: 1 },
      { q: "Write-back caching's main risk is…", options: ["Slow reads", "Losing not-yet-persisted data if the cache crashes", "Too much consistency"], answer: 1 },
    ],
  },
  {
    id: "c-eviction",
    module: "A4. Caching",
    title: "Eviction Policies (LRU & friends)",
    read: 8,
    md: `
A cache has limited memory. When it's full and you add something new, you must **evict** (kick out) something. The policy decides who leaves.

- **LRU (Least Recently Used)** — evict what hasn't been touched longest. The default answer; matches "hot data stays."
- **LFU (Least Frequently Used)** — evict what's used least often.
- **FIFO** — evict oldest inserted. Simple but ignores usage.
- **TTL-based** — evict when expired.

**LRU is the one to know cold.** It's implemented with a hash map + doubly linked list for O(1) get/put — a classic coding question too.

:::say
"I'll cap the cache and use **LRU eviction** so frequently accessed (hot) keys stay and cold keys are dropped first."
:::

Try the Python tab: implement an LRU cache (Python's \`OrderedDict\` makes it short).
`,
    quiz: [
      { q: "LRU evicts…", options: ["The most recently used item", "The item unused for the longest time", "A random item"], answer: 1 },
      { q: "LRU is typically built with…", options: ["A hash map + doubly linked list (O(1) ops)", "A sorted array", "A single queue only"], answer: 0 },
    ],
    code: {
      statement: "Implement an LRU cache with capacity 2. get(key) returns value or -1; put(key,val) inserts/updates and evicts least-recently-used when full. The demo returns a list of get results.",
      fn: "run_demo",
      starter: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.d = OrderedDict()

    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]

    def put(self, key, val):
        if key in self.d:
            self.d.move_to_end(key)
        self.d[key] = val
        if len(self.d) > self.cap:
            self.d.popitem(last=False)  # evict LRU

def run_demo():
    c = LRUCache(2)
    out = []
    c.put(1, 1); c.put(2, 2)
    out.append(c.get(1))   # 1
    c.put(3, 3)            # evicts key 2
    out.append(c.get(2))   # -1
    return out`,
      tests: [{ args: [], expected: [1, -1] }],
    },
  },
  {
    id: "c-cdn",
    module: "A4. Caching",
    title: "CDN in 5 Minutes",
    read: 6,
    md: `
A **CDN (Content Delivery Network)** is a global network of caching servers ("edge" servers) that store copies of your **static content** (images, video, CSS, JS) close to users.

## Why
- A user in Tokyo shouldn't fetch an image from a server in Virginia (~150 ms each way). The CDN serves it from a Tokyo edge (~5 ms).
- It **offloads traffic** from your servers — the CDN handles the bulk of static requests.

## How it works
- First request for a file → CDN fetches from your **origin** server, caches it at the edge.
- Next users nearby → served instantly from the edge.
- Files expire via **TTL** or you **invalidate** (purge) them on update.

:::say
"Static assets (images, video, JS) go on a **CDN** so they're served from an edge near the user — faster for them, less load for us."
:::

:::tip
In almost any design with images/video/static files, mentioning a CDN is a quick, easy win.
:::
`,
    quiz: [
      { q: "A CDN mainly speeds up delivery of…", options: ["Database transactions", "Static content (images, video, JS) via edge servers near users", "Password hashing"], answer: 1 },
      { q: "Besides speed, a CDN also…", options: ["Offloads traffic from your origin servers", "Replaces your database", "Encrypts your code"], answer: 0 },
    ],
  },
  {
    id: "c-stampede",
    module: "A4. Caching",
    title: "Cache Stampede & Hot Keys",
    read: 7,
    md: `
Two classic cache failures interviewers love to probe.

## Cache stampede (thundering herd)
A popular cached key **expires**. Suddenly thousands of requests all miss at once and **hammer the database** together to rebuild it. The DB can fall over.

**Fixes:**
- **Locking / single-flight**: only the first request rebuilds; others wait and reuse the result.
- **Stale-while-revalidate**: serve the old value while one worker refreshes in the background.
- **Jittered TTLs**: add randomness so keys don't all expire at the same instant.

## Hot key
One key is *so* popular (e.g. a celebrity's profile) that the single cache node holding it is overwhelmed.

**Fixes:** replicate the hot key across nodes, or add a small local (in-app) cache in front.

:::say
"To avoid a stampede when a hot key expires, I'll use a lock so only one request rebuilds it, and add TTL jitter so keys don't expire simultaneously."
:::
`,
    quiz: [
      { q: "A cache stampede happens when…", options: ["The cache is too big", "A hot key expires and many requests hit the DB at once to rebuild it", "TTL is too long"], answer: 1 },
      { q: "Which helps prevent stampedes?", options: ["Locking so only one request rebuilds + TTL jitter", "Removing the cache", "Longer network timeouts"], answer: 0 },
    ],
  },

  // ===== A5. Async & Messaging =====
  {
    id: "c-queue",
    module: "A5. Async & Messaging",
    title: "Message Queues vs Pub/Sub",
    read: 10,
    md: `
Sometimes you don't want to do work **during** the user's request — it's slow (sending email, encoding video, generating a report). Instead, drop a **message** and do it later. This is **asynchronous processing**, and it's a huge scalability tool.

## Message queue (e.g. SQS, RabbitMQ)
- Producer puts a **task** on the queue; one **worker** picks it up and does it.
- Each message is processed by **one** consumer. Great for work distribution.
- Smooths spikes: 1M uploads arrive → queue absorbs them → workers drain at a steady rate.

## Pub/Sub (e.g. Kafka topics, SNS)
- Producer **publishes an event**; **many** subscribers each get a copy.
- "New order placed" → email service, analytics service, and inventory service all react.
- Decouples systems: producer doesn't know or care who's listening.

| | Queue | Pub/Sub |
| Consumers per message | One | Many |
| Use | Distribute tasks to workers | Broadcast events to many services |

:::say
"I'll put slow work (video encoding, emails) on a **queue** so the API responds instantly and workers process in the background. For broadcasting events to multiple services I'll use **pub/sub**."
:::
`,
    quiz: [
      { q: "Key difference: in a queue each message is consumed by ___; in pub/sub by ___.", options: ["Many; one", "One; many", "One; one"], answer: 1 },
      { q: "Why put video encoding on a queue instead of doing it in the request?", options: ["It's cheaper storage", "So the API responds instantly and heavy work happens in the background", "Queues encode faster"], answer: 1 },
    ],
  },
  {
    id: "c-backpressure",
    module: "A5. Async & Messaging",
    title: "Backpressure & Dead-Letter Queues",
    read: 7,
    md: `
Two things that make async systems robust.

## Backpressure
If producers push work faster than workers can handle, the queue grows forever and memory/latency explode. **Backpressure** = signaling "slow down" or safely buffering/dropping.
- Scale up workers when the queue gets long (auto-scaling on queue depth).
- Rate-limit or reject producers when overwhelmed.

## Dead-Letter Queue (DLQ)
Some messages keep failing (bad data, a bug). You don't want them retried forever, blocking the queue. After N failed attempts, move the message to a **dead-letter queue** — a side queue for broken messages you inspect later.

:::say
"I'll auto-scale workers based on queue depth for backpressure, and route messages that fail repeatedly to a **dead-letter queue** so one poison message can't block the pipeline."
:::

:::tip
Mentioning a **DLQ** and **retries with backoff** signals real production experience — great for a candidate switching in from another domain.
:::
`,
    quiz: [
      { q: "A dead-letter queue is for…", options: ["Fastest messages", "Messages that failed repeatedly, set aside for inspection", "Deleting the queue"], answer: 1 },
      { q: "Backpressure addresses the problem of…", options: ["Producers overwhelming consumers", "Slow disks", "Weak passwords"], answer: 0 },
    ],
  },
  {
    id: "c-eventdriven",
    module: "A5. Async & Messaging",
    title: "Event-Driven Architecture Basics",
    read: 7,
    md: `
Instead of services calling each other directly (and waiting), they emit and react to **events**. "Something happened" → interested services respond on their own time.

## Example: e-commerce order
- \`OrderPlaced\` event is published.
- Payment service charges the card. Inventory service reserves stock. Email service sends a confirmation. Analytics logs it.
- The order API doesn't wait for all of them — it just publishes and returns.

## Why it's good
- **Loose coupling**: add a new reaction (e.g. "loyalty points") without touching the order code.
- **Resilience**: if the email service is down, the event waits; the order still succeeds.
- **Scalability**: each consumer scales independently.

## The cost
- Harder to trace/debug (flow is spread out). Needs good monitoring.
- Usually **eventually consistent**.

:::say
"I'll publish an \`OrderPlaced\` event; payment, inventory, and email services react independently. This decouples them and lets the order API respond fast."
:::
`,
    quiz: [
      { q: "A key benefit of event-driven architecture is…", options: ["Everything is strongly consistent", "Loose coupling — add new reactions without changing the producer", "No need for monitoring"], answer: 1 },
      { q: "A downside to call out in interviews?", options: ["It's always slower", "Harder to trace/debug; usually eventually consistent", "It can't scale"], answer: 1 },
    ],
  },

  // ===== A6. Reliability & Ops =====
  {
    id: "c-ratelimit",
    module: "A6. Reliability & Ops",
    title: "Rate Limiting",
    read: 10,
    md: `
**Rate limiting** caps how many requests a client can make in a time window (e.g. 100 requests/minute). It protects your system from abuse, runaway clients, and cost blowups.

## Algorithms (know these two)
- **Token bucket** — a bucket refills tokens at a fixed rate; each request spends one token. Empty bucket → reject. **Allows short bursts** (up to bucket size). Most popular.
- **Sliding window** — count requests in the last N seconds precisely. Smoother, a bit more memory.
- (Also: fixed window — simple but allows double bursts at window edges. Leaky bucket — smooths output.)

## Where it lives
Usually at the **API gateway / load balancer**, before requests reach your app. State (counts/tokens) kept in a fast shared store like Redis so it works across many servers.

:::say
"I'll rate-limit at the gateway using a **token bucket** (allows short bursts) with counters in Redis so the limit is enforced across all servers. Over-limit requests get HTTP **429**."
:::

Try the Python tab: a token-bucket limiter.
`,
    quiz: [
      { q: "Which algorithm naturally allows short bursts up to a limit?", options: ["Token bucket", "Fixed window", "None"], answer: 0 },
      { q: "Why store rate-limit counters in Redis rather than server memory?", options: ["Redis is cheaper", "So the limit is shared/consistent across all app servers", "It isn't needed"], answer: 1 },
    ],
    code: {
      statement: "Implement a token-bucket rate limiter: capacity tokens, refills 'rate' tokens per second. allow(now) returns True if a request is permitted (spends 1 token) else False. Demo returns list of allow() results.",
      fn: "run_demo",
      starter: `class TokenBucket:
    def __init__(self, capacity, rate):
        self.capacity = capacity
        self.rate = rate
        self.tokens = capacity
        self.last = 0.0

    def allow(self, now):
        # refill based on elapsed time
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

def run_demo():
    tb = TokenBucket(capacity=2, rate=1)  # 2 burst, 1/sec
    out = []
    out.append(tb.allow(0))   # True  (2->1)
    out.append(tb.allow(0))   # True  (1->0)
    out.append(tb.allow(0))   # False (empty)
    out.append(tb.allow(1))   # True  (refilled 1)
    return out`,
      tests: [{ args: [], expected: [true, true, false, true] }],
    },
  },
  {
    id: "c-idempotency",
    module: "A6. Reliability & Ops",
    title: "Idempotency & Retries",
    read: 8,
    md: `
Networks fail. A client sends "charge $10", gets no response (timeout), and **retries**. Without care, the customer is charged twice. **Idempotency** prevents this.

## Idempotent = safe to repeat
An operation is idempotent if doing it **twice has the same effect as once**.
- Naturally idempotent: \`GET\`, \`DELETE\`, "set balance = 100".
- Not idempotent: "add $10", "create order".

## The fix: idempotency key
Client sends a unique **idempotency key** with the request. The server records it. If the same key arrives again, the server returns the **first result** instead of doing the work again.

## Retries need backoff
When retrying, wait longer each time (**exponential backoff**) and add **jitter** (randomness), so a failing service isn't hit by a synchronized retry storm.

:::say
"Payment requests carry an **idempotency key**; if a retry arrives with the same key, we return the original result — no double charge. Retries use exponential backoff with jitter."
:::
`,
    quiz: [
      { q: "An operation is idempotent if…", options: ["It's very fast", "Doing it twice has the same effect as doing it once", "It never fails"], answer: 1 },
      { q: "How do you stop a retried 'charge card' request from charging twice?", options: ["Idempotency key the server checks", "Make the request faster", "Disable retries entirely"], answer: 0 },
    ],
  },
  {
    id: "c-circuit",
    module: "A6. Reliability & Ops",
    title: "Circuit Breakers & Timeouts",
    read: 7,
    md: `
When a downstream service is failing or slow, naively retrying makes it **worse** and can cascade into a full outage. Two safeguards:

## Timeouts
Never wait forever for a response. Set a timeout (e.g. 1s). If exceeded, fail fast and move on. **Always set timeouts** on network calls.

## Circuit breaker
Like an electrical breaker. Wraps calls to a shaky service:
- **Closed** (normal): calls pass through.
- If failures cross a threshold → **Open**: stop calling for a while; fail instantly (or return a fallback). This gives the sick service time to recover.
- After a cooldown → **Half-open**: let a few test calls through. If they succeed, close again; if not, stay open.

:::say
"I'll set **timeouts** on every network call and wrap flaky dependencies in a **circuit breaker** so a failing service fails fast instead of dragging everything down."
:::

:::tip
"Fail fast" and "prevent cascading failures" are the magic phrases here.
:::
`,
    quiz: [
      { q: "When a circuit breaker is 'open', it…", options: ["Sends all traffic through", "Stops calling the failing service and fails fast, letting it recover", "Restarts the database"], answer: 1 },
      { q: "Why set timeouts on network calls?", options: ["To fail fast instead of waiting forever and tying up resources", "To use more CPU", "They're optional"], answer: 0 },
    ],
  },
  {
    id: "c-monitoring",
    module: "A6. Reliability & Ops",
    title: "Monitoring & SLA/SLO/SLI",
    read: 7,
    md: `
You can't run a system you can't see. **Monitoring** = metrics, logs, and alerts that tell you what's happening.

## The three vocabulary words
- **SLI (Indicator)**: a measured number — e.g. "99.95% of requests succeeded", "p99 latency = 200 ms".
- **SLO (Objective)**: your internal target — e.g. "99.9% success". What you aim for.
- **SLA (Agreement)**: a promise to customers, often with penalties — e.g. "99.9% uptime or you get a refund." Usually looser than the SLO.

Order of strictness: **SLI measures reality → SLO is your goal → SLA is the customer promise.**

## What to monitor
- **The four golden signals**: latency, traffic, errors, saturation (how full resources are).
- Use **percentiles** (p95, p99), not averages — averages hide the slow tail that angry users feel.

:::say
"I'll track the golden signals and alert on **p99 latency** and error rate. Our SLO is 99.9% success; the customer SLA is a bit looser to give us headroom."
:::
`,
    quiz: [
      { q: "Which is the customer-facing promise (sometimes with penalties)?", options: ["SLI", "SLO", "SLA"], answer: 2 },
      { q: "Why report p99 latency instead of average latency?", options: ["It's easier to compute", "Averages hide the slow tail that real users experience", "p99 is always lower"], answer: 1 },
    ],
  },
  {
    id: "c-consensus",
    module: "A6. Reliability & Ops",
    title: "Consensus & Leader Election (name-drop level)",
    read: 6,
    md: `
When multiple machines must **agree** on something (who's the leader? what's the latest value?), they run a **consensus algorithm**. You only need the vocabulary — interviews rarely want the internals.

## What to know
- **The problem**: distributed machines must agree even when some are slow or crash. Hard because messages get lost/delayed.
- **Raft** and **Paxos** are the famous algorithms. **Raft** is the one to name — it's designed to be understandable and elects a leader by majority vote.
- **Leader election**: nodes vote; the majority winner becomes leader and makes decisions. If it dies, a new election happens.
- **ZooKeeper / etcd** are ready-made tools that provide this. In interviews: *"I'd use ZooKeeper/etcd for leader election and coordination rather than build it myself."*

:::say
"For coordination — like electing a primary — I'd rely on **Raft** via a tool like **etcd or ZooKeeper** rather than implement consensus by hand."
:::

:::warn
Don't try to derive Paxos on a whiteboard. Naming Raft + "use etcd/ZooKeeper" is enough at this level.
:::
`,
    quiz: [
      { q: "Which is the standard 'I'd use a tool, not build it' answer for coordination?", options: ["Redis", "ZooKeeper or etcd", "Nginx"], answer: 1 },
      { q: "Raft and Paxos are algorithms for…", options: ["Compression", "Distributed consensus / agreement", "Encryption"], answer: 1 },
    ],
  },

  // ===== A7. Common Building Blocks =====
  {
    id: "c-uid",
    module: "A7. Building Blocks",
    title: "Unique ID Generation (Snowflake)",
    read: 8,
    md: `
Many systems need **unique IDs** across many machines (tweet IDs, order IDs) — fast, without collisions, and ideally roughly **time-sortable**.

## Options
- **Auto-increment in one DB**: simple, but a single bottleneck and doesn't scale across shards.
- **UUID (random 128-bit)**: no coordination, globally unique — but big and **not sortable** by time (random order hurts DB index performance).
- **Snowflake (the interview favorite)**: a 64-bit ID = **timestamp + machine ID + sequence number**. Each machine generates IDs locally, no coordination, and IDs are **roughly time-ordered**. Used by Twitter/Discord.

\`\`\`
64-bit Snowflake:
[ 41 bits timestamp | 10 bits machine id | 12 bits sequence ]
\`\`\`

:::say
"I'll generate IDs with a **Snowflake** scheme: timestamp + machine ID + per-ms sequence. It's unique without coordination and roughly time-sortable, which keeps DB indexes efficient."
:::
`,
    quiz: [
      { q: "Why prefer Snowflake IDs over random UUIDs in a database?", options: ["They're shorter and roughly time-sortable, keeping indexes efficient", "They're encrypted", "They never repeat unlike UUIDs"], answer: 0 },
      { q: "A Snowflake ID combines…", options: ["Timestamp + machine ID + sequence number", "Only a random number", "The user's password"], answer: 0 },
    ],
  },
  {
    id: "c-bloom",
    module: "A7. Building Blocks",
    title: "Bloom Filters",
    read: 8,
    md: `
A **Bloom filter** is a tiny, super-fast structure that answers one question: *"Have I probably seen this before?"* It can say **"definitely no"** or **"maybe yes"** — it never misses a real member, but can give **false positives**.

## Why it's useful
- Uses way less memory than storing all the items.
- Great as a **first check** to avoid expensive lookups: "Is this username taken?" / "Is this URL already crawled?" / "Might this key be in the DB?" If the filter says "no", skip the slow disk/DB check entirely.

## How (briefly)
- A bit array + several hash functions. Adding an item sets several bits. Checking tests those bits: any bit 0 → definitely absent; all 1 → probably present.

:::say
"I'll put a **Bloom filter** in front of the store: if it says 'not present', I skip the disk lookup. It trades a small false-positive rate for big memory savings and fewer slow reads."
:::

:::note
Real uses: databases (Cassandra/Bigtable) skip disk reads, web crawlers dedupe URLs, caches avoid pointless lookups.
:::

Try the Python tab: a minimal Bloom filter.
`,
    quiz: [
      { q: "A Bloom filter can produce which kind of error?", options: ["False negatives (says no when yes)", "False positives (says maybe-yes when actually no)", "Neither"], answer: 1 },
      { q: "Main reason to use one?", options: ["Perfect accuracy", "Huge memory savings + skip expensive lookups when it says 'no'", "It sorts data"], answer: 1 },
    ],
    code: {
      statement: "Implement a tiny Bloom filter with a 100-bit array and 3 hash seeds. add(item) sets bits; contains(item) returns True only if all bits set. Demo: add 'apple', then check that 'apple' is present and confirm no crash on 'banana'.",
      fn: "run_demo",
      starter: `import hashlib

class Bloom:
    def __init__(self, size=100, seeds=(1, 2, 3)):
        self.size = size
        self.seeds = seeds
        self.bits = [0] * size

    def _hashes(self, item):
        for s in self.seeds:
            h = int(hashlib.md5((str(s) + item).encode()).hexdigest(), 16)
            yield h % self.size

    def add(self, item):
        for i in self._hashes(item):
            self.bits[i] = 1

    def contains(self, item):
        return all(self.bits[i] for i in self._hashes(item))

def run_demo():
    b = Bloom()
    b.add("apple")
    # 'apple' must be present (no false negatives). 'banana' likely absent.
    return b.contains("apple")`,
      tests: [{ args: [], expected: true }],
    },
  },
  {
    id: "c-geo",
    module: "A7. Building Blocks",
    title: "Geo-Indexing (geohash / quadtree)",
    read: 7,
    md: `
"Find drivers/restaurants **near me**" needs a way to search by location fast. You can't scan every point on Earth per request.

## The idea
Turn 2D coordinates into something you can index and range-query.
- **Geohash**: encode (lat, lng) into a short string where **nearby places share a prefix** (e.g. \`dr5ru\`). Find neighbors by matching prefixes — works with a normal database index.
- **Quadtree**: recursively split the map into 4 squares; dense areas split more. Search only the relevant squares.
- **Redis Geo / PostGIS**: ready-made tools that do "points within radius R" for you.

:::say
"For 'nearby' queries I'll index locations with **geohash** (nearby points share a prefix) or use **Redis Geo / PostGIS**, so I search a small set of cells instead of scanning everything."
:::

:::note
Name-drop level. You don't implement geohash in the interview — you say what it is and that you'd use a built-in geo index.
:::
`,
    quiz: [
      { q: "The neat property of a geohash is that…", options: ["It compresses images", "Nearby locations share a common string prefix", "It's globally unique like a UUID"], answer: 1 },
      { q: "For 'find drivers within 2 km', a practical choice is…", options: ["Redis Geo or PostGIS", "A message queue", "A Bloom filter"], answer: 0 },
    ],
  },
  {
    id: "c-search",
    module: "A7. Building Blocks",
    title: "Search Indexes (inverted index)",
    read: 7,
    md: `
"Search posts/products for a keyword" across millions of documents needs more than \`LIKE '%word%'\` (which scans everything). You need an **inverted index** — the core of search engines like Elasticsearch.

## Inverted index
It maps **each word → list of documents containing it**. The opposite ("inverted") of doc → words.

\`\`\`
"quick"  -> [doc1, doc3, doc9]
"brown"  -> [doc1, doc7]
"fox"    -> [doc3, doc9]
\`\`\`
Searching "quick fox" → intersect the lists → docs 3 and 9. Instant, no full scan.

## In interviews
- For text search, say **"I'll use an inverted index, typically via Elasticsearch"** rather than query the main DB with \`LIKE\`.
- Ranking (which result first) uses scores like TF-IDF/BM25 — name-drop only.

:::say
"Full-text search goes through an **inverted index (Elasticsearch)**, kept in sync with the DB via events. That avoids slow \`LIKE\` scans and supports ranking."
:::
`,
    quiz: [
      { q: "An inverted index maps…", options: ["Document → its words", "Each word → the documents that contain it", "User → password"], answer: 1 },
      { q: "For real full-text search at scale you'd reach for…", options: ["SQL LIKE '%x%' on the main DB", "An inverted index / Elasticsearch", "A CDN"], answer: 1 },
    ],
  },
];
