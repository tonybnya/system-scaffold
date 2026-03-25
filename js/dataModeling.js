var CATS = ["All", "DB Models", "Schema Design"];
var DATA = [
    {
        id: "sql",
        name: "Relational (SQL)",
        icon: "🗄️",
        ib: "#e8eeff",
        cc: "#1a56f0",
        cat: "DB Models",
        tl: "Default choice — tables, FK constraints, ACID, flexible queries",
        wh: "Default for almost every system design interview. Structured data with clear relationships. When you need ACID transactions, referential integrity, or complex multi-table queries. Social apps, e-commerce, booking systems — all fit naturally.",
        hw: "Data lives in tables with fixed schemas. Rows are records, columns are attributes. Foreign keys enforce relationships between tables and prevent orphaned records. ACID transactions ensure all-or-nothing operations. SQL supports arbitrary joins, filters, and aggregations. Indexes accelerate queries. The 'scalability' knock on SQL is exaggerated — Facebook and Airbnb run on relational foundations.",
        kf: [
            "Tables + columns + rows",
            "Foreign keys (referential integrity)",
            "ACID transactions",
            "SQL joins (arbitrary queries)",
            "Indexes (B-tree, GIN, spatial)",
            "Read replicas + sharding for scale",
        ],
        uc: [
            {
                l: "Social media: users, posts, comments, likes — clear relationships, FK constraints",
            },
            {
                l: "E-commerce: users, products, orders, payments — ACID for checkout flow",
            },
            {
                l: "Booking system: events, seats, reservations — transactions prevent double-booking",
            },
            {
                l: "Any product design interview — safe, universally understood default",
            },
        ],
        pros: [
            "ACID transactions: all-or-nothing operations, no partial failures",
            "Flexible queries: arbitrary joins, filters, aggregations with SQL",
            "Foreign keys: DB enforces integrity, no orphaned records",
            "Mature tooling: great indexing, query planning, monitoring",
            "Scales further than most think: read replicas, sharding, connection pooling",
        ],
        cons: [
            "Schema migrations painful on large tables (ALTER TABLE locks rows)",
            "Horizontal sharding requires application-level logic or Vitess",
            "Joins at scale can be expensive — must denormalize hot read paths",
            "Multi-table joins are a performance trap if not indexed correctly",
        ],
        ar: "Social media schema (normalized):\n  users:    id (PK), username, email, created_at\n  posts:    id (PK), user_id (FK→users), content, created_at\n  comments: id (PK), post_id (FK→posts), user_id (FK→users), content\n  likes:    user_id (FK→users), post_id (FK→posts), created_at\n             PK = (user_id, post_id) composite\n\nACID transaction (bank transfer):\n  BEGIN;\n    UPDATE accounts SET balance -= 100 WHERE id = 1;\n    UPDATE accounts SET balance += 100 WHERE id = 2;\n  COMMIT; -- both or neither\n\nIndexes:\n  posts.user_id     → fast 'all posts by user'\n  posts.created_at  → fast 'recent posts'\n  (user_id, created_at) composite → fast user timeline",
        ex: [
            "PostgreSQL (recommended)",
            "MySQL",
            "Amazon Aurora",
            "CockroachDB (distributed SQL)",
        ],
        tip: "<b>Interview move:</b> Default to Postgres. Say 'ACID transactions ensure consistency for the checkout flow' or 'foreign keys prevent orphaned bookings.' Resist the urge to show off with exotic DB types.",
        warn: "<b>Warning:</b> Choosing a graph, document, or wide-column DB in an interview just because it sounds sophisticated is a red flag. Stick with SQL unless requirements clearly demand otherwise.",
    },

    {
        id: "nosql-doc",
        name: "Document DB",
        icon: "📋",
        ib: "#fff3e2",
        cc: "#b85e00",
        cat: "DB Models",
        tl: "Flexible JSON documents — for rapidly evolving or nested schemas",
        wh: "When your schema changes frequently (startup moving fast). Deeply nested data that would require many joins in SQL. Different records with wildly different structures. Rarely the right answer in interviews — scope is usually clear enough for SQL.",
        hw: "Data stored as JSON-like documents with flexible schemas. Each document is self-contained — embed related data rather than joining across tables. Trades normalization for read speed. MongoDB uses collections instead of tables; documents instead of rows. No strict schema means adding fields is instant (no migrations), but querying across documents is harder without indexes.",
        kf: [
            "Flexible schema (no migrations)",
            "Embedded documents (avoid joins)",
            "Collection + document model",
            "Rich query language",
            "Aggregation pipelines",
            "Horizontal sharding built-in",
        ],
        uc: [
            {
                l: "CMS: articles with varying structures — some have videos, some have galleries",
            },
            {
                l: "User profiles with optional fields (some users have work history, some don't)",
            },
            {
                l: "Product catalog: each product category has different attributes",
            },
            {
                l: "Avoid: most interview problems have known, stable schemas — use SQL instead",
            },
        ],
        pros: [
            "Schema flexibility: add new fields instantly, no migrations",
            "Embedding related data avoids joins for denormalized reads",
            "Horizontal scaling and sharding are built into MongoDB",
            "Good for hierarchical/tree-structured data that maps to documents",
        ],
        cons: [
            "Updating embedded data requires finding and rewriting the entire document",
            "No foreign keys — referential integrity must be enforced by application code",
            "Transactions across multiple documents are limited (added in MongoDB 4.0)",
            "Querying across documents without indexes is a full collection scan",
        ],
        ar: "Embedded document (blog post with comments):\n  {\n    '_id': ObjectId('...'),\n    'title': 'Hello World',\n    'author': {name: 'John', avatar: '...'},  // embedded, no join\n    'tags': ['tech', 'design'],\n    'comments': [\n      {user_id: '456', text: 'Great post!', created_at: '...'}\n    ]\n  }\n\nProblem: if author changes their name,\nyou must update it in every post they've written.\n\nSQL normalized approach is better unless schema is truly unstable.",
        ex: ["MongoDB", "Firestore (Google)", "CouchDB", "Amazon DocumentDB"],
        tip: "<b>Interview move:</b> Only choose document DB if the interviewer explicitly mentions rapidly changing or highly variable schemas. Otherwise SQL is the safer, stronger answer.",
    },

    {
        id: "kv",
        name: "Key-Value Store",
        icon: "🗝️",
        ib: "#e2f5ef",
        cc: "#0d7a5f",
        cat: "DB Models",
        tl: "Ultra-fast lookups by key — for caching, sessions, and hot data",
        wh: "Caching, session storage, feature flags, rate limiting counters, leaderboards. When you only need to look up data by a single identifier. Almost always used alongside SQL, not instead of it.",
        hw: "Maps keys to values with O(1) lookup. No schema, no joins, no complex queries. Redis adds rich data structures: strings, hashes, lists, sets, sorted sets. DynamoDB adds secondary indexes and conditional writes. Key design is everything: user:123 for user data, rate:user:123:2024-01-15 for rate limit counters. Flat structure means heavy denormalization and duplication.",
        kf: [
            "O(1) key lookup",
            "TTL-based expiry",
            "Redis data structures (sorted sets, hashes)",
            "DynamoDB (with GSIs for queries)",
            "Cache-aside pattern",
            "Session storage",
        ],
        uc: [
            {
                l: "Redis: cache user sessions (HSET user:123), avoid DB hit per request",
            },
            {
                l: "Redis sorted set: leaderboard ZADD scores userId — instant rank queries",
            },
            {
                l: "DynamoDB: PK=userId SK=timestamp for fast user timeline (NoSQL with indexes)",
            },
            {
                l: "Rate limiting: INCR counter:user:123:hour → check against limit",
            },
        ],
        pros: [
            "Sub-millisecond reads — fastest data access pattern",
            "Redis sorted sets enable complex operations (rankings, time windows)",
            "TTL auto-expiry is effortless cache invalidation",
            "Simple mental model — great for single-entity lookups",
        ],
        cons: [
            "Can't query across keys (no SQL-like filters)",
            "Must denormalize heavily and duplicate data for different access patterns",
            "No joins — data consistency across keys is application responsibility",
            "DynamoDB: global queries require full scans unless indexed via GSI",
        ],
        ar: "Redis use cases:\n  Sessions:     HSET user:123 {name:'John', role:'admin'}\n                HGETALL user:123\n  Sorted set:   ZADD leaderboard 1500 'user:99'\n                ZREVRANK leaderboard 'user:99'  → position 3\n  Rate limit:   INCR rate:user:123:2024-01-15-14\n                EXPIRE rate:user:123:2024-01-15-14 3600\n  Distributed lock: SET lock:seat-42 holder NX EX 600\n\nDynamoDB (access-pattern-first):\n  PK = userId, SK = postId\n  → fast: 'all posts by user' (single partition query)\n  → slow: 'all posts with tag X' (requires GSI or full scan)\n  GSI: PK = hashtag → fast hashtag query",
        ex: [
            "Redis (recommended for caching)",
            "Amazon DynamoDB",
            "Memcached",
            "Apache Cassandra (wide-column variant)",
        ],
        tip: "<b>Interview move:</b> Use Redis alongside SQL, not instead of it. SQL is source of truth; Redis is the fast access layer. When you say 'key-value store,' mention the specific Redis data structure you'd use.",
    },

    {
        id: "widecol",
        name: "Wide-Column DB",
        icon: "📊",
        ib: "#f0ebff",
        cc: "#6b38d4",
        cat: "DB Models",
        tl: "Massive write throughput for time-series and append-heavy workloads",
        wh: "Enormous write volumes (IoT telemetry, event logs, ad impressions, time-series metrics). When you need to append billions of rows and run time-range aggregations. Cassandra's append-only model makes writes extremely fast.",
        hw: "Rows organized by partition key (which node) and clustering key (order within partition). All writes are appends — no in-place updates. Reading a user's recent posts = scan one contiguous partition. Writing a new post = cheap append. Design entirely around query patterns: the primary key IS the access pattern. Time becomes a first-class dimension in the model.",
        kf: [
            "Partition key (shard routing)",
            "Clustering key (sort within partition)",
            "Append-only writes (no in-place update)",
            "Token ring (consistent hashing)",
            "Tunable consistency (quorum)",
            "Time-series friendly",
        ],
        uc: [
            {
                l: "IoT sensors: PK=device_id, CK=timestamp → 'all readings from device X in range'",
            },
            {
                l: "Event logging: PK=service_id, CK=timestamp → append log events, query by time",
            },
            {
                l: "Ad impressions: append-only clicks, aggregate by time window",
            },
            {
                l: "Social timeline: PK=user_id, CK=post_timestamp → user's posts in reverse chrono",
            },
        ],
        pros: [
            "Extremely high write throughput — append-only, no locking",
            "Naturally models time-series data — partition by entity, sort by time",
            "Horizontal scaling via token ring built into Cassandra",
            "Tunable consistency: sacrifice consistency for availability per-query",
        ],
        cons: [
            "Write-heavy optimization hurts flexibility: must know queries upfront",
            "No joins, no aggregations — must pre-compute or use Spark for analytics",
            "Append-only: 'deletes' are tombstones, compaction reclaims space",
            "Complex operations management (compaction, repairs, token rebalancing)",
        ],
        ar: "Cassandra schema (IoT time-series):\n  CREATE TABLE sensor_readings (\n    device_id  UUID,        -- partition key (which node)\n    timestamp  TIMESTAMP,   -- clustering key (sort order)\n    temperature FLOAT,\n    humidity    FLOAT,\n    PRIMARY KEY (device_id, timestamp)\n  ) WITH CLUSTERING ORDER BY (timestamp DESC);\n\n  -- Fast query: 'all readings for device X in last hour'\n  SELECT * FROM sensor_readings\n  WHERE device_id = 'abc-123'\n    AND timestamp > now() - 1h;\n\n  -- All data for one device lives on same node (partition)\n  -- Reads are sequential scan of contiguous rows",
        ex: [
            "Apache Cassandra",
            "Apache HBase",
            "Amazon Keyspaces",
            "ScyllaDB (Cassandra-compatible)",
        ],
        tip: "<b>Interview move:</b> Cassandra/wide-column for write-heavy time-series (IoT, logs, metrics). Mention 'append-only model, partition by entity, cluster by time.' Only use if write volume genuinely demands it.",
    },

    {
        id: "schema-fundamentals",
        name: "Schema Design",
        icon: "📐",
        ib: "#e0f7fa",
        cc: "#0e7490",
        cat: "Schema Design",
        tl: "Entities → keys → relationships → indexes → normalize/denormalize",
        wh: "Every interview after you pick your DB type. Sketch a basic schema alongside the DB component in your high-level design. Show entities, primary keys, foreign keys, and 1-2 indexes for your main query patterns.",
        hw: "Follow this order: (1) Identify core entities from requirements. (2) Assign primary keys (system-generated IDs, not business data). (3) Add foreign keys for relationships. (4) Identify main query patterns from your API endpoints. (5) Propose indexes for those patterns. (6) Consider if any hot read path needs denormalization. (7) Assess whether sharding is needed.",
        kf: [
            "Core entities → tables",
            "Primary key (system-generated ID)",
            "Foreign keys (referential integrity)",
            "1:N and N:M relationships",
            "Index per query pattern",
            "Normalize first, denormalize selectively",
        ],
        uc: [
            {
                l: "Social media: users, posts, comments, likes — identify entities first",
            },
            { l: "E-commerce: users, products, orders, order_items, payments" },
            { l: "Ride-sharing: users, drivers, rides, locations, payments" },
            { l: "Ticketmaster: events, venues, tickets, bookings, users" },
        ],
        pros: [
            "Starting normalized keeps schema clean and correct — denormalize as needed",
            "System-generated PKs are stable (emails change, IDs don't)",
            "Foreign keys catch bugs at DB level, not production",
            "Explicit index proposals show you understand query performance",
        ],
        cons: [
            "Too much time on schema is a common interview mistake — keep it brief",
            "Perfect normalization conflicts with read performance at scale",
            "Every index slows writes — only add indexes for frequent queries",
            "Sharding key choice is hard to change later — think carefully",
        ],
        ar: "Interview schema checklist:\n  1. Entities (from functional requirements / API design)\n     users, events, venues, tickets, bookings\n\n  2. Primary keys (system-generated)\n     users: id UUID PK\n     events: id UUID PK\n     bookings: id UUID PK\n\n  3. Foreign keys (relationships)\n     events.venue_id → venues.id\n     bookings.user_id → users.id\n     bookings.event_id → events.id\n     tickets.booking_id → bookings.id\n\n  4. Indexes (from API query patterns)\n     INDEX events.date        → GET /events?date=2024-01-01\n     INDEX bookings.user_id   → GET /users/{id}/bookings\n     INDEX tickets.event_id   → GET /events/{id}/tickets\n\n  5. Denormalize if needed\n     Cache like_count in posts (avoid COUNT JOIN every read)\n\n  6. Shard if volume demands\n     Shard bookings by user_id if write volume demands",
        ex: ["PostgreSQL", "MySQL", "Any RDBMS"],
        tip: "<b>Interview move:</b> Sketch this in under 3 minutes. Say 'I'll index user_id on bookings to support the GET /users/{id}/bookings endpoint.' Connecting indexes directly to API endpoints demonstrates query-aware design.",
        steps: true,
    },

    {
        id: "normalization",
        name: "Normalization",
        icon: "⚖️",
        ib: "#fdf0ec",
        cc: "#d44a1e",
        cat: "Schema Design",
        tl: "Start normalized, denormalize only specific hot read paths",
        wh: "All schemas. Normalization prevents data anomalies and keeps the source of truth clean. Denormalization is a targeted optimization for specific hot read paths, backed by either a cache or a computed column — never the default starting point.",
        hw: "Normalization: each fact stored once, no duplication. Update in one place, reflected everywhere. Prevents update anomalies (changing a username in 1 row vs 1M rows). Denormalization: copy data to avoid joins. Duplicate a user's name into every post for fast feed reads without a JOIN. The tradeoff: write amplification (update username = update all posts) and potential inconsistency.",
        kf: [
            "Normalization (one source of truth)",
            "Denormalization (read-optimized copies)",
            "Write amplification (cost of denorm)",
            "Materialized views (pre-computed joins)",
            "Cache as denorm layer (Redis)",
            "Update anomalies (risk of denorm)",
        ],
        uc: [
            {
                l: "Keep users table normalized — one place to update email, username, etc.",
            },
            {
                l: "Denormalize like_count into posts — avoid COUNT(*) JOIN on every feed load",
            },
            {
                l: "Cache denormalized timeline in Redis — source of truth stays clean in DB",
            },
            {
                l: "Materialized view for dashboard — pre-compute aggregations, refresh periodically",
            },
        ],
        pros: [
            "Normalized: update one place, consistent everywhere — no anomalies",
            "Normalized: smaller storage, cleaner schema, easier migrations",
            "Denormalization: eliminates joins on hot read paths — significant perf gain",
            "Materialized views: best of both worlds — clean source + fast reads",
        ],
        cons: [
            "Denormalization: write amplification — update one fact means updating N copies",
            "Denormalization: inconsistency risk if update logic has bugs",
            "Denormalization: harder to maintain as schema evolves",
            "Premature denormalization adds complexity before you have evidence you need it",
        ],
        ar: "Normalized (start here):\n  users:  id, username, email\n  posts:  id, user_id (FK), content, created_at\n  → Load post author: JOIN users ON posts.user_id = users.id\n\nDenormalized (only if the JOIN is too slow):\n  posts: id, user_id, author_username, author_avatar, content\n  → Load post: no JOIN needed\n  → Problem: user changes username → must UPDATE all their posts\n\nCache as denorm layer (best of both):\n  DB (normalized, source of truth):\n    users: {id, username, email}\n    posts: {id, user_id, content}\n  Redis (denormalized, fast reads):\n    feed:user:123 → sorted set of pre-joined post objects\n  → DB stays clean; Redis gets invalidated on user update\n\nMaterialized view:\n  CREATE MATERIALIZED VIEW post_with_author AS\n  SELECT p.*, u.username, u.avatar FROM posts p JOIN users u ON p.user_id = u.id;\n  REFRESH MATERIALIZED VIEW post_with_author;  -- periodic",
        ex: [
            "PostgreSQL (materialized views)",
            "Redis (cache as denorm layer)",
            "dbt (materialized transformations)",
            "Debezium (CDC for sync)",
        ],
        tip: "<b>Interview move:</b> Always start normalized. Propose denormalization only for a named hot path: 'I'll cache like_count in the posts table to avoid a COUNT JOIN on every feed load.' Name the specific field and the reason.",
    },

    {
        id: "sharding-dm",
        name: "Sharding Strategy",
        icon: "🔀",
        ib: "#fce8f5",
        cc: "#b5338a",
        cat: "Schema Design",
        tl: "Choose a shard key that matches your primary access pattern",
        wh: "When capacity math justifies it (many TB of data or tens of thousands of TPS writes). After you've exhausted read replicas, indexing, and caching. Your shard key choice is often permanent — think carefully.",
        hw: "The shard key determines which database node stores each row. Hash-based: hash(shard_key) % N gives even distribution. Range-based: date ranges per shard — risky because all new writes hit the latest shard (hot shard anti-pattern). The golden rule: design your shard key so your most common queries hit exactly one shard, avoiding scatter-gather across all shards.",
        kf: [
            "Shard key = primary access pattern",
            "Hash sharding (even distribution)",
            "Range sharding (risky — hot shard)",
            "Hot shard anti-patterns",
            "Cross-shard queries (scatter-gather)",
            "Time-range sharding (analytics only)",
        ],
        uc: [
            {
                l: "Social: shard by user_id — all user data on one shard, fast user queries",
            },
            {
                l: "Multi-tenant SaaS: shard by org_id — tenant isolation, no cross-shard joins",
            },
            {
                l: "Messaging: shard by conversation_id — full conversation on one shard",
            },
            {
                l: "Avoid: shard by created_at — all writes hit 'today' shard (hot shard)",
            },
        ],
        pros: [
            "Hash sharding distributes writes evenly — no hot spots when key is well-chosen",
            "Data locality: user-scoped queries hit one shard, fast",
            "Independent failure isolation per shard",
            "Can scale storage and writes horizontally without limit",
        ],
        cons: [
            "Cross-shard queries (global aggregations) require expensive scatter-gather",
            "No cross-shard transactions — must use sagas or accept eventual consistency",
            "Bad key choice = hot shard with one node doing all the work",
            "Resharding = huge data migration; extremely painful operationally",
        ],
        ar: "Shard key evaluation (social media):\n\n  BAD: shard by created_at (time range)\n    → All new posts go to 'current' shard\n    → Write hot spot, uneven load\n\n  BAD: shard by country\n    → US shard gets 10x traffic of others\n    → Geographic hot spot\n\n  GOOD: shard by user_id (hash)\n    → hash(user_id) % N_shards\n    → Even distribution, user data co-located\n    → 'All posts by user X' → 1 shard (fast)\n    → 'Global trending posts' → all shards + merge (slow, but rare)\n\n  GOOD: shard by conversation_id (messaging)\n    → All messages in a conversation on one shard\n    → Fast 'load conversation' query\n    → Cross-conversation queries are rare anyway\n\nCapacity math before sharding:\n  10K TPS, 500GB → Postgres handles this fine, don't shard yet\n  500K TPS, 50TB → shard by user_id across 10 nodes",
        ex: [
            "PostgreSQL (manual)",
            "DynamoDB (auto-sharding)",
            "Cassandra (token ring)",
            "Vitess (MySQL sharding)",
            "CockroachDB (auto)",
        ],
        tip: "<b>Interview move:</b> Only propose sharding when capacity math justifies it. State your shard key and the tradeoff in one sentence: 'shard by user_id — fast for user queries, slow for global aggregations.' That's enough.",
    },
];

var CATS = ["All", "DB Models", "Schema Design"];
var activeCat = "All",
    activeId = "sql";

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

    var stepsHtml = "";
    if (t.steps) {
        var stepList = [
            "Identify core entities from functional requirements and APIs",
            "Assign system-generated primary keys (UUIDs or auto-increment IDs)",
            "Add foreign keys for entity relationships (1:N and N:M)",
            "Identify main query patterns from each API endpoint",
            "Propose indexes for those query patterns",
            "Assess if any hot read path needs denormalization",
            "Evaluate whether sharding is necessary based on capacity math",
        ];
        stepsHtml =
            '<div class="sec"><div class="sl">Interview checklist — in this order</div>' +
            stepList
                .map(function (s, i) {
                    return (
                        '<div class="step"><span class="stepn">' +
                        (i + 1) +
                        "</span><span>" +
                        s +
                        "</span></div>"
                    );
                })
                .join("") +
            "</div>";
    }

    var warnHtml = t.warn ? '<div class="warn">' + t.warn + "</div>" : "";

    document.getElementById("card").innerHTML =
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
        '<div class="sec"><div class="sl">Examples / mechanics</div><div class="arch">' +
        t.ar +
        "</div></div>" +
        stepsHtml +
        '<div class="sec"><div class="sl">Technologies</div><div class="chips">' +
        t.ex
            .map(function (e) {
                return '<span class="chip">' + e + "</span>";
            })
            .join("") +
        "</div></div>" +
        '<div class="sec"><div class="sl">Interview tip</div><div class="tip">' +
        t.tip +
        warnHtml +
        "</div></div>" +
        "</div>";
}

renderNav();
renderAll();
window.pick = pick;
window.setCat = setCat;