var DATA = [
    {
        id: "rest", name: "REST APIs", icon: "🔌", ib: "#e8eeff", cc: "#1a56f0",
        tl: "Default choice — resource-oriented, HTTP verbs, universal support",
        wh: "Default for 90% of system design interviews. CRUD operations on resources (users, orders, events). Public-facing APIs consumed by web and mobile clients. When your interviewer hasn't signaled a specific API style.",
        hw: "REST maps entities to URL paths (resources) and uses HTTP verbs to manipulate them. Resources are nouns (users, events, bookings), never verbs. Nest resources for required parent-child relationships (/events/{id}/tickets). Use query parameters for optional filters (/events?city=NYC&date=2024-01-01). Request body carries complex data for creates and updates.",
        kf: ["Resource-oriented URLs (nouns)", "HTTP verbs (GET/POST/PUT/PATCH/DELETE)", "Path params (required identity)", "Query params (optional filters)", "Request body (complex payload)", "JSON responses"],
        uc: [{ l: "GET /events — list all events (with optional ?city= filter)" }, { l: "GET /events/{id} — fetch specific event by ID" }, { l: "POST /events/{id}/bookings — create booking (nested: event required)" }, { l: "PATCH /users/{id} — update partial user fields" }, { l: "DELETE /bookings/{id} — cancel a booking" }],
        pros: ["Universally understood — no explanation needed in interviews", "Maps naturally to CRUD operations and database entities", "Excellent tooling, caching at HTTP layer, browser support", "Stateless — scales horizontally trivially", "Easy to version with URL prefix (/v1/, /v2/)"],
        cons: ["Over-fetching: endpoint returns more data than client needs", "Under-fetching: N+1 problem — fetch list, then details for each", "Fixed endpoints make it hard for different clients to get different data shapes", "No real-time support — needs WebSockets/SSE for push"],
        ar: "Ticketmaster REST API design:\n\nGET  /events                     # list events, ?city=NYC&date=2024-01-01\nGET  /events/{id}                # get event details\nGET  /venues/{id}                # get venue\nGET  /events/{id}/tickets        # available tickets for event\nPOST /events/{id}/bookings       # create booking\n     Body: {tickets:[{section:'VIP',qty:2}], payment_method:'card'}\nGET  /bookings/{id}              # get booking status\nDELETE /bookings/{id}            # cancel booking\n\nPath param:  /events/123   (required — identifies specific event)\nQuery param: /events?city=NYC  (optional filter)\nBody:        POST data, complex objects, sensitive fields",
        ex: ["REST / HTTP", "OpenAPI / Swagger", "Postman", "JSON:API spec"],
        tip: "<b>Interview move:</b> Sketch 4-5 key endpoints in ~2 minutes using this pattern, then move on. Interviewers care more about the architecture than perfect URL design.",
        methods: true
    },

    {
        id: "methods", name: "HTTP Methods", icon: "🔧", ib: "#e2f5ef", cc: "#0d7a5f",
        tl: "GET/POST/PUT/PATCH/DELETE — semantics and idempotency",
        wh: "You need to assign the right verb to each endpoint. The choice communicates intent and affects client retry behavior (idempotency). Interviewers notice if you use POST for everything.",
        hw: "Idempotency is the key concept: if a client retries the same request multiple times, does it produce the same result? GET/PUT/DELETE are idempotent (safe to retry). POST and PATCH are not guaranteed idempotent — retrying a POST could create duplicate bookings. This drives retry logic: clients can safely retry GET/PUT/DELETE on network failure, but must use idempotency keys for POST.",
        kf: ["GET (safe + idempotent, read-only)", "POST (not idempotent, creates resource)", "PUT (idempotent, full replace)", "PATCH (partial update, usually idempotent)", "DELETE (idempotent, remove resource)", "Idempotency keys for POST retry safety"],
        uc: [{ l: "GET /events/{id} — safe to retry, result always same (read-only)" }, { l: "POST /bookings — NOT safe to retry without idempotency key (creates duplicates)" }, { l: "PUT /users/{id} — replace full user object (idempotent: same result)" }, { l: "PATCH /users/{id} — update just email field (idempotent if 'set to X')" }],
        pros: ["Verbs communicate intent clearly — GET never mutates, DELETE removes", "Idempotency enables safe client retries on network failure", "HTTP caching works transparently for GET requests", "Standard — every HTTP client/library handles these correctly"],
        cons: ["POST is neither safe nor idempotent — must design idempotency keys for payments/bookings", "PATCH idempotency depends on implementation ('set X' vs 'increment X')", "Complex business actions (publish, cancel, refund) don't map cleanly to CRUD verbs"],
        ar: "Idempotency table:\n  GET     safe=YES  idempotent=YES  (read-only, no side effects)\n  POST    safe=NO   idempotent=NO   (creates new resource each call)\n  PUT     safe=NO   idempotent=YES  (same result regardless of how many times)\n  PATCH   safe=NO   idempotent=USUALLY  (depends on implementation)\n  DELETE  safe=NO   idempotent=YES  (deleting twice = same end state)\n\nIdempotency key for POST (payment example):\n  POST /payments\n  Idempotency-Key: uuid-abc-123\n  → First call: processes payment, returns 201\n  → Retry call: returns same 201 (no duplicate charge)\n  Server deduplicates by key stored in DB",
        ex: ["HTTP/1.1 spec", "Stripe idempotency keys", "REST API standards"],
        tip: "<b>Interview move:</b> Mention idempotency when designing payment or booking endpoints — it shows you think about network failures and retries, not just happy path.",
        methods: false, httpMethods: true
    },

    {
        id: "pagination", name: "Pagination", icon: "📄", ib: "#fff3e2", cc: "#b85e00",
        tl: "Cursor-based for live feeds, offset for static data",
        wh: "Any endpoint returning a list of more than ~20 items. News feeds, search results, order history. Without pagination you return millions of rows and crash both DB and client.",
        hw: "Two approaches: Offset pagination (?offset=20&limit=10) — simple, SQL OFFSET/LIMIT, easy to implement, but breaks when new items are inserted mid-page (duplicates or skips). Cursor pagination (?cursor=eyJpZCI6MTAwfQ&limit=10) — cursor encodes the last seen record (usually ID or timestamp), stable regardless of inserts, but can't jump to arbitrary pages.",
        kf: ["Offset pagination (simple, breaks on inserts)", "Cursor pagination (stable, real-time safe)", "Cursor = encoded last record ID/timestamp", "has_more flag to signal next page", "limit parameter (max results per page)", "Consistent sort order required for cursors"],
        uc: [{ l: "Twitter feed: cursor-based (new tweets constantly inserted — offset would skip/duplicate)" }, { l: "Order history: offset-based fine (historical, rarely updated, user can jump to page 5)" }, { l: "Search results: offset-based fine (static result set for a given query)" }, { l: "Notification inbox: cursor-based (real-time, new notifs arrive constantly)" }],
        pros: ["Cursor pagination: stable under inserts/deletes, no duplicate/skipped items", "Cursor pagination: efficient for DB — no expensive OFFSET scans on large tables", "Offset pagination: simple to implement, supports 'jump to page N'", "has_more flag tells client whether to show 'load more' button"],
        cons: ["Cursor pagination: can't jump to arbitrary page (e.g., 'page 47 of 100')", "Cursor pagination: more complex to implement (encode/decode cursor)", "Offset pagination: slow on large tables (DB must scan and discard OFFSET rows)", "Offset pagination: items shift when new data is inserted (duplicates or gaps)"],
        ar: "Offset pagination:\n  GET /posts?offset=40&limit=20\n  SELECT * FROM posts ORDER BY created_at DESC\n  LIMIT 20 OFFSET 40\n  Problem: new post inserted → offset shifts → you see a duplicate\n\nCursor pagination:\n  First request:\n    GET /posts?limit=20\n    → {posts:[...], next_cursor:'eyJpZCI6MTIwfQ', has_more:true}\n\n  Next page:\n    GET /posts?cursor=eyJpZCI6MTIwfQ&limit=20\n    Decoded cursor: {id: 120}\n    SELECT * FROM posts WHERE id < 120\n    ORDER BY id DESC LIMIT 20\n  → Stable: new posts inserted don't affect this page",
        ex: ["REST cursor pagination", "GraphQL Relay connections spec", "Keyset pagination"],
        tip: "<b>Interview move:</b> Use cursor pagination for real-time feeds (any data that changes while the user paginates). Offset is fine for historical/static data. Most interviewers care that you included pagination, not which type."
    },

    {
        id: "versioning", name: "API Versioning", icon: "🏷️", ib: "#f0ebff", cc: "#6b38d4",
        tl: "Evolve APIs without breaking existing clients",
        wh: "When you ship a public API that clients you can't control will consume. When you need to make breaking changes (rename fields, change response shape, remove endpoints) without forcing all clients to update simultaneously.",
        hw: "Main approaches: (1) URL versioning (/v1/events, /v2/events) — explicit, easy to test, simple routing. (2) Header versioning (Accept-Version: v2) — cleaner URLs, follows HTTP standards better, harder to test in browser. (3) Query param (?version=2) — flexible but pollutes every URL. URL versioning is the default for interviews — it's explicit and universally understood.",
        kf: ["URL versioning (/v1/, /v2/)", "Header versioning (Accept-Version)", "Query param (?version=2)", "Sunset old versions (deprecation)", "Backward-compatible changes (additive)", "Breaking vs non-breaking changes"],
        uc: [{ l: "Public API with mobile clients: URL versioning (/v1/) — clients hardcode version" }, { l: "Internal services: header versioning — cleaner, services control headers easily" }, { l: "Adding a field: non-breaking — don't need a new version (additive change)" }, { l: "Renaming a field: breaking — needs /v2/ so /v1/ clients keep working" }],
        pros: ["URL versioning: explicit, easy to test with browser/curl, simple to route", "Additive changes (new optional fields) are backward-compatible — no new version needed", "Old versions can run in parallel until clients migrate", "Clear deprecation path: announce sunset date, monitor usage, shut down"],
        cons: ["Maintaining multiple versions simultaneously is expensive (bug fixes in N places)", "Clients often stay on old versions forever — version proliferation", "URL versioning 'pollutes' URLs — semantically the resource is the same", "Header versioning is harder to test and less visible"],
        ar: "URL versioning (most common in interviews):\n  /v1/users/{id}  → old response shape\n  /v2/users/{id}  → new response shape\n  Route in API gateway: /v1/* → v1 handlers, /v2/* → v2 handlers\n\nBreaking vs non-breaking changes:\n  Non-breaking (no new version needed):\n    + Add new optional field to response\n    + Add new optional query parameter\n    + Add new endpoint\n\n  Breaking (requires new version):\n    - Rename or remove existing field\n    - Change field type (string → int)\n    - Remove endpoint\n    - Change authentication mechanism",
        ex: ["URL versioning (default)", "AWS API Gateway versioning", "Stripe API versioning", "Semver for internal APIs"],
        tip: "<b>Interview move:</b> URL versioning is safe to mention but most interviewers don't care about it in a system design context. Only discuss if asked or if the problem involves a public API with many clients."
    },

    {
        id: "auth", name: "Auth & Security", icon: "🔐", ib: "#fdf0ec", cc: "#d44a1e",
        tl: "JWT for users, API keys for services, RBAC for permissions",
        wh: "Any system with user accounts or sensitive data. When the interviewer asks 'how do you authenticate requests?' When endpoints have different permission requirements (public vs private vs admin).",
        hw: "Authentication (who are you?) vs Authorization (can you do this?). JWT tokens for user sessions — signed tokens encode user ID and roles, verified without a DB lookup. API keys for service-to-service — long random strings stored in DB, good for 3rd party developers. RBAC (Role-Based Access Control) — assign roles to users, assign permissions to roles. Rate limiting prevents abuse — 429 Too Many Requests when exceeded.",
        kf: ["JWT (JSON Web Token, user sessions)", "API keys (service-to-service)", "RBAC (role-based permissions)", "Rate limiting (per-user, per-IP)", "OAuth 2.0 (3rd-party auth)", "Authorization: Bearer header"],
        uc: [{ l: "Mobile app user login → JWT token returned, sent as Bearer header on all requests" }, { l: "3rd party developer accessing your API → API key in Authorization header" }, { l: "Ticketmaster: customer can view/cancel own bookings, venue_manager can create events" }, { l: "Rate limiting: 1000 req/hour per user, 100 req/hour per IP (unauthenticated)" }],
        pros: ["JWT: stateless — no DB lookup to verify token, scales horizontally", "JWT: carries user context (ID, roles) — services can authorize without calling auth service", "API keys: simple, easy to revoke, good for programmatic access", "RBAC: clear permission model, easy to audit who can do what"],
        cons: ["JWT: can't revoke before expiry — use short expiry + refresh tokens", "API keys: static credential — if leaked, attacker has indefinite access until rotated", "RBAC can become complex with many fine-grained permissions", "Rate limiting state needs coordination across servers (Redis counter)"],
        ar: "JWT flow:\n  1. POST /auth/login {email, password}\n  2. Server verifies → returns JWT:\n     header.{user_id:123, role:'customer', exp:1640995200}.signature\n  3. Client stores JWT, sends: Authorization: Bearer <token>\n  4. Any service verifies signature locally — no DB lookup\n\nRBAC check:\n  GET /bookings/456\n  1. Extract user_id=123, role='customer' from JWT\n  2. Check: booking.user_id == 123 OR role == 'admin'\n  3. customer can only see own bookings\n\nRate limiting (Redis counter):\n  INCR rate:user:123:2024-01-01-15  (per hour bucket)\n  EXPIRE rate:user:123:2024-01-01-15 3600\n  If count > 1000 → return 429 Too Many Requests",
        ex: ["JWT (JSON Web Tokens)", "OAuth 2.0 / OpenID Connect", "API key management", "Redis (rate limit counters)", "AWS Cognito / Auth0"],
        tip: "<b>Interview move:</b> Say 'JWT tokens for user auth' and move on unless the interviewer digs in. Mention which endpoints require authentication and which roles can access them. Rate limiting shows production awareness."
    },

    {
        id: "graphql", name: "GraphQL", icon: "◈", ib: "#e0f7fa", cc: "#0e7490",
        tl: "Client-specified queries — for diverse clients with different data needs",
        wh: "Mobile and web clients need different data shapes from the same API. Frontend teams iterate faster than backend. Strong over-fetching/under-fetching problem. When your interviewer mentions 'avoiding over-fetching' or 'flexible data fetching' as a requirement.",
        hw: "Single endpoint accepts queries describing exactly what data you want. Client specifies the shape; server returns exactly that — no more, no less. Schema defines types and relationships. The N+1 problem: loading 100 posts with authors triggers 101 DB queries without DataLoader batching. Authorization is field-level, not endpoint-level. Cache is harder than REST (query strings vary).",
        kf: ["Single endpoint (POST /graphql)", "Client-specified query shape", "Schema defines types + relationships", "N+1 problem (DataLoader solution)", "Field-level authorization", "Mutations for writes, Queries for reads"],
        uc: [{ l: "Facebook: mobile app requests minimal fields, web dashboard requests full data" }, { l: "Shopify storefront: merchants have different data needs than buyers" }, { l: "GitHub API: deep nested queries (repo → commits → authors → orgs)" }, { l: "When frontend team needs to add fields without backend deploy" }],
        pros: ["No over-fetching: clients request exactly the fields they need", "No under-fetching: get nested related data in one round trip", "Schema-first: strongly typed, self-documenting API", "Frontend teams independent — add new fields without backend API changes"],
        cons: ["N+1 problem: loading list with nested data triggers N extra queries", "Complex caching: every query string is unique, HTTP cache doesn't work well", "Harder to secure: field-level auth is more complex than endpoint-level", "Learning curve and tooling overhead vs simple REST"],
        ar: "REST problem (over/under-fetching):\n  Mobile needs: {user.name, user.avatar} — gets 20+ fields (over-fetch)\n  Dashboard needs: user + all posts + post stats — needs 3 round trips (under-fetch)\n\nGraphQL solution:\n  Mobile query:\n    query { user(id: '123') { name, avatarUrl } }\n    → Returns exactly {name, avatarUrl}, nothing else\n\n  Dashboard query:\n    query {\n      user(id: '123') {\n        name, email,\n        posts { title, createdAt, likeCount, commentCount }\n      }\n    }\n    → One round trip, exactly what's needed\n\nN+1 problem + DataLoader solution:\n  Loading 100 posts with authors:\n  Without DataLoader: 1 posts query + 100 author queries = 101 queries\n  With DataLoader:    1 posts query + 1 batched author query = 2 queries",
        ex: ["GraphQL (spec)", "Apollo Server / Client", "Relay (Facebook)", "Hasura (auto-generates from Postgres)", "DataLoader (N+1 solution)"],
        tip: "<b>Interview move:</b> Mention GraphQL when the problem clearly has diverse clients with different data needs, or when over-fetching is a stated concern. Don't default to it — REST is simpler for most cases."
    },

    {
        id: "rpc", name: "RPC / gRPC", icon: "⚙️", ib: "#fce8f5", cc: "#b5338a",
        tl: "Action-oriented binary protocol for high-performance internal services",
        wh: "Internal microservice-to-service communication where latency is critical. When services need compile-time type safety across different languages. NOT for public/client-facing APIs (browsers don't support gRPC natively).",
        hw: "RPC lets you call functions on remote services as if local. gRPC uses Protocol Buffers (binary serialization, ~10x smaller than JSON) over HTTP/2 (multiplexing, header compression). Define service contracts in .proto files → auto-generate client and server code in any language. Supports bidirectional streaming. Faster and more efficient than REST, but not browser-native.",
        kf: ["Action-oriented (call procedures, not resources)", "Protocol Buffers (binary, compact)", "HTTP/2 (multiplexing, low overhead)", "Auto-generated client + server code", "Strongly typed .proto schema", "Bidirectional streaming support"],
        uc: [{ l: "Booking service calls Payment service: createCharge(userId, amount, orderId)" }, { l: "Auth service validates tokens for every other service: checkPermission(userId, resource)" }, { l: "Real-time streaming: server streams progress updates to client" }, { l: "Polyglot microservices: Go booking + Java payment + Python ML all share .proto" }],
        pros: ["~10x smaller payloads than JSON REST (binary protobuf)", "HTTP/2 multiplexing: multiple requests over one connection, lower overhead", "Compile-time type safety: .proto generates typed clients in any language", "Bidirectional streaming: efficient for real-time data or long-running operations"],
        cons: ["Not browser-native: requires gRPC-Web proxy for browser clients", "Binary format: not human-readable — harder to debug without tooling", "More complex setup than REST: .proto files, code generation, build pipeline", "Schema changes require recompiling all services that use the .proto"],
        ar: ".proto service definition:\n  service BookingService {\n    rpc CreateBooking(CreateBookingRequest) returns (Booking);\n    rpc GetAvailableTickets(TicketsRequest) returns (TicketList);\n    rpc StreamBookingUpdates(BookingId) returns (stream Update);\n  }\n  message CreateBookingRequest {\n    string event_id = 1;\n    string user_id = 2;\n    repeated Ticket tickets = 3;\n  }\n\nTypical hybrid architecture:\n  External clients → REST/GraphQL API (public-facing, browser support)\n  Internal services → gRPC (BookingService ↔ PaymentService ↔ InventoryService)\n\nPerformance comparison:\n  REST/JSON:  ~500 bytes per request, HTTP/1.1 overhead\n  gRPC:       ~50 bytes per request, HTTP/2 multiplexed",
        ex: ["gRPC (Google)", "Protocol Buffers (protobuf)", "Apache Thrift", "Twirp (simpler RPC)", "Connect (gRPC-compatible)"],
        tip: "<b>Interview move:</b> Mention gRPC for internal service-to-service communication, especially if you have polyglot services or strict latency requirements. 'External REST for clients, gRPC internally' is a strong senior-level answer."
    }
];

var activeId = "rest";

function pick(id) { activeId = id; renderAll(); }

function renderAll() {
    var t = null;
    for (var i = 0; i < DATA.length; i++) { if (DATA[i].id === activeId) { t = DATA[i]; break; } }
    if (!t) return;

    var ph = "";
    for (var i = 0; i < DATA.length; i++) {
        var x = DATA[i]; var on = x.id === activeId;
        ph += '<button class="pill" onclick="pick(\'' + x.id + '\')" style="' + (on ? "background:" + x.ib + ";color:" + x.cc + ";border-color:transparent" : "") + '">' + (on ? "<strong>" + x.name + "</strong>" : x.name) + '</button>';
    }
    document.getElementById("pills").innerHTML = ph;

    var methodsHtml = "";
    if (t.httpMethods) {
        var ms = [
            { v: "GET", bg: "#e2f5ef", tc: "#0d7a5f", desc: "Read data, no side effects", tags: "safe · idempotent" },
            { v: "POST", bg: "#fdf0ec", tc: "#d44a1e", desc: "Create new resource", tags: "not idempotent" },
            { v: "PUT", bg: "#e8eeff", tc: "#1a56f0", desc: "Full replace of resource", tags: "idempotent" },
            { v: "PATCH", bg: "#fff3e2", tc: "#b85e00", desc: "Partial update of resource", tags: "usually idempotent" },
            { v: "DELETE", bg: "#fce8f5", tc: "#b5338a", desc: "Remove a resource", tags: "idempotent" },
            { v: "HEAD", bg: "#f0efe9", tc: "#888", desc: "Like GET but no body", tags: "safe · idempotent" }
        ];
        methodsHtml = '<div class="sec"><div class="sl">HTTP verb quick reference</div><div class="method-grid">' +
            ms.map(function (m) { return '<div class="method-box"><div class="method-verb" style="color:' + m.tc + '">' + m.v + '</div><div class="method-desc">' + m.desc + '</div><span class="method-tag" style="background:' + m.bg + ';color:' + m.tc + '">' + m.tags + '</span></div>'; }).join('') +
            '</div></div>';
    }

    var statusHtml = "";
    if (t.id === "rest") {
        var codes = [
            { c: "200", bg: "#e2f5ef", tc: "#0d7a5f", d: "OK — success" },
            { c: "201", bg: "#e2f5ef", tc: "#0d7a5f", d: "Created — new resource" },
            { c: "204", bg: "#e2f5ef", tc: "#0d7a5f", d: "No Content — success, no body" },
            { c: "400", bg: "#fff3e2", tc: "#b85e00", d: "Bad Request — invalid input" },
            { c: "401", bg: "#fff3e2", tc: "#b85e00", d: "Unauthorized — auth required" },
            { c: "403", bg: "#fff3e2", tc: "#b85e00", d: "Forbidden — no permission" },
            { c: "404", bg: "#fff3e2", tc: "#b85e00", d: "Not Found — resource missing" },
            { c: "409", bg: "#fff3e2", tc: "#b85e00", d: "Conflict — duplicate / race" },
            { c: "429", bg: "#fdf0ec", tc: "#d44a1e", d: "Too Many Requests — rate limited" },
            { c: "500", bg: "#fce8f5", tc: "#b5338a", d: "Internal Server Error" },
            { c: "502", bg: "#fce8f5", tc: "#b5338a", d: "Bad Gateway — upstream failed" },
            { c: "503", bg: "#fce8f5", tc: "#b5338a", d: "Service Unavailable — overloaded" }
        ];
        statusHtml = '<div class="sec"><div class="sl">Status code cheatsheet</div><div class="status-grid">' +
            codes.map(function (c) { return '<div class="status-row"><span class="status-code" style="color:' + c.tc + '">' + c.c + '</span><span style="font-size:12px;color:#555">' + c.d + '</span></div>'; }).join('') +
            '</div></div>';
    }

    document.getElementById("card").innerHTML = '<div class="card">' +
        '<div class="ch">' +
        '<div class="ico" style="background:' + t.ib + '">' + t.icon + '</div>' +
        '<div style="flex:1;min-width:0"><div class="ctitle">' + t.name + '</div><div class="csub">' + t.tl + '</div></div>' +
        '<span class="badge" style="background:' + t.ib + ';color:' + t.cc + '">API</span>' +
        '</div>' +
        '<div class="sec"><div class="sl">When to use</div><div class="st">' + t.wh + '</div></div>' +
        '<div class="sec"><div class="sl">How it works</div><div class="st">' + t.hw + '</div></div>' +
        '<div class="sec"><div class="sl">Key concepts</div><div class="tags">' + t.kf.map(function (f) { return '<span class="tag">' + f + '</span>'; }).join('') + '</div></div>' +
        '<div class="sec"><div class="sl">Use cases</div>' + t.uc.map(function (u, i) { return '<div class="uc"><span class="ucn">' + (i + 1) + '</span><span>' + u.l + '</span></div>'; }).join('') + '</div>' +
        methodsHtml +
        '<div class="two">' +
        '<div class="sec"><div class="sl">Pros</div>' + t.pros.map(function (p) { return '<div class="pi"><span class="dg"></span><span>' + p + '</span></div>'; }).join('') + '</div>' +
        '<div class="sec"><div class="sl">Cons / tradeoffs</div>' + t.cons.map(function (c) { return '<div class="pi"><span class="dr"></span><span>' + c + '</span></div>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="sec"><div class="sl">Examples / mechanics</div><div class="arch">' + t.ar + '</div></div>' +
        statusHtml +
        '<div class="sec"><div class="sl">Technologies</div><div class="chips">' + t.ex.map(function (e) { return '<span class="chip">' + e + '</span>'; }).join('') + '</div></div>' +
        '<div class="sec"><div class="sl">Interview tip</div><div class="tip">' + t.tip + '</div></div>' +
        '</div>';
}

renderAll();
window.pick = pick;