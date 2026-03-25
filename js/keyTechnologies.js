var CATS = [
    "All",
    "Storage",
    "Networking",
    "Async",
    "Coordination",
    "Performance",
];
var DATA = [
    {
        id: "relational",
        name: "Relational DB",
        icon: "🗄️",
        ib: "#e8eeff",
        cat: "Storage",
        cc: "#1a56f0",
        tl: "ACID transactions + flexible querying with SQL",
        wh: "Transactional data with relationships. Default for product design interviews. When you need strong consistency, complex queries with joins, or referential integrity between entities.",
        hw: "Data lives in tables of rows and columns. Relationships span tables via foreign keys. SQL lets you query with arbitrary joins, filters, and aggregations. B-tree indexes accelerate lookups. ACID transactions ensure all-or-nothing operations — either every step succeeds or the whole thing rolls back. WAL (Write-Ahead Log) guarantees durability on crash.",
        kf: [
            "SQL joins (arbitrary)",
            "Multi-column indexes",
            "ACID transactions",
            "Geospatial indexes",
            "Full-text search (GIN)",
            "B-tree + Hash indexes",
        ],
        uc: [
            {
                l: "User accounts, orders, payments — any transactional business data",
            },
            {
                l: "Social graphs where referential integrity matters (FK constraints)",
            },
            { l: "Financial ledgers needing strict ACID guarantees" },
            {
                l: "Any product design interview — safe default that interviewers understand",
            },
        ],
        pros: [
            "ACID transactions prevent partial writes and data corruption",
            "Flexible querying: arbitrary joins, filters, aggregations in one query",
            "Mature tooling, widely understood by every interviewer",
            "Indexes on any column combination, including compound and geospatial",
            "JSON columns allow semi-structured data when needed",
        ],
        cons: [
            "Horizontal scaling is harder (requires Vitess or manual sharding)",
            "Schema migrations are painful on large tables at scale",
            "Joins at scale can become a bottleneck — must denormalize hot paths",
            "Not ideal for sparse or wildly variable data structures",
        ],
        ar: "Client → Query Planner → B-tree indexes → Rows on disk\n\nWAL (Write-Ahead Log) ensures durability:\n  Write to WAL first → acknowledge → flush to disk\n  On crash: replay WAL to recover committed transactions\n\nACID example:\n  BEGIN;\n    UPDATE accounts SET balance = balance - 100 WHERE id = 1;\n    UPDATE accounts SET balance = balance + 100 WHERE id = 2;\n  COMMIT; -- both succeed or both roll back",
        ex: [
            "PostgreSQL (recommended)",
            "MySQL",
            "Amazon Aurora",
            "CockroachDB",
        ],
        tip: "<b>Interview move:</b> Say 'I will use Postgres — its ACID properties keep data consistent during concurrent writes.' Avoid SQL vs NoSQL debates; they are a trap. Pick one and justify it.",
    },

    {
        id: "nosql",
        name: "NoSQL DB",
        icon: "⚡",
        ib: "#fff3e2",
        cat: "Storage",
        cc: "#b85e00",
        tl: "Horizontal scale + flexible schemas at massive write throughput",
        wh: "Write-heavy workloads, flexible/evolving schemas, massive horizontal scale. Infrastructure design interviews. When access patterns are known upfront and you can design around them.",
        hw: "No fixed schema — data stored as key-value pairs, documents, or wide-column rows. Scales horizontally via consistent hashing and sharding across many nodes. Configurable consistency (eventual to strong). No joins — you denormalize data for your access patterns upfront. DynamoDB: partition key routes to the right shard, sort key orders records within a partition.",
        kf: [
            "Partition + sort key design",
            "GSIs (alternate access patterns)",
            "Tunable consistency",
            "Sharding via consistent hashing",
            "Append-only writes (Cassandra)",
            "Schema-less / flexible",
        ],
        uc: [
            {
                l: "DynamoDB: e-commerce catalog, session storage, gaming leaderboards",
            },
            {
                l: "Cassandra: IoT time-series, high-write event logs (append-only model)",
            },
            {
                l: "MongoDB: content management systems, evolving document schemas",
            },
            {
                l: "Any infrastructure design interview or scenario with massive write throughput",
            },
        ],
        pros: [
            "Horizontal scaling via sharding — add nodes to scale writes",
            "Schema flexibility — evolve data model without migrations",
            "Tunable consistency per operation (choose latency vs correctness)",
            "High write throughput, especially Cassandra's append-only model",
            "Low-latency key lookups by partition key",
        ],
        cons: [
            "No joins — must denormalize and duplicate data",
            "Eventual consistency can mean stale reads if not handled carefully",
            "Less expressive queries — must know access patterns upfront",
            "Transaction support is limited (DynamoDB has basic transactions)",
        ],
        ar: "Request routing:\n  hash(partition_key) → consistent hash ring → shard node\n\nDynamoDB key design:\n  PK = userId, SK = timestamp\n  → fast: 'all posts by user' (single partition)\n  → slow: 'trending posts globally' (full scan)\n\nGSI (Global Secondary Index):\n  GSI PK = hashtag → query by hashtag\n  (separate index, slightly stale, extra cost)\n\nReplication: factor N=3, quorum reads R+W > N",
        ex: [
            "Amazon DynamoDB (recommended)",
            "Apache Cassandra",
            "MongoDB",
            "Google Bigtable",
        ],
        tip: "<b>Interview move:</b> Pick DynamoDB. Know: partition key design, GSIs for alternate access patterns, and that you trade joins for scale. State your access patterns before choosing the partition key.",
    },

    {
        id: "blob",
        name: "Blob Storage",
        icon: "🪣",
        ib: "#e2f5ef",
        cat: "Storage",
        cc: "#0d7a5f",
        tl: "Cheap, durable object storage for large unstructured files",
        wh: "Images, videos, user uploads, any file too large or expensive to store in a DB. Pair with a core DB for metadata and a CDN for delivery. Never store blobs directly in Postgres or DynamoDB.",
        hw: "Object storage — upload a blob, get back a URL. Internally uses erasure coding and cross-AZ replication for extreme durability (11 nines on S3). Presigned URLs let clients upload and download directly, bypassing your servers entirely. Multipart upload allows chunked parallel uploads that can be resumed on failure.",
        kf: [
            "Presigned URLs (direct client upload/download)",
            "Multipart upload (chunking + resume)",
            "Versioning",
            "Lifecycle policies (auto-archive/delete)",
            "Erasure coding (11 nines durability)",
            "Event notifications on upload",
        ],
        uc: [
            {
                l: "YouTube: video files in S3, metadata (title, views) in Postgres",
            },
            {
                l: "Instagram: photos and videos in S3, served via CloudFront CDN",
            },
            {
                l: "Dropbox: user files chunked and stored in S3, metadata in Postgres",
            },
            {
                l: "Any design with user-generated media or large binary artifacts",
            },
        ],
        pros: [
            "Practically infinite scale — no capacity planning needed",
            "Extremely cheap: ~$0.023/GB/month on S3 vs $1.25/GB on DynamoDB",
            "11 nines durability via erasure coding and cross-AZ replication",
            "Client direct upload via presigned URLs — bypasses your servers",
            "Built-in versioning, lifecycle policies, and access control",
        ],
        cons: [
            "Not queryable — you need a DB for metadata and search",
            "Latency for large files without a CDN in front",
            "No transactions across objects",
            "Eventual consistency on overwrite in some regions (now strong on S3)",
        ],
        ar: "Upload flow:\n  1. Client requests presigned URL from your server\n  2. Server generates presigned URL, records pending in DB\n  3. Client uploads file directly to S3 (bypasses your servers)\n  4. S3 triggers webhook → your server marks upload complete\n\nDownload flow:\n  1. Client requests file URL from your server\n  2. Server returns presigned CDN URL\n  3. Client downloads via CDN edge (cache hit)\n     → CDN fetches from S3 origin only on cache miss",
        ex: [
            "Amazon S3 (recommended)",
            "Google Cloud Storage",
            "Azure Blob Storage",
            "Cloudflare R2",
        ],
        tip: "<b>Interview move:</b> Never store blobs in DB. The trio is: S3 for storage, Postgres/DynamoDB for metadata (URL pointer), CDN for delivery. Draw this flow explicitly — it shows you understand the full picture.",
    },

    {
        id: "search",
        name: "Search DB",
        icon: "🔍",
        ib: "#f0ebff",
        cat: "Storage",
        cc: "#6b38d4",
        tl: "Full-text search via inverted indexes — no table scans",
        wh: "Users need to search through text (event names, tweets, products). A SQL LIKE '%term%' query does a full table scan and is unusably slow at scale. Use when search relevance, fuzzy matching, or text analysis matters.",
        hw: "Builds an inverted index: maps each word to the list of documents containing it. On search, looks up the word instantly — no table scan. Tokenizes text (splits into words), applies stemming ('running' becomes 'run'), and supports fuzzy matching via edit distance. Elasticsearch distributes the inverted index across shards for horizontal scale.",
        kf: [
            "Inverted index (word → doc list)",
            "Tokenization (split into words)",
            "Stemming (running → run)",
            "Fuzzy search (edit distance)",
            "Aggregations and faceting",
            "Distributed sharding",
        ],
        uc: [
            {
                l: "Ticketmaster: search across millions of events by name and location",
            },
            { l: "Twitter/X: full-text tweet search across billions of posts" },
            {
                l: "E-commerce: product search with facets, filters, and relevance ranking",
            },
            {
                l: "Observability/logging: search through log messages (ELK stack)",
            },
        ],
        pros: [
            "Fast full-text search via inverted index — O(1) word lookup",
            "Fuzzy and typo-tolerant search out of the box",
            "Relevance ranking based on TF-IDF and BM25 scoring",
            "Aggregations and faceting (filter by category, price range)",
            "Scales horizontally across shards",
        ],
        cons: [
            "Data duplicated from primary DB — extra storage cost",
            "Sync lag via CDC means slight staleness (eventually consistent)",
            "Operationally complex to run and tune",
            "Not a source of truth — primary DB is the authoritative record",
        ],
        ar: "Primary DB → CDC (Change Data Capture) → Elasticsearch\n\nInverted index structure:\n  {'concert': [doc1, doc42, doc99],\n   'jazz':    [doc3, doc42, doc105],\n   'london':  [doc1, doc3, doc77]}\n\nQuery 'jazz concert london':\n  → intersect [doc1,doc42,doc99] ∩ [doc3,doc42,doc105] ∩ [doc1,doc3,doc77]\n  → [doc42 ranked by relevance score]\n  → milliseconds, no table scan",
        ex: [
            "Elasticsearch (recommended)",
            "Apache Solr",
            "Postgres GIN index (lighter workloads)",
            "Typesense / Meilisearch (simpler ops)",
        ],
        tip: "<b>Interview move:</b> Elasticsearch for full-text search. Mention the inverted index. Note that Postgres GIN indexes can handle lighter search loads, reducing infra footprint — a good senior-level nuance.",
    },

    {
        id: "apigateway",
        name: "API Gateway",
        icon: "🚪",
        ib: "#e0f7fa",
        cat: "Networking",
        cc: "#0e7490",
        tl: "Single entry point for routing, auth, and rate limiting",
        wh: "Any microservice architecture. Include as the first component clients hit. Handles cross-cutting concerns (auth, rate limiting, logging) in one place so individual services don't have to re-implement them.",
        hw: "Sits in front of all services. Routes incoming requests by path and method to the correct backend service. Validates JWT tokens before any request reaches a service. Enforces rate limits per API key or user. Terminates SSL so backend services don't have to. Can also handle request/response transformation, A/B routing, and circuit breaking.",
        kf: [
            "Request routing (path → service)",
            "JWT / OAuth validation",
            "Rate limiting (per key/user)",
            "SSL termination",
            "Request transformation",
            "Logging and observability",
        ],
        uc: [
            { l: "Route /users/* to User Service, /orders/* to Order Service" },
            {
                l: "Validate JWT tokens centrally — no auth code in each service",
            },
            { l: "Rate limit to 1000 req/min per API key to prevent abuse" },
            { l: "A/B testing: route 5% of traffic to new service version" },
        ],
        pros: [
            "Single place for auth, rate limiting, and logging across all services",
            "Decouples routing logic from individual services",
            "SSL termination simplifies backend services",
            "Observability: one place to capture all request logs and metrics",
            "Supports canary deploys and traffic splitting",
        ],
        cons: [
            "Single point of failure if not deployed in HA mode",
            "Added latency hop on every request (~1-5ms)",
            "Can become a bottleneck under extreme load",
            "Configuration complexity grows with number of services",
        ],
        ar: "Client\n  → API Gateway\n    → [1] Authenticate JWT token\n    → [2] Check rate limit (Redis counter)\n    → [3] Route by path:\n         /users/*   → User Service\n         /orders/*  → Order Service\n         /search/*  → Search Service\n    → [4] Log request + response\n  ← Return response to client",
        ex: ["AWS API Gateway", "Kong", "Apigee", "nginx", "Envoy / Istio"],
        tip: "<b>Interview move:</b> Always draw the API Gateway as the first box after clients. Interviewers won't drill into it — but its absence is noticed. Mention it handles auth and rate limiting and move on.",
    },

    {
        id: "loadbalancer",
        name: "Load Balancer",
        icon: "⚖️",
        ib: "#fce8f5",
        cat: "Networking",
        cc: "#b5338a",
        tl: "Distribute traffic across horizontally scaled nodes",
        wh: "Any service running multiple instances. Prevents hotspots and single-node overload. Use L4 for persistent connections like WebSockets; L7 for HTTP routing with header/path awareness.",
        hw: "Sits in front of a service cluster. Distributes requests via algorithms: round-robin (equal turns), least connections (send to least busy), IP hash (same client always hits same server). L4 operates at TCP level — fast but dumb, just distributes connections. L7 operates at HTTP level — can inspect request content, route by path or header, enable sticky sessions.",
        kf: [
            "Round-robin / least connections",
            "L4 (TCP, for WebSockets)",
            "L7 (HTTP, for path routing)",
            "Health checks (remove dead nodes)",
            "Sticky sessions",
            "SSL offloading (L7)",
        ],
        uc: [
            {
                l: "Chat app: L4 LB to maintain sticky WebSocket connections per server",
            },
            {
                l: "Web app: L7 LB routing /api/* to API servers, /* to web servers",
            },
            {
                l: "DB read replicas: spread read requests across replica nodes",
            },
            {
                l: "Canary deploy: send 5% of traffic to new version, 95% to stable",
            },
        ],
        pros: [
            "Prevents any single node from being overloaded",
            "Enables zero-downtime deploys via rolling restarts",
            "Health checks automatically remove failed nodes from rotation",
            "L7 supports path-based routing and canary deploys",
            "SSL offloading at L7 simplifies backend services",
        ],
        cons: [
            "Needs HA deployment (active-passive or active-active) or it's a SPOF",
            "L7 adds ~1-5ms latency vs L4 due to HTTP parsing",
            "Sticky sessions reduce the evenness of distribution",
            "State must be externalized (Redis) if sticky sessions not used",
        ],
        ar: "L4 (TCP level — for WebSockets):\n  Client ──TCP conn──▶ LB ──TCP conn──▶ Server\n  LB does NOT inspect request content\n  Fast, low overhead, connection-level routing\n\nL7 (HTTP level — for REST APIs):\n  Client ──HTTP req──▶ LB ──inspects headers/path──▶ Server\n  Can route: GET /api/* → API fleet\n             GET /static/* → CDN origin\n  Slower but much more flexible",
        ex: [
            "AWS ALB (L7) / NLB (L4)",
            "NGINX (both L4 and L7)",
            "HAProxy",
            "GCP Cloud Load Balancing",
            "Cloudflare",
        ],
        tip: "<b>Interview move:</b> Shortcut: WebSockets → L4, everything else → L7. You don't need to draw an LB in front of every service — mention 'horizontally scaled with a load balancer' and move on.",
    },

    {
        id: "queue",
        name: "Message Queue",
        icon: "📬",
        ib: "#fdf0ec",
        cat: "Async",
        cc: "#d44a1e",
        tl: "Buffer bursty traffic and decouple producers from consumers",
        wh: "Bursty traffic you cannot process synchronously. Fire-and-forget jobs. Decoupling services for independent scaling. NOT for latency-sensitive synchronous flows with sub-500ms SLAs — queues guarantee added latency.",
        hw: "Producer pushes a message to the queue and forgets about it. Consumer pulls and processes at its own pace. Queue persists messages until acknowledged — if consumer crashes, message is redelivered. Dead letter queue (DLQ) captures failed messages after N retries for inspection. Backpressure: if queue grows unbounded, you need more consumers or to reject incoming work.",
        kf: [
            "FIFO ordering (most queues)",
            "At-least-once delivery",
            "Dead letter queue (DLQ)",
            "Retry with exponential backoff",
            "Visibility timeout",
            "Backpressure handling",
        ],
        uc: [
            {
                l: "Uber: buffer ride requests during peak hour spikes — don't drop them",
            },
            {
                l: "Image processing: queue expensive resize/filter jobs, workers pull when ready",
            },
            {
                l: "Email sending: decouple request from SMTP — fire and forget",
            },
            {
                l: "Order processing: async payment after order confirmation is written",
            },
        ],
        pros: [
            "Absorbs traffic spikes — messages wait, not get dropped",
            "Decouples producer and consumer — scale them independently",
            "Built-in retry and dead letter queue for failure handling",
            "Durable — messages persist across service restarts",
            "Independent scaling: add workers to drain queue faster",
        ],
        cons: [
            "Adds latency — unsuitable for synchronous sub-500ms flows",
            "Backpressure needed or queue grows unbounded (hidden capacity problem)",
            "At-least-once delivery means consumers must be idempotent",
            "Dead letter queue needs monitoring or failures disappear silently",
        ],
        ar: "Producer → [Queue: msg1, msg2, msg3, ...] → Worker pool\n\nMessage lifecycle:\n  1. Producer sends message → queue persists it\n  2. Worker picks up message → visibility timeout starts\n  3a. Worker succeeds → sends ACK → message deleted\n  3b. Worker fails → timeout expires → message reappears\n  3c. After N retries → message moves to Dead Letter Queue\n\nBackpressure:\n  Queue depth growing → add more workers\n  Queue full → reject new messages (return 429 to producer)",
        ex: [
            "Amazon SQS (fully managed)",
            "RabbitMQ",
            "Kafka (used as queue)",
            "Google Cloud Tasks",
        ],
        tip: "<b>Interview move:</b> Use queues for async jobs (image resizing, emails, payments). Always mention DLQ for failure handling. Warn yourself: never add a queue to a path with a latency SLA.",
    },

    {
        id: "stream",
        name: "Event Stream",
        icon: "🌊",
        ib: "#e8eeff",
        cat: "Async",
        cc: "#1a56f0",
        tl: "Replayable event log with fan-out to multiple consumers",
        wh: "Real-time analytics, event sourcing, audit logs, or when multiple independent consumers need the same events. Unlike queues, messages persist and can be replayed from any point in time.",
        hw: "Append-only log partitioned across broker nodes. Each consumer group tracks its own offset — multiple groups can read the same stream independently without interfering. Kafka retains messages for a configurable period (days/weeks). Supports time-windowed aggregations for computing metrics like 'total clicks in the last 5 minutes' via stream processors like Flink.",
        kf: [
            "Append-only partitioned log",
            "Consumer group offsets (independent cursors)",
            "Replayability (re-read from any offset)",
            "Windowing (time/count-based aggregations)",
            "Exactly-once semantics",
            "Fan-out to multiple consumer groups",
        ],
        uc: [
            {
                l: "Ad click aggregator: clicks → Kafka → Flink windowed counts → DB",
            },
            {
                l: "Banking: every transaction in Kafka for audit trail and replay",
            },
            {
                l: "Chat room: messages published to stream, multiple services consume",
            },
            {
                l: "Real-time dashboard: user events aggregated per minute via Flink",
            },
        ],
        pros: [
            "Replayable — consumers can re-read history from any offset",
            "Fan-out — many independent consumer groups from one stream",
            "Horizontal scale via partitions — add partitions to increase throughput",
            "Natural audit log and event sourcing foundation",
            "Time-windowed aggregations via Flink/Spark Streaming",
        ],
        cons: [
            "More complex than a simple queue to operate",
            "Message ordering only guaranteed within a single partition",
            "Storage cost for long retention periods at scale",
            "Schema evolution (Avro/Protobuf) needs careful management across consumers",
        ],
        ar: "Producers → Kafka topic (partitioned by key)\n\n  Partition 0: [e1, e2, e5, e8, ...]\n  Partition 1: [e3, e6, e9, ...]\n  Partition 2: [e4, e7, e10, ...]\n\n  Consumer Group A (analytics) ──────▶ offset tracked per partition\n  Consumer Group B (storage DB) ─────▶ independent offset\n  Consumer Group C (notifications) ──▶ independent offset\n\nFlink windowing:\n  tumbling window: count clicks per ad per 1-minute bucket",
        ex: [
            "Apache Kafka (most common)",
            "AWS Kinesis",
            "Apache Flink (stream processor)",
            "Apache Spark Streaming",
        ],
        tip: "<b>Interview move:</b> Use Kafka for event sourcing, real-time analytics, or fan-out to multiple consumers. Key insight: partition key determines ordering unit; consumer groups are independent read cursors.",
    },

    {
        id: "distlock",
        name: "Distributed Lock",
        icon: "🔒",
        ib: "#fff3e2",
        cat: "Coordination",
        cc: "#b85e00",
        tl: "Coordinate access to a shared resource across processes",
        wh: "Multiple services competing for the same resource. Ticket reservations, inventory holds, cron job deduplication, driver assignment in ride-sharing. DB transactions don't span services — you need an external lock.",
        hw: "Use Redis SET with NX (not-exists) + EX (TTL): atomic check-and-set. Only one process wins the SET — others get nil and know the resource is locked. TTL ensures the lock auto-releases if the holder crashes, preventing deadlock. Redlock uses N independent Redis nodes for fault tolerance. ZooKeeper uses ephemeral nodes with watch events for stronger guarantees.",
        kf: [
            "SET NX EX (atomic Redis check-and-set)",
            "TTL prevents permanent lock on crash",
            "Redlock (N Redis nodes for HA)",
            "Lock granularity (per resource)",
            "Deadlock prevention",
            "Lease renewal for long operations",
        ],
        uc: [
            {
                l: "Ticketmaster: hold a seat for 10 minutes while user checks out",
            },
            {
                l: "Uber: lock a driver to prevent double-matching to two riders",
            },
            {
                l: "Cron deduplication: ensure a daily job runs on exactly one server",
            },
            { l: "Online auction: serialize last-second bids on same item" },
        ],
        pros: [
            "Cross-service mutual exclusion — works across any number of processes",
            "TTL prevents permanent deadlock if the lock holder crashes",
            "Redis SET NX EX is atomic — no race condition",
            "Adjustable granularity: per ticket, per user, per resource",
            "Simple to reason about when implemented correctly",
        ],
        cons: [
            "Clock skew can cause issues with Redlock (Martin Kleppmann controversy)",
            "Deadlocks if code acquires multiple locks in different orders",
            "Not for high-frequency locking — Redis RTT adds overhead per lock",
            "Lock holder can die mid-operation after acquiring but before completing",
        ],
        ar: "Acquire lock:\n  SET lock:seat-99 {holder_id} NX EX 600\n  → OK:   lock acquired, proceed with checkout\n  → nil:  seat already locked, show user 'seat held'\n\nRelease lock (Lua script for atomicity):\n  if GET lock:seat-99 == {holder_id} then\n    DEL lock:seat-99  -- only delete if we own it\n  end\n\nRedlock (N=5 Redis nodes):\n  Acquire on majority (3 of 5) within timeout\n  → tolerates up to 2 node failures",
        ex: [
            "Redis (Redlock algorithm)",
            "ZooKeeper (ephemeral nodes)",
            "Postgres advisory locks",
            "etcd",
        ],
        tip: "<b>Interview move:</b> Distributed lock for inventory holds, deduplication, or cross-service coordination. Always set a TTL. Mention Redlock for HA. Discuss deadlock prevention — acquiring locks in consistent order.",
    },

    {
        id: "cache",
        name: "Distributed Cache",
        icon: "🧠",
        ib: "#e2f5ef",
        cat: "Performance",
        cc: "#0d7a5f",
        tl: "In-memory speed layer to slash DB load and latency",
        wh: "DB getting hammered with repeated reads. Expensive queries or aggregations run repeatedly. Session storage. Reduce p99 latency. NOT a source of truth — always back by a persistent DB.",
        hw: "In-memory key-value store. Reads check cache first: hit returns instantly (~1ms); miss queries DB (~50ms), populates cache with TTL, returns result. Writes: write-through (cache + DB simultaneously, consistent), write-back (cache first, async to DB, fastest), write-around (DB only, avoid polluting cache with write-once data). LRU eviction removes least-recently-used when memory is full.",
        kf: [
            "Cache-aside (most common read pattern)",
            "Write-through / write-back / write-around",
            "LRU / LFU eviction policies",
            "TTL-based expiry",
            "Redis sorted sets, hashes, lists",
            "Cache stampede protection",
        ],
        uc: [
            {
                l: "Twitter: pre-computed user timelines cached in Redis sorted set by timestamp",
            },
            {
                l: "Ticketmaster: cache popular event pages; invalidate on event update",
            },
            {
                l: "Web sessions: Redis HSET user:{id} — avoid DB hit on every request",
            },
            {
                l: "Analytics: hourly aggregates computed by cron, stored in Redis",
            },
        ],
        pros: [
            "Sub-millisecond reads vs 20-50ms DB — 20-50x speedup on hot data",
            "Dramatically reduces DB load — read replicas can stay small",
            "Rich data structures: sorted sets, lists, hashes, bitmaps, HyperLogLog",
            "TTL auto-expiry handles stale data passively",
            "Redis Cluster scales to TB of cached data horizontally",
        ],
        cons: [
            "Cache invalidation is hard — stale reads if not handled carefully",
            "Cache stampede: Redis down means all traffic hits DB simultaneously",
            "Extra operational component to manage and monitor",
            "Write-back risks data loss if cache crashes before async flush",
            "Not a source of truth — must always back by persistent storage",
        ],
        ar: "Cache-aside read:\n  App → Redis GET user:101\n    HIT  → return cached data (1ms)\n    MISS → Postgres query (50ms)\n         → Redis SET user:101 {data} EX 300\n         → return data\n\nWrite-through:\n  App → Postgres UPDATE  (durable)\n      → Redis SET        (consistent)\n      Both writes in same operation\n\nInvalidation on update:\n  App → Postgres UPDATE user:101\n      → Redis DEL user:101\n  Next read repopulates automatically",
        ex: [
            "Redis (recommended — rich data structures)",
            "Memcached (simpler, strings only)",
            "Redis Cluster (horizontal scale)",
            "DynamoDB DAX (DynamoDB-specific cache)",
        ],
        tip: "<b>Interview move:</b> Be specific about WHAT you cache and WHICH data structure. 'Cache top 100 events as Redis sorted set scored by popularity score' is far stronger than 'add a cache.' Always state invalidation strategy.",
    },

    {
        id: "cdn",
        name: "CDN",
        icon: "🌐",
        ib: "#f0ebff",
        cat: "Performance",
        cc: "#6b38d4",
        tl: "Serve content from edge nodes close to users globally",
        wh: "Global user base. Static assets (images, video, JS, CSS). Any content where geographic latency hurts the user experience. Can also cache API responses and dynamic content for high-traffic endpoints.",
        hw: "Global network of edge Points of Presence (PoPs). Client request is routed via DNS to the nearest edge. Edge returns cached response instantly. On cache miss, edge fetches from origin (your server or S3), caches per TTL, returns to client. Subsequent requests served from edge until TTL expires. DDoS attacks absorbed at edge before reaching your origin.",
        kf: [
            "Edge PoP network (100s of locations)",
            "TTL-based caching",
            "Origin shield (reduce origin hits)",
            "Cache invalidation API",
            "DDoS mitigation at edge",
            "API response caching",
        ],
        uc: [
            { l: "YouTube: video chunks served from nearest CDN PoP globally" },
            {
                l: "Instagram: profile images cached at Cloudflare edges in 100+ countries",
            },
            {
                l: "SPA: HTML, CSS, JS bundles cached at edge — near-instant load worldwide",
            },
            {
                l: "GET /trending-events: cache API response at edge for 60 seconds",
            },
        ],
        pros: [
            "Low latency globally — ms vs 100-200ms for cross-continent requests",
            "Reduces origin server load dramatically on popular content",
            "DDoS mitigation: absorbs attack traffic at edge before it reaches origin",
            "Can cache API responses, not just static files",
            "Works naturally with S3 as origin for media delivery",
        ],
        cons: [
            "Stale content served until TTL expires (eventual consistency)",
            "Cache invalidation is slow and expensive across all PoPs",
            "Not suitable for private or user-specific personalized content",
            "Cost scales with bandwidth at large scale",
        ],
        ar: "Without CDN:\n  User (Tokyo) → Origin (us-east-1) → response\n  Latency: ~150ms (speed of light + processing)\n\nWith CDN:\n  User (Tokyo) → Cloudflare Tokyo PoP\n    HIT  → return cached content (~5ms)\n    MISS → fetch from S3 origin → cache → return (~150ms, first time only)\n  All subsequent Tokyo users → ~5ms\n\nOrigin shield:\n  All PoPs → one shield PoP → origin\n  (reduces origin requests from 100 PoPs to 1)",
        ex: [
            "Cloudflare (recommended)",
            "Amazon CloudFront",
            "Akamai",
            "Fastly",
            "Google Cloud CDN",
        ],
        tip: "<b>Interview move:</b> Pair CDN with blob storage: S3 as origin, CDN as delivery layer. Explicitly say 'static assets and media served via CDN' — it signals global-scale thinking to interviewers.",
    },
];

var activeCat = "All",
    activeId = "relational";

function renderNav() {
    var h = "";
    for (var i = 0; i < CATS.length; i++) {
        var c = CATS[i];
        h +=
            '<button class="nb' +
            (c === activeCat ? " on" : "") +
            '" onclick="setCat(\'' +
            c +
            "')\">" +
            c +
            "</button>";
    }
    document.getElementById("nav").innerHTML = h;
}

function setCat(c) {
    activeCat = c;
    var vis = DATA.filter(function (x) {
        return c === "All" || x.cat === c;
    });
    if (
        !vis.some(function (x) {
            return x.id === activeId;
        })
    )
        activeId = vis[0].id;
    renderNav();
    renderAll();
}

function pick(id) {
    activeId = id;
    renderAll();
}

function renderAll() {
    var vis = DATA.filter(function (x) {
        return activeCat === "All" || x.cat === activeCat;
    });
    var t = null;
    for (var i = 0; i < DATA.length; i++) {
        if (DATA[i].id === activeId) {
            t = DATA[i];
            break;
        }
    }
    if (!t) t = vis[0];
    if (!t) return;
    activeId = t.id;

    var ph = "";
    for (var i = 0; i < vis.length; i++) {
        var x = vis[i];
        var on = x.id === activeId;
        ph +=
            '<button class="pill" onclick="pick(\'' +
            x.id +
            '\')" style="' +
            (on
                ? "background:" +
                x.ib +
                ";color:" +
                x.cc +
                ";border-color:transparent"
                : "") +
            '">' +
            (on ? "<strong>" + x.name + "</strong>" : x.name) +
            "</button>";
    }
    document.getElementById("pills").innerHTML = ph;
    document.getElementById("card").innerHTML = buildCard(t);
}

function buildCard(t) {
    return (
        '<div class="card">' +
        '<div class="ch">' +
        '<div class="ico" style="background:' +
        t.ib +
        '">' +
        t.icon +
        "</div>" +
        '<div style="flex:1;min-width:0"><div class="ctitle">' +
        t.name +
        '</div><div class="csub">' +
        t.tl +
        "</div></div>" +
        '<span class="badge" style="background:' +
        t.ib +
        ";color:" +
        t.cc +
        '">' +
        t.cat +
        "</span>" +
        "</div>" +
        '<div class="sec"><div class="sl">When to use</div><div class="st">' +
        t.wh +
        "</div></div>" +
        '<div class="sec"><div class="sl">How it works</div><div class="st">' +
        t.hw +
        "</div></div>" +
        '<div class="sec"><div class="sl">Key features</div><div class="tags">' +
        t.kf
            .map(function (f) {
                return '<span class="tag">' + f + "</span>";
            })
            .join("") +
        "</div></div>" +
        '<div class="sec"><div class="sl">Use cases</div>' +
        t.uc
            .map(function (u, i) {
                return (
                    '<div class="uc"><span class="ucn">' +
                    (i + 1) +
                    "</span><span>" +
                    u.l +
                    "</span></div>"
                );
            })
            .join("") +
        "</div>" +
        '<div class="two">' +
        '<div class="sec"><div class="sl">Pros</div>' +
        t.pros
            .map(function (p) {
                return (
                    '<div class="pi"><span class="dg"></span><span>' +
                    p +
                    "</span></div>"
                );
            })
            .join("") +
        "</div>" +
        '<div class="sec"><div class="sl">Cons</div>' +
        t.cons
            .map(function (c) {
                return (
                    '<div class="pi"><span class="dr"></span><span>' +
                    c +
                    "</span></div>"
                );
            })
            .join("") +
        "</div>" +
        "</div>" +
        '<div class="sec"><div class="sl">Architecture pattern</div><div class="arch">' +
        t.ar +
        "</div></div>" +
        '<div class="sec"><div class="sl">Real-world examples</div><div class="chips">' +
        t.ex
            .map(function (e) {
                return '<span class="chip">' + e + "</span>";
            })
            .join("") +
        "</div></div>" +
        '<div class="sec"><div class="sl">Interview tip</div><div class="tip">' +
        t.tip +
        "</div></div>" +
        "</div>"
    );
}

renderNav();
renderAll();
window.pick = pick;
window.setCat = setCat;