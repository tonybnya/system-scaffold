var CATS = ["All", "Networking", "Data", "Scaling", "Theory"];
var DATA = [
    {
        id: "net",
        name: "Networking",
        icon: "🌐",
        ib: "#e8eeff",
        cat: "Networking",
        cc: "#1a56f0",
        tl: "Protocols, connections & latency fundamentals",
        wh: "Every distributed system. Pick the right protocol and understand latency before designing anything. Default HTTP; upgrade to WebSockets/gRPC only when the problem demands it.",
        hw: "HTTP is stateless request-response over TCP. WebSockets upgrade an HTTP connection into a persistent bidirectional channel. SSE is server-to-client push only over HTTP (simpler). gRPC uses binary protobuf over HTTP/2 for fast internal calls. L4 LB operates at TCP level (needed for WebSockets); L7 at HTTP level (routes by path/header, more flexible).",
        kf: [
            "HTTP/REST (default)",
            "WebSockets (bidirectional RT)",
            "SSE (server push only)",
            "gRPC (internal perf)",
            "L4 vs L7 load balancing",
            "Geographic latency (physics)",
        ],
        uc: [
            {
                l: "Chat / collab editing → WebSockets (both sides send messages freely)",
            },
            {
                l: "Live scores / notifications → SSE (server pushes only, simpler infra)",
            },
            {
                l: "Internal microservice calls → gRPC (~10x faster than JSON/HTTP)",
            },
            { l: "Everything else → REST over HTTP (universally understood)" },
        ],
        pros: [
            "HTTP works everywhere with no special infrastructure",
            "WebSockets enable true real-time bidirectional communication",
            "gRPC is ~10x faster for internal service-to-service calls",
            "SSE is simpler than WS for push-only scenarios",
        ],
        cons: [
            "WebSockets stateful — need L4 LB or sticky sessions",
            "gRPC not natively supported by browsers",
            "Persistent connections consume server memory at scale",
            "Cross-region latency is physics: ~80ms NY to London minimum",
        ],
        ar: "REST:  Client ──HTTP req/resp──▶ Server (stateless)\nSSE:   Client ──HTTP open──▶ Server ──push events──▶ Client\nWS:    Client ◀──────── full duplex ───────▶ Server\ngRPC:  SvcA ──protobuf/HTTP2──▶ SvcB (internal only, fast)",
        ex: [
            "TCP/IP",
            "HTTP/1.1 and HTTP/2",
            "WebSockets (RFC 6455)",
            "Server-Sent Events",
            "gRPC / protobuf",
        ],
        tip: "<b>Interview move:</b> Default REST. Mention WebSockets only for true bidirectional real-time (chat, collab editing). SSE for feeds/notifications. gRPC for internal calls — a senior-level signal.",
    },
    {
        id: "api",
        name: "API Design",
        icon: "🔌",
        ib: "#e2f5ef",
        cat: "Networking",
        cc: "#0d7a5f",
        tl: "Clean endpoints, pagination & auth patterns",
        wh: "Every interview. Sketch 4-5 key endpoints in about 2 minutes, then move on. Over-designing APIs is the #1 time-wasting mistake. Interviewers want architecture discussions, not perfect REST.",
        hw: "REST maps resources to URL paths using HTTP verbs. GET reads, POST creates, PUT/PATCH updates, DELETE removes. Cursor-based pagination for real-time feeds (inserts don't shift pages). Offset pagination for static data. JWT tokens for user auth; API keys for service-to-service calls.",
        kf: [
            "RESTful resource URLs",
            "HTTP verbs (CRUD)",
            "Cursor pagination (real-time feeds)",
            "Offset pagination (static data)",
            "JWT (users)",
            "API keys (services)",
        ],
        uc: [
            { l: "GET /users/{id} — fetch user profile" },
            { l: "POST /events/{id}/bookings — create booking (Ticketmaster)" },
            {
                l: "GET /feed?cursor=eyJpZCI6MTAwfQ&limit=20 — paginated timeline",
            },
            { l: "DELETE /sessions/{token} — logout endpoint" },
        ],
        pros: [
            "REST universally understood — no explanation needed",
            "HTTP verbs communicate intent clearly",
            "Cursor pagination handles real-time inserts without shifting pages",
            "Stateless — horizontally scalable trivially",
        ],
        cons: [
            "Over/under-fetching: one endpoint returns too much or too little",
            "N+1 problem: fetch list, then detail per item = O(n) requests",
            "REST chatty vs GraphQL for complex nested UI data",
            "API versioning (/v1/ /v2/) adds long-term maintenance burden",
        ],
        ar: 'Cursor pagination:\n  GET /posts?after=eyJpZCI6MTAwfQ&limit=20\n  → {data:[...], next_cursor:"eyJpZCI6MTIwfQ", has_more:true}\n\nOffset pagination (simpler, but breaks on inserts):\n  GET /posts?offset=40&limit=20',
        ex: ["REST / HTTP", "GraphQL", "gRPC", "OpenAPI / Swagger"],
        tip: "<b>Interview move:</b> 4-5 endpoints in ~2 minutes, then move on. Cursor pagination for live feeds. JWT for auth. Do NOT spend 10+ minutes here — it signals you are avoiding the harder architectural problems.",
    },
    {
        id: "dm",
        name: "Data Modeling",
        icon: "🗂️",
        ib: "#fff3e2",
        cat: "Data",
        cc: "#b85e00",
        tl: "Schema design, normalization & access patterns",
        wh: "Right after API design. Schema decisions have massive downstream effects on performance and scalability. Bad data models cause painful rewrites. Default: normalized relational. Only denormalize specific hot read paths when justified by performance needs.",
        hw: "Relational: tables + foreign keys + SQL joins + ACID transactions. Normalization splits data to avoid duplication (update once, reflected everywhere). Denormalization copies data to avoid joins (faster reads, harder writes). NoSQL (DynamoDB): design around access patterns first, then derive the partition key from them. Partition key = which shard; sort key = ordering within shard.",
        kf: [
            "Relational (Postgres default)",
            "NoSQL (DynamoDB/Mongo)",
            "Normalization (no duplication)",
            "Denormalization (fast reads)",
            "Partition + sort key design",
            "Access-pattern-first for NoSQL",
        ],
        uc: [
            {
                l: "E-commerce: users to orders to products (relational, FK constraints)",
            },
            {
                l: "Social posts: denormalize author into post row (avoid join on every read)",
            },
            { l: "DynamoDB PK=userId SK=timestamp → fast user timeline query" },
            {
                l: "Multi-tenant SaaS: PK=orgId → all org data on one partition",
            },
        ],
        pros: [
            "Relational: flexible queries, ACID, FK integrity enforced by DB",
            "Normalization: change data once, consistent everywhere",
            "Denormalization: fast reads without joins on hot paths",
            "NoSQL: horizontal scale, no migrations, fast key lookups",
        ],
        cons: [
            "Denormalization: write amplification — update name means update all rows",
            "NoSQL global queries (trending) require expensive full-table scans",
            "Wrong partition key = hot shard, one node handles all traffic",
            "Schema migrations on large Postgres tables are operationally painful",
        ],
        ar: "Normalized:\n  orders(id, user_id→users, product_id→products, amount)\n\nDenormalized:\n  orders(id, user_id, username, product_name, amount)\n  [username duplicated: update user = update all order rows]\n\nDynamoDB access-pattern design:\n  PK=userId SK=timestamp → fast user timeline\n  GSI PK=hashtag → query by hashtag (secondary index)",
        ex: ["PostgreSQL", "DynamoDB", "MongoDB", "MySQL"],
        tip: "<b>Interview move:</b> Start normalized relational. Propose denormalization only for a specific hot read path. For NoSQL, state access patterns first, then derive the partition key from them.",
    },
    {
        id: "idx",
        name: "DB Indexing",
        icon: "📇",
        ib: "#f0ebff",
        cat: "Data",
        cc: "#6b38d4",
        tl: "B-tree, hash, compound & specialized indexes",
        wh: "Any query that scans the full table is a red flag. Without indexes, finding a user by email means reading every row. Always index foreign keys and frequently-filtered columns. External indexes for full-text and geo queries.",
        hw: "B-tree: sorted tree, supports exact match AND range queries — the default. Hash: faster for exact match, cannot do range queries. Compound: one index covering multiple filter columns. GIN (Postgres): inverted index for full-text search. PostGIS: r-tree for geospatial queries. External (Elasticsearch): synced via Change Data Capture for rich search — accepts small staleness.",
        kf: [
            "B-tree (range + exact, default)",
            "Hash (exact only, faster)",
            "Compound index (multi-column)",
            "Full-text / GIN (Postgres)",
            "Geospatial (PostGIS)",
            "CDC sync to Elasticsearch",
        ],
        uc: [
            { l: "INDEX(email) on users — login: O(log n) vs O(n) full scan" },
            {
                l: "INDEX(user_id) on posts — user timeline without scanning all posts",
            },
            {
                l: "COMPOUND INDEX(city, date) — events in NYC on Dec 25 in one index",
            },
            {
                l: "Elasticsearch — full-text search via CDC (small acceptable staleness)",
            },
        ],
        pros: [
            "Turns O(n) scan into O(log n) tree lookup",
            "Compound index covers multi-column filters in one structure",
            "Full-text and geo indexes unlock queries impossible on raw tables",
            "Postgres supports many index types simultaneously",
        ],
        cons: [
            "Every index slows writes — updated on every insert/update",
            "Indexes consume significant disk space at scale",
            "External search indexes lag primary DB via CDC (eventual consistency)",
            "Too many indexes = write bottleneck on high-write tables",
        ],
        ar: "Without index:\n  SELECT * FROM users WHERE email='x@y.com'\n  → full table scan: read all 10 million rows\n\nWith B-tree index on email:\n  → O(log 10M) ≈ 23 comparisons\n\nExternal search pipeline (CDC):\n  Postgres → Debezium → Kafka → Elasticsearch\n  (100ms to a few second lag — fine for search)",
        ex: [
            "PostgreSQL B-tree/Hash/GIN",
            "MySQL indexes",
            "Elasticsearch",
            "PostGIS (geospatial)",
        ],
        tip: "<b>Interview move:</b> State query patterns, then propose indexes. 'I will index user_id on posts for the timeline query.' For search: 'sync to Elasticsearch via CDC — slightly stale but fine for search.'",
    },
    {
        id: "cach",
        name: "Caching",
        icon: "⚡",
        ib: "#e2f5ef",
        cat: "Data",
        cc: "#0d7a5f",
        tl: "In-memory speed layer — 1ms vs 50ms DB reads",
        wh: "DB getting hammered with repeated reads. Hot data that rarely changes. Session storage. Expensive computed aggregations. NOT for write-heavy or highly volatile data.",
        hw: "Cache-aside (most common): on read, check cache. Hit: return (1ms). Miss: query DB (50ms), populate cache with TTL, return. Write-through: write cache + DB simultaneously. Write-back: write cache, async flush to DB (fastest, risk of data loss). LRU eviction removes least-recently-used items when memory fills up.",
        kf: [
            "Cache-aside (lazy load, most common)",
            "Write-through / write-back strategies",
            "TTL-based expiry",
            "LRU / LFU eviction",
            "Redis sorted sets and hashes",
            "Cache stampede protection",
        ],
        uc: [
            {
                l: "Twitter: pre-computed timelines in Redis sorted set by timestamp",
            },
            {
                l: "Ticketmaster: cache popular event pages; invalidate on event update",
            },
            { l: "Web sessions: Redis HSET — avoid DB hit on every request" },
            { l: "Analytics: hourly aggregates from cron, stored in Redis" },
        ],
        pros: [
            "~1ms Redis vs 20-50ms DB — 20-50x speedup on hot reads",
            "Drastically reduces DB load and keeps read replicas small",
            "Rich data structures: sorted sets, lists, hashes, bitmaps",
            "TTL auto-expiry passively handles stale data",
        ],
        cons: [
            "Cache invalidation is hard — stale reads after writes if not handled",
            "Cache stampede: Redis down means all requests hit DB simultaneously",
            "Extra operational component to manage and monitor",
            "Write-back risks data loss on cache crash before async flush",
        ],
        ar: "Cache-aside read:\n  App → Redis GET key\n    HIT  → return value (1ms)\n    MISS → Postgres query (50ms)\n         → Redis SET key val EX 300\n         → return value\n\nInvalidation on write:\n  App → Postgres UPDATE\n      → Redis DEL key\n  Next read will repopulate the cache",
        ex: [
            "Redis (most common)",
            "Memcached (simpler, strings only)",
            "In-process LRU (small config/flags)",
            "CDN caching (static assets)",
        ],
        tip: "<b>Interview move:</b> Name WHAT you cache AND the Redis data structure. 'Cache top 100 events as sorted set scored by popularity' is far stronger than 'add a cache.' Always state your invalidation strategy.",
    },
    {
        id: "sh",
        name: "Sharding",
        icon: "🔀",
        ib: "#fdf0ec",
        cat: "Scaling",
        cc: "#d44a1e",
        tl: "Split data across nodes when one DB hits its limits",
        wh: "Single DB hitting storage (above a few TB), write throughput (above 10K TPS), or read limits. Do capacity math first — sharding too early adds massive complexity for zero benefit.",
        hw: "Split data across multiple independent DB nodes (shards). Each shard owns a subset of data. Hash sharding: hash(shard_key) % N gives even distribution (default choice). Range sharding: ranges of values per shard (hot spot risk if traffic isn't uniform). Cross-shard queries require scatter-gather across all shards — design your shard key to make common queries hit exactly one shard.",
        kf: [
            "Hash sharding (default, even distribution)",
            "Range sharding (hot spot risk)",
            "Shard key selection (critical decision)",
            "Cross-shard scatter-gather (expensive)",
            "Hot spot avoidance",
            "Resharding complexity",
        ],
        uc: [
            {
                l: "Instagram: shard by user_id — all user data co-located, fast user queries",
            },
            {
                l: "Multi-tenant SaaS: shard by org_id — tenant isolation, no cross-shard joins",
            },
            {
                l: "Messaging: shard by conversation_id — full convo on one shard",
            },
            {
                l: "Avoid: sharding at 500GB — tuned Postgres handles multiple terabytes",
            },
        ],
        pros: [
            "Scales write throughput horizontally beyond single-node limits",
            "Scales storage to petabytes across many nodes",
            "Data locality: user queries hit exactly one shard",
            "Independent failure isolation per shard",
        ],
        cons: [
            "Cross-shard joins = scatter-gather across all N shards (very slow)",
            "Cross-shard transactions need distributed sagas (complex and slow)",
            "Hot spots: celebrity user hammers one shard while others idle",
            "Resharding = massive data migration, a painful operational event",
        ],
        ar: "Hash sharding (4 shards):\n  shard = hash(user_id) % 4\n  user_id=101 → shard 1, user_id=202 → shard 2\n\nFAST: 'all posts by user_id=101' → 1 shard only\nSLOW: 'trending posts globally' → 4 shards + aggregate\n\nResharding (adding shard 5):\n  Simple modulo: move ~80% of all data (catastrophic)\n  Consistent hashing: move only ~20% (manageable)",
        ex: [
            "PostgreSQL (manual)",
            "DynamoDB (automatic)",
            "Cassandra (token ring)",
            "MongoDB (auto-sharding)",
            "Vitess",
        ],
        tip: "<b>Interview move:</b> Propose sharding only when capacity math justifies it. State your shard key plus the tradeoff: 'fast for user-scoped queries, expensive for global aggregations.' That is all interviewers need.",
    },
    {
        id: "ch",
        name: "Consistent Hashing",
        icon: "🔄",
        ib: "#fce8f5",
        cat: "Scaling",
        cc: "#b5338a",
        tl: "Add/remove nodes — move only 1/N keys, not everything",
        wh: "Distributed caches or sharded DBs needing elastic scaling. Avoids the catastrophic 'remap everything' problem of simple modulo hashing when cluster size changes.",
        hw: "Hash both servers and keys onto a virtual ring (0 to 2^32). Each key belongs to the next server clockwise on the ring. Adding a server: only keys between the new server and its predecessor migrate. Removing a server: only that server's keys move to the next. Virtual nodes (vnodes, ~150 per physical server) ensure even distribution across heterogeneous hardware.",
        kf: [
            "Virtual hash ring (0..2^32)",
            "Virtual nodes / vnodes (~150 per server)",
            "Minimal key remapping (~1/N on change)",
            "Elastic add/remove without downtime",
            "Even distribution via vnodes",
            "Used by Redis Cluster, Cassandra, DynamoDB",
        ],
        uc: [
            {
                l: "Redis Cluster: add node → only ~1/N keys migrate, no full rehash",
            },
            {
                l: "Cassandra: token ring with vnodes prevents hot spots on unequal hardware",
            },
            {
                l: "DynamoDB: consistent hashing under the hood for partition routing",
            },
            {
                l: "CDN routing: stable request mapping when edge nodes go up or down",
            },
        ],
        pros: [
            "Add 1 node to N-node cluster: move only 1/N data (not 90%)",
            "Remove a node: only that node's keys migrate to the next",
            "Vnodes ensure statistical evenness across heterogeneous hardware",
            "Enables live elastic scaling without downtime or full rehash",
        ],
        cons: [
            "More complex to implement than simple modulo hashing",
            "Uneven distribution possible without vnodes (mitigated by ~150 vnodes)",
            "Key lookup requires ring traversal (very small overhead)",
            "Small consistency gap during migration window",
        ],
        ar: "Simple modulo problem:\n  N=10 servers, add 1 → N=11\n  hash(k)%10 vs hash(k)%11 differ for ~90% of keys\n  → cache miss storm on entire dataset\n\nConsistent hashing solution:\n  Add S_new between S2 and S3 on ring\n  → only keys in range (S2, S_new] migrate\n  → ~10% of keys move (not 90%)\n\nVnodes (150 per physical server):\n  → statistical evenness, no hot spots",
        ex: [
            "Redis Cluster",
            "Apache Cassandra (token ring)",
            "Amazon DynamoDB",
            "Memcached",
            "HAProxy",
        ],
        tip: "<b>Interview move:</b> You rarely need to explain the mechanics in detail. Just say 'use consistent hashing for the cache cluster so adding nodes avoids a full rehash.' Bring up when discussing elastic scaling.",
    },
    {
        id: "cap",
        name: "CAP Theorem",
        icon: "⚖️",
        ib: "#e0f7fa",
        cat: "Theory",
        cc: "#0e7490",
        tl: "Consistency vs Availability during network partitions",
        wh: "When discussing replication or distributed data. When interviewer asks 'what if a node fails?' You choose between CP (refuse requests to stay correct) or AP (serve stale data to stay available). Partition tolerance is mandatory in any real distributed system.",
        hw: "CAP: during a network partition, choose Consistency (all nodes return same data; some requests may fail) OR Availability (all nodes respond; data may be temporarily stale). PACELC extends this: even without partitions, strong consistency adds latency because nodes must coordinate before responding. Eventual consistency means all nodes converge given enough time — different from weak consistency which makes no convergence guarantee.",
        kf: [
            "Consistency (C) — same data everywhere",
            "Availability (A) — always respond",
            "Partition tolerance (P) — mandatory",
            "CP vs AP — the real choice",
            "Eventual consistency (converges)",
            "PACELC — latency tradeoff in normal ops",
        ],
        uc: [
            {
                l: "Social feeds / recommendations → AP: stale for 2s is fine; downtime is not",
            },
            {
                l: "Inventory / seat booking → CP: overselling a seat is a real business error",
            },
            {
                l: "Banking / payments → CP: wrong balance = fraud; refuse rather than lie",
            },
            {
                l: "Analytics dashboards → AP: approximate data fine, availability matters more",
            },
        ],
        pros: [
            "Eventual consistency: high availability, low latency, easy to scale",
            "Strong consistency: data always correct, prevents business logic errors",
            "Can mix: different consistency requirements per service in same app",
            "PACELC awareness impresses senior interviewers",
        ],
        cons: [
            "Strong consistency adds latency — nodes coordinate before every response",
            "Eventual consistency = stale reads; bugs if code assumes freshness",
            "Distributed transactions for strong consistency are complex and slow",
            "CAP only covers partition behavior; PACELC covers normal operation too",
        ],
        ar: "CP (choose consistency):\n  Partition detected → replica refuses reads until synced\n  → User sees error; data is never wrong\n  Examples: ZooKeeper, HBase, Postgres (single primary)\n\nAP (choose availability):\n  Partition detected → replica serves potentially stale data\n  → User always gets a response (may be slightly old)\n  Examples: Cassandra, DynamoDB (eventual mode)\n\nPACELC insight:\n  No partition → strong C still adds latency\n  (nodes coordinate round-trip before every response)",
        ex: [
            "CP: HBase, ZooKeeper, Postgres",
            "AP: Cassandra, DynamoDB, CouchDB",
            "Eventual: DNS, CDN caches",
            "Strong: RDBMS transactions",
        ],
        tip: "<b>Interview move:</b> Default eventual consistency. Say 'strong consistency' only for money, inventory, or booking. You can mix: 'product descriptions are eventual; checkout is strongly consistent.'",
        cap: true,
    },
    {
        id: "nums",
        name: "Numbers to Know",
        icon: "🔢",
        ib: "#fff3e2",
        cat: "Theory",
        cc: "#b85e00",
        tl: "Latency, throughput & capacity for back-of-envelope math",
        wh: "Do math when making design decisions, not as an upfront ritual. 'Should I shard?' 'Can Redis handle this?' 'Do I need a CDN?' You cannot answer these without rough numbers. Use orders of magnitude — not memorized exact figures.",
        hw: "Key latency tiers: memory ~100ns, SSD ~100μs, same-DC network ~1ms, Redis ~1ms, Postgres indexed ~5ms, Postgres full scan ~50ms, cross-continent 80 to 200ms. Throughput: Redis ~500K ops/sec, Postgres ~50K TPS simple queries, queue broker ~1M msgs/sec. Storage: Postgres comfortable to a few TB, shard after that. Modern hardware handles far more than most candidates assume.",
        kf: [
            "Memory: ~100 ns",
            "SSD random read: ~100 μs",
            "Same-DC network: ~1 ms",
            "Redis GET: ~1 ms",
            "Postgres indexed: ~5 ms",
            "Cross-continent: 80–200 ms",
        ],
        uc: [
            {
                l: "'Need sharding?' → 10K TPS, 500GB: No. 100K TPS, 50TB: Yes.",
            },
            {
                l: "'Is CDN worth it?' → Tokyo users hitting NYC: 150ms minimum → Yes.",
            },
            {
                l: "'Can single Redis handle this?' → 200K reads/sec → Yes, one instance.",
            },
            {
                l: "'How many app servers?' → 50K RPS / 5K per server = 10 + headroom.",
            },
        ],
        pros: [
            "Back-of-envelope shows you think at scale, not just architecture patterns",
            "Prevents premature optimization (sharding at 500GB adds complexity for nothing)",
            "Justifies design choices with numbers rather than gut feeling",
            "Spots impossible designs: 50ms SLA + 3 cross-DC hops will not work",
        ],
        cons: [
            "Easy to misremember — use orders of magnitude, not precise figures",
            "Hardware improves yearly — avoid using old numbers from 2015",
            "Context matters: 50K TPS for simple KV reads vs complex joins is very different",
        ],
        ar: "Latency ladder (orders of magnitude):\n  L1 cache hit          ~1 ns\n  RAM access            ~100 ns\n  SSD random read       ~100 μs\n  Same-DC network       ~1 ms\n  Redis GET             ~1 ms\n  Postgres (with index) ~5 ms\n  Postgres (full scan)  ~50 ms\n  Cross-continent       ~80–200 ms",
        ex: [
            "Jeff Dean's latency numbers",
            "Google SRE book",
            "Brendan Gregg performance tools",
        ],
        tip: "<b>Interview move:</b> Do math when it matters, not upfront. Walk through it: '50K RPS, each server handles ~5K, so ~10 servers plus headroom.' Show your reasoning — interviewers want the thinking, not memorized constants.",
        nums: true,
    },
];

var activeCat = "All",
    activeId = "net";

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
    var capHtml = "";
    if (t.cap) {
        capHtml =
            '<div class="sec"><div class="sl">CP vs AP quick guide</div>' +
            '<div class="cg">' +
            '<div class="cb" style="border-color:#0e7490;background:#e0f7fa"><div class="cbt" style="color:#0e7490">Choose CP (consistency)</div><div class="cbd" style="color:#0c5a6e">Banking · Payments · Inventory · Ticket booking</div></div>' +
            '<div class="cb" style="border-color:#0d7a5f;background:#e2f5ef"><div class="cbt" style="color:#0d7a5f">Choose AP (availability)</div><div class="cbd" style="color:#0a5a45">Social feeds · Analytics · Recommendations · Caches</div></div>' +
            "</div>" +
            '<div class="pacelc"><strong>PACELC:</strong> Even without partitions, strong consistency adds latency — nodes must coordinate before every response.</div>' +
            "</div>";
    }
    var numsHtml = "";
    if (t.nums) {
        numsHtml =
            '<div class="sec"><div class="sl">Scale trigger reference</div>' +
            '<table class="nt"><tr><th>Component</th><th>Key metrics</th><th>Scale trigger</th></tr>' +
            '<tr><td class="co">Caching</td><td>~1ms latency, 100K+ ops/sec</td><td>Hit rate below 80%, memory above 80%</td></tr>' +
            '<tr><td class="co">Databases</td><td>~50K TPS, under 5ms indexed read</td><td>Writes above 10K TPS, storage above few TB</td></tr>' +
            '<tr><td class="co">App servers</td><td>100K+ connections, 8-64 cores</td><td>CPU above 70%, response above SLA</td></tr>' +
            '<tr><td class="co">Message queues</td><td>~1M msgs/sec per broker</td><td>Throughput above 800K/sec, consumer lag growing</td></tr>' +
            "</table></div>";
    }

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
        capHtml +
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
        '<div class="sec"><div class="sl">Pattern and mechanics</div><div class="arch">' +
        t.ar +
        "</div></div>" +
        numsHtml +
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

renderNav();
renderAll();
window.pick = pick;
window.setCat = setCat;