var DATA = [
    {
        id: "realtime",
        name: "Realtime Updates",
        icon: "⚡",
        ib: "#e8eeff",
        cc: "#1a56f0",
        tl: "Push live data to clients without polling overhead",
        wh: "Chat apps, live feeds, notifications, dashboards, collaborative tools. Any time the server needs to push data to clients as it happens, not on request.",
        hw: "Three main approaches: (1) HTTP Polling — client repeatedly asks 'anything new?' Simple but wasteful. (2) SSE — server holds an HTTP connection open and streams events down to the client. One-directional, works with standard HTTP infra. (3) WebSockets — full-duplex persistent TCP connection. Both sides can send freely. For server-side fan-out, use a Pub/Sub layer (Redis, Kafka) so any server can publish and the right server delivers to the right client.",
        kf: [
            "HTTP polling (simplest)",
            "SSE (server push, unidirectional)",
            "WebSockets (bidirectional, full-duplex)",
            "Pub/Sub fan-out (Redis/Kafka)",
            "Stateful servers (consistent hash ring)",
            "Long polling (fallback)",
        ],
        uc: [
            {
                l: "Chat (WhatsApp): WebSockets for bidirectional message delivery",
            },
            {
                l: "Live sports scores: SSE — server pushes score updates one-way",
            },
            {
                l: "Collaborative editing (Google Docs): WebSockets + stateful server per doc",
            },
            {
                l: "Push notifications: HTTP polling is fine for low-frequency updates",
            },
        ],
        pros: [
            "SSE: simple, works over standard HTTP, automatic reconnect built-in",
            "WebSockets: true bidirectional, low latency, efficient for high-frequency updates",
            "Pub/Sub decouples message producers from the delivery servers",
            "Stateful server-per-resource simplifies coordination for collab editing",
        ],
        cons: [
            "WebSockets are stateful: need L4 LB or sticky sessions, harder to scale",
            "SSE is unidirectional: client can't send data back on same connection",
            "Pub/Sub adds infra complexity and potential message delivery lag",
            "Many open connections consume server memory — plan capacity carefully",
        ],
        ar: "Pub/Sub fan-out:\n  User A sends message\n  → App Server A → publishes to Redis channel 'room:42'\n  → App Server B (holds User B's WS conn) → subscribes, receives msg\n  → App Server B → pushes to User B via WebSocket\n\nSSE endpoint:\n  GET /events/stream  (client opens, keeps alive)\n  Server: data: {type:'score', value:3-1}\\n\\n\n  Client receives stream of events, auto-reconnects on drop",
        ex: [
            "WebSockets (RFC 6455)",
            "Server-Sent Events (SSE)",
            "Redis Pub/Sub",
            "Socket.io",
            "Kafka (for fan-out at scale)",
        ],
        tip: "<b>Interview move:</b> Start with HTTP polling ('it's simplest'), then upgrade to SSE or WebSockets when latency requirements demand it. Mention Pub/Sub for fan-out — it's how any server can deliver to any client.",
    },

    {
        id: "longtask",
        name: "Long-Running Tasks",
        icon: "⏳",
        ib: "#e2f5ef",
        cc: "#0d7a5f",
        tl: "Acknowledge fast, process in background, notify on completion",
        wh: "Video encoding, report generation, bulk imports, ML inference, any operation taking more than a few seconds. When synchronous processing would block the user and time out HTTP connections.",
        hw: "The pattern: (1) Web server validates request and immediately returns a job ID. (2) Job is pushed to a queue (SQS, Kafka). (3) Worker pool pulls jobs and executes. (4) Workers update job status in a DB. (5) Client polls status endpoint or receives push notification on completion. This gives fast response, independent scaling of workers, and fault isolation.",
        kf: [
            "Job queue (SQS/Kafka)",
            "Worker pool",
            "Job ID + status tracking",
            "Dead letter queue (failed jobs)",
            "Polling or push for status",
            "Idempotent job execution",
        ],
        uc: [
            {
                l: "YouTube: video upload → immediate ACK, encoding job queued → CDN deploy",
            },
            {
                l: "Report generation: POST /reports → jobId, workers generate async",
            },
            {
                l: "Bulk email: POST /campaigns/send → queued, workers fan out to SMTP",
            },
            {
                l: "ML inference: model predictions queued when GPU capacity is limited",
            },
        ],
        pros: [
            "Fast response to user — no HTTP timeout waiting for heavy processing",
            "Workers scale independently from web servers",
            "Fault isolation — worker crash doesn't affect API servers",
            "Dead letter queue captures failures for debugging and retry",
            "Job queue absorbs traffic spikes",
        ],
        cons: [
            "Added complexity: job DB, worker fleet, status polling or notifications",
            "NOT appropriate for sub-500ms latency requirements — adds inherent delay",
            "Backpressure needed or queue grows unbounded (hidden capacity problem)",
            "Clients must handle 'pending' state — complicates frontend code",
        ],
        ar: "Synchronous (wrong for heavy tasks):\n  Client → POST /encode → [waits 10 min] → response  ❌\n\nAsync worker pattern (right):\n  Client → POST /encode → {job_id: '42'} (immediate)  ✓\n  Worker: pulls job → encodes video → updates status\n  Client → GET /jobs/42 → {status: 'processing', progress: 45%}\n  Client → GET /jobs/42 → {status: 'done', url: '...'}\n\nWorker failure handling:\n  Job visibility timeout expires → requeued automatically\n  After N retries → moved to Dead Letter Queue",
        ex: [
            "Amazon SQS",
            "Apache Kafka",
            "Redis (as queue)",
            "Celery (Python)",
            "Temporal / AWS Step Functions",
        ],
        tip: "<b>Interview move:</b> Don't reflexively add a queue to every operation. Short jobs (under 1s) are better handled synchronously. Use this pattern only when processing time would break the user experience or time out HTTP.",
    },

    {
        id: "contention",
        name: "Dealing with Contention",
        icon: "🔒",
        ib: "#fff3e2",
        cc: "#b85e00",
        tl: "Prevent race conditions when multiple users compete for a resource",
        wh: "Booking the last concert seat, updating shared inventory, auction bidding, bank transfers. Any time multiple concurrent requests could corrupt the same data if processed simultaneously.",
        hw: "Solutions in order of complexity: (1) DB transactions with ACID — simplest, let the DB handle it with row-level locking. (2) Optimistic locking — read with version number, update only if version unchanged (good for low-contention). (3) Pessimistic locking — explicitly lock row before reading (good for high-contention). (4) Distributed lock — Redis SET NX EX for cross-service coordination. (5) Queue serialization — funnel all writes to a resource through a single queue consumer.",
        kf: [
            "DB transactions (ACID, simplest)",
            "Optimistic locking (version column)",
            "Pessimistic locking (SELECT FOR UPDATE)",
            "Distributed locks (Redis SET NX)",
            "Queue serialization",
            "Two-phase commit (distributed)",
        ],
        uc: [
            {
                l: "Ticketmaster: distributed lock holds seat for 10 min during checkout",
            },
            {
                l: "E-commerce: optimistic locking on inventory (version col) prevents oversell",
            },
            {
                l: "Bank transfer: DB transaction with SELECT FOR UPDATE on both accounts",
            },
            {
                l: "Auction: queue serializes bids so last-second race conditions can't occur",
            },
        ],
        pros: [
            "DB transactions: battle-tested, handles most cases, simple to reason about",
            "Optimistic locking: no blocking, good for read-heavy low-contention scenarios",
            "Distributed locks: works across microservices, flexible TTL",
            "Queue serialization: eliminates contention entirely for one resource",
        ],
        cons: [
            "Pessimistic locks block other readers/writers — can cause cascading slowdowns",
            "Distributed transactions across DBs (2PC) are complex, slow, and fragile",
            "Optimistic locking causes retries under high contention — can thrash",
            "Breaking data across services makes contention much harder to solve",
        ],
        ar: "Optimistic locking:\n  Read: SELECT *, version FROM inventory WHERE id=1\n  Update: UPDATE inventory SET qty=qty-1, version=version+1\n           WHERE id=1 AND version=5  -- fails if another updated first\n  If 0 rows updated → retry (someone else changed it)\n\nDistributed lock (Redis):\n  SET lock:seat-99 {holder} NX EX 600\n  → OK: you hold the lock, proceed\n  → nil: locked by someone else, show 'seat reserved'\n  Release: DEL lock:seat-99 (Lua script for atomicity)\n\nQueue serialization:\n  All bid events → single partition Kafka topic\n  One consumer processes bids sequentially — no races",
        ex: [
            "PostgreSQL (ACID + SELECT FOR UPDATE)",
            "Redis (Redlock / distributed lock)",
            "Kafka (serialized queue per resource)",
            "Optimistic locking (any RDBMS)",
        ],
        tip: "<b>Interview move:</b> Start with DB transactions — they solve most contention problems. Reach for distributed locks only when coordination is needed across services. Warn: splitting data across DBs takes on all problems the DB solved for free.",
    },

    {
        id: "scalereads",
        name: "Scaling Reads",
        icon: "📖",
        ib: "#f0ebff",
        cc: "#6b38d4",
        tl: "Handle read-heavy traffic with replicas, indexes, and caches",
        wh: "Read:write ratio is 10:1 or higher (Instagram, Twitter feeds). DB reads becoming a bottleneck. p99 read latency creeping up. When writes are manageable but reads are the bottleneck.",
        hw: "Follow the natural progression: (1) Indexes — the cheapest win, O(log n) vs O(n). (2) Read replicas — route SELECT queries to replicas, writes to primary. (3) Caching — Redis/Memcached in front of DB for hot data (~1ms vs ~50ms). (4) CDN — edge-cache static content and even API responses globally. (5) Denormalization — pre-join tables into fast read views at the cost of update complexity.",
        kf: [
            "Indexes (cheapest first win)",
            "Read replicas (horizontal scale)",
            "Cache-aside (Redis)",
            "CDN (static + API responses)",
            "Denormalization / materialized views",
            "Hot key handling (popular content)",
        ],
        uc: [
            {
                l: "Instagram: CDN serves photos, Redis caches timelines, replicas serve feed queries",
            },
            {
                l: "Twitter: pre-computed timelines in Redis sorted sets (fan-out on write)",
            },
            {
                l: "News site: CDN caches articles, DB only hit on publish or cache miss",
            },
            {
                l: "E-commerce: Redis caches product catalog, replicas serve search queries",
            },
        ],
        pros: [
            "Each layer is independently scalable and additive",
            "Indexes free — immediate performance gain with no architecture change",
            "Read replicas can scale horizontally to any read volume",
            "Cache reduces DB load by 90%+ for hot data, orders of magnitude faster",
        ],
        cons: [
            "Replication lag: read replicas can return stale data (seconds behind)",
            "Cache invalidation complexity grows with data relationships",
            "Hot keys (Taylor Swift's profile) overwhelm even replicated caches",
            "Denormalization causes write amplification and consistency drift",
        ],
        ar: "Read traffic progression:\n  Naive: all reads → single primary DB  ← bottleneck\n\n  Step 1: + indexes → O(n) becomes O(log n), free win\n  Step 2: + read replicas → SELECT → replica (lag: ~100ms)\n                             INSERT/UPDATE → primary\n  Step 3: + Redis cache\n    App → Redis GET key\n      HIT  → return (1ms)\n      MISS → replica query (50ms) → cache SET EX 300\n  Step 4: + CDN\n    Static/semi-static responses cached at edge globally\n\nHot key problem:\n  1M users load Taylor Swift's profile simultaneously\n  → Cache still overwhelmed (single key, single Redis node)\n  Solution: local in-process cache + Redis, or cache sharding",
        ex: [
            "PostgreSQL read replicas",
            "Redis / Memcached",
            "Cloudflare / CloudFront CDN",
            "Elasticsearch (for read-optimized search)",
            "Materialized views (Postgres)",
        ],
        tip: "<b>Interview move:</b> Walk through the progression: indexes → replicas → cache → CDN. Don't jump to caching before proposing indexes. Mention replication lag and how to handle the hot key problem for celebrity content.",
    },

    {
        id: "scalewrites",
        name: "Scaling Writes",
        icon: "✍️",
        ib: "#fdf0ec",
        cc: "#d44a1e",
        tl: "Distribute write load when a single DB can't keep up",
        wh: "Write throughput above 10K TPS. DB primary CPU pegged on writes. Single writer becoming a bottleneck. When adding read replicas doesn't help (the problem is writes, not reads).",
        hw: "Main strategies: (1) Sharding — distribute data across N DB nodes by a partition key. (2) Write queues / batching — buffer writes and flush in batches to reduce per-write overhead. (3) Vertical partitioning — separate tables for different services so each DB handles fewer write types. (4) CQRS — separate read and write paths entirely, optimize each independently.",
        kf: [
            "Horizontal sharding (partition by key)",
            "Write queue + batching",
            "Vertical partitioning (by service)",
            "CQRS (separate read/write models)",
            "Load shedding (drop low-priority writes)",
            "Good vs bad partition keys",
        ],
        uc: [
            {
                l: "Twitter: shard tweets by user_id — all of a user's tweets on one shard",
            },
            {
                l: "Ad click counter: batch 1000 clicks, flush to DB every second (not 1000 writes)",
            },
            {
                l: "E-commerce: separate order DB from product DB (vertical partitioning)",
            },
            {
                l: "Analytics pipeline: write to Kafka, batch-flush to columnar store",
            },
        ],
        pros: [
            "Sharding scales writes linearly — double shards, roughly double write capacity",
            "Write batching dramatically reduces per-write DB overhead",
            "Vertical partitioning simplifies each DB's schema and load",
            "Load shedding protects system during overload by prioritizing critical writes",
        ],
        cons: [
            "Sharding makes cross-shard transactions nearly impossible — design around it",
            "Bad shard key = hot shard (all writes hit one node, rest idle)",
            "Write batching introduces latency — data not immediately visible",
            "Resharding is painful: massive data migration event",
        ],
        ar: "Shard key selection:\n  BAD:  shard by created_at → all new writes hit 'today' shard\n  BAD:  shard by country → US shard gets 10x more writes\n  GOOD: shard by user_id (hash) → even distribution\n  GOOD: shard by entity_id (hash) → writes spread evenly\n\nWrite batching (ad clicks):\n  100K click events/sec → Kafka buffer\n  Worker: collect 1000 events → single DB batch insert\n  Result: 100 DB writes/sec instead of 100K  (1000x reduction)\n\nVertical partitioning:\n  users DB ← user writes only (account, profile)\n  orders DB ← order writes only (checkout, fulfillment)\n  Each DB has smaller schema, fewer writes, easier to shard",
        ex: [
            "PostgreSQL (manual sharding)",
            "DynamoDB / Cassandra (auto-sharding)",
            "Kafka (write buffer)",
            "Vitess (MySQL sharding layer)",
            "CQRS frameworks",
        ],
        tip: "<b>Interview move:</b> Do capacity math before proposing sharding — a tuned Postgres handles tens of thousands of TPS. When you do shard, clearly state your partition key and explain why it distributes evenly without hot spots.",
    },

    {
        id: "blobs",
        name: "Handling Large Blobs",
        icon: "🗂️",
        ib: "#e0f7fa",
        cc: "#0e7490",
        tl: "Direct client-to-storage transfers for files, images, and video",
        wh: "User uploads (photos, videos, documents), content delivery, any binary artifact too large to route through your app servers. When routing GBs through your servers would make them the bottleneck.",
        hw: "The key insight: don't route file bytes through your app servers. Use presigned URLs to let clients upload directly to blob storage (S3). On download, serve from CDN. Your app server only handles metadata (DB record) and generates temporary signed credentials. Multipart upload enables chunked parallel uploads with resume on failure for large files.",
        kf: [
            "Presigned URLs (direct client upload)",
            "Multipart upload (chunking + resume)",
            "CDN for delivery (not origin direct)",
            "Metadata in DB, blob in S3",
            "Event webhook on upload complete",
            "Signed URLs for access control",
        ],
        uc: [
            {
                l: "YouTube: client uploads video directly to S3, webhook triggers encoding job",
            },
            {
                l: "Dropbox: files chunked, each chunk uploaded to S3 with deduplication by hash",
            },
            { l: "Instagram: photo upload → S3 → CDN → metadata in Postgres" },
            {
                l: "Slack file sharing: presigned URL generated, client uploads, URL shared in message",
            },
        ],
        pros: [
            "App servers never see file bytes — not a bottleneck regardless of file size",
            "S3 multipart upload supports pause/resume for large files",
            "CDN delivers files globally with low latency from edge nodes",
            "Presigned URLs time-limited — access control without proxy overhead",
        ],
        cons: [
            "State sync: DB metadata and blob storage can diverge if upload fails mid-stream",
            "Lifecycle management: orphaned blobs accumulate if DB records deleted without cleanup",
            "Presigned URL expiry requires refresh logic for long operations",
            "Multi-step flow is more complex to implement and debug than simple POST",
        ],
        ar: "Upload flow:\n  1. Client → POST /upload/init → server generates presigned S3 URL\n  2. Server writes pending record to DB: {id, status:'pending', s3_key}\n  3. Client → PUT {presigned S3 URL} (direct to S3, bypasses servers)\n  4. S3 → webhook → your server: 'upload complete for s3_key'\n  5. Server updates DB: {status:'ready', url:'https://cdn.example.com/...'}\n\nDownload flow:\n  Client → GET /files/123 → server returns CDN signed URL\n  Client → CDN edge (HIT: instant, MISS: fetches from S3)\n\nChunked upload (large files):\n  File split into 5MB chunks\n  Each chunk uploaded in parallel → assembled in S3\n  Resumable: on failure, only re-upload incomplete chunks",
        ex: [
            "Amazon S3 (presigned URLs, multipart)",
            "Google Cloud Storage",
            "Cloudflare R2",
            "CloudFront / Cloudflare CDN",
            "AWS Lambda (webhook handler)",
        ],
        tip: "<b>Interview move:</b> Draw the three-component trio explicitly: S3 (origin) → CDN (delivery) → DB (metadata/URL pointer). Show the presigned URL upload flow — it demonstrates you understand production-grade file handling.",
    },

    {
        id: "multistep",
        name: "Multi-Step Processes",
        icon: "🔗",
        ib: "#fce8f5",
        cc: "#b5338a",
        tl: "Coordinate complex workflows that span services and survive failures",
        wh: "Order fulfillment (charge → reserve inventory → ship → notify), user onboarding, payment processing, video publishing pipelines. Any business process spanning multiple services where partial completion must be handled.",
        hw: "Approaches in order of complexity: (1) Synchronous orchestration — one service calls others in sequence (simple, tight coupling). (2) Event choreography — each step emits an event, next service reacts (loose coupling, harder to trace). (3) Saga pattern — each step has a compensating transaction for rollback. (4) Workflow engines (Temporal, Step Functions) — manage state, retries, and timeouts declaratively. The key insight: move from scattered state management to a single place that owns the workflow.",
        kf: [
            "Saga pattern (with compensating transactions)",
            "Event choreography",
            "Orchestrator service",
            "Temporal / Step Functions",
            "Idempotency keys (safe retries)",
            "Exactly-once execution",
        ],
        uc: [
            {
                l: "E-commerce order: charge payment → reserve inventory → create shipment → email",
            },
            {
                l: "Video publishing: upload → transcode → thumbnail → CDN deploy → notify",
            },
            {
                l: "Bank transfer: debit account A → credit account B → record ledger entry",
            },
            {
                l: "User signup: create account → send email → provision resources → log audit",
            },
        ],
        pros: [
            "Workflow engines provide automatic retries, timeouts, and state persistence",
            "Saga with compensations enables rollback without distributed transactions",
            "Event choreography decouples services — each evolves independently",
            "Audit trail: full history of every step and failure for debugging",
        ],
        cons: [
            "Choreography is hard to trace and debug — events scatter the flow across services",
            "Compensating transactions are hard to design and test (what's the reverse of 'send email'?)",
            "Workflow engines add operational complexity and infra cost",
            "Partial failures leave system in intermediate states that require careful handling",
        ],
        ar: "Saga (order fulfillment):\n  Step 1: Charge payment       → success or ROLLBACK: nothing\n  Step 2: Reserve inventory    → success or ROLLBACK: refund payment\n  Step 3: Create shipment      → success or ROLLBACK: release inventory + refund\n  Step 4: Send confirmation    → success or ROLLBACK: cancel shipment + release + refund\n\nEach step has a compensating action executed on failure.\n\nWorkflow engine (Temporal pseudocode):\n  workflow OrderFulfillment:\n    payment = await chargePayment(order)\n    try:\n      inventory = await reserveInventory(order)\n      shipment  = await createShipment(order)\n      await sendConfirmation(order)\n    catch error:\n      await refund(payment)  -- automatic on failure",
        ex: [
            "Temporal (workflow engine)",
            "AWS Step Functions",
            "Apache Kafka (event choreography)",
            "Saga pattern (any language)",
            "Outbox pattern (reliable event publishing)",
        ],
        tip: "<b>Interview move:</b> For simple flows, synchronous orchestration is fine. For complex multi-service flows, mention sagas with compensating transactions. For very complex workflows, mention Temporal/Step Functions as production-grade solutions.",
    },

    {
        id: "proximity",
        name: "Proximity-Based Services",
        icon: "📍",
        ib: "#e2f5ef",
        cc: "#0d7a5f",
        tl: "Efficiently find entities by geographic location",
        wh: "Ride-sharing (find nearby drivers), food delivery (nearby restaurants), store locators, dating apps (nearby users). Any feature requiring 'find X within Y km of this location.'",
        hw: "Key insight: a standard DB query like 'WHERE lat BETWEEN x AND y AND lng BETWEEN a AND b' doesn't use indexes efficiently on both dimensions simultaneously. Geospatial indexes solve this. Approaches: (1) PostGIS extension for Postgres — adds ST_DWithin, ST_Distance. (2) Redis GEOADD/GEORADIUS — fast in-memory geospatial. (3) Elasticsearch with geo_point — scales for millions of indexed locations. (4) Quadtree / geohash — spatial partitioning for custom solutions.",
        kf: [
            "PostGIS (Postgres extension)",
            "Redis GEOADD/GEORADIUS",
            "Geohash (spatial indexing)",
            "Quadtree / H3 grid",
            "Bounding box pre-filter",
            "Haversine distance (great-circle)",
        ],
        uc: [
            {
                l: "Uber: find drivers within 2km using Redis GEORADIUS (fast, in-memory)",
            },
            {
                l: "Yelp: find restaurants within 5 miles using Postgres PostGIS",
            },
            {
                l: "Tinder: find users within 50km using geohash-bucketed DynamoDB",
            },
            {
                l: "Gopuff: find open warehouses within delivery range using PostGIS",
            },
        ],
        pros: [
            "PostGIS: mature, supports complex spatial queries (polygons, routes)",
            "Redis GEORADIUS: sub-millisecond for active-entity lookups (drivers, users online)",
            "Geohash: simple spatial bucketing, easy to implement and shard",
            "Scales to millions of indexed locations with the right index choice",
        ],
        cons: [
            "Spatial indexes are only worthwhile for 10K+ entities — don't over-engineer for small datasets",
            "Edge cases: entities near geohash boundaries require querying neighboring cells too",
            "Driver/user location updates are write-heavy — Redis preferred over DB for frequent updates",
            "Global queries don't make sense for most proximity use cases — scope to city/region",
        ],
        ar: "Redis geospatial (Uber drivers):\n  GEOADD drivers:city-SF 37.7749 -122.4194 'driver:42'\n  GEORADIUS drivers:city-SF 37.7600 -122.4300 2 km ASC COUNT 5\n  → returns 5 nearest drivers within 2km, sorted by distance\n\nPostGIS (Yelp restaurants):\n  SELECT * FROM restaurants\n  WHERE ST_DWithin(\n    location::geography,\n    ST_MakePoint(-122.43, 37.77)::geography,\n    5000  -- 5km in meters\n  )\n  ORDER BY ST_Distance(location, ...) LIMIT 20;\n\nGeohash bucketing:\n  Location → geohash string (e.g. '9q8yy')\n  Query: entities WHERE geohash LIKE '9q8y%'\n  (covers ~5km box, query neighboring hashes for edge cases)",
        ex: [
            "PostGIS (Postgres extension)",
            "Redis GEOADD/GEORADIUS",
            "Elasticsearch geo_point",
            "H3 hexagonal grid (Uber)",
            "S2 geometry library (Google)",
        ],
        tip: "<b>Interview move:</b> Don't reach for geospatial indexes for small datasets — a simple scan of 1,000 items beats the overhead. For large active entities (drivers), Redis geospatial. For persistent indexed entities (restaurants), PostGIS or Elasticsearch.",
    },
];

var activeId = "realtime";

function pick(id) {
    activeId = id;
    renderAll();
}

function renderAll() {
    var t = null;
    for (var i = 0; i < DATA.length; i++) {
        if (DATA[i].id === activeId) {
            t = DATA[i];
            break;
        }
    }
    if (!t) return;

    var ph = "";
    for (var i = 0; i < DATA.length; i++) {
        var x = DATA[i];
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
        '">Pattern</span>' +
        "</div>" +
        '<div class="sec"><div class="sl">When to use</div><div class="st">' +
        t.wh +
        "</div></div>" +
        '<div class="sec"><div class="sl">How it works</div><div class="st">' +
        t.hw +
        "</div></div>" +
        '<div class="sec"><div class="sl">Key concepts</div><div class="tags">' +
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
        '<div class="sec"><div class="sl">Cons / tradeoffs</div>' +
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
        '<div class="sec"><div class="sl">Pattern mechanics</div><div class="arch">' +
        t.ar +
        "</div></div>" +
        '<div class="sec"><div class="sl">Technologies</div><div class="chips">' +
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

renderAll();
window.pick = pick;