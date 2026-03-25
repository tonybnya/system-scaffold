const practices = [
    {
        num: "01",
        title: "Clear Resource Names",
        subtitle: "Nouns, not verbs. Simple & predictable URLs.",
        concept: "Resource Modeling",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Refactor a bad API with verb-based URLs (/getUser, /createPost, /deleteComment) into clean noun-based REST resources. Write at least 8 endpoints for a blog platform.",
        challenge:
            "Avoid ambiguous nested routes deeper than 2 levels. If you find yourself writing /users/{id}/posts/{pid}/comments/{cid}/likes, flatten it.",
        code: {
            flask: `<span class="cm"># Bad (before)</span>
<span class="dec">@app.route</span>(<span class="str">'/getUser/&lt;id&gt;'</span>, methods=[<span class="str">'GET'</span>])
<span class="dec">@app.route</span>(<span class="str">'/createPost'</span>, methods=[<span class="str">'POST'</span>])

<span class="cm"># Good (after) — Blueprint approach</span>
<span class="kw">from</span> flask <span class="kw">import</span> Blueprint
blog = Blueprint(<span class="str">'blog'</span>, __name__, url_prefix=<span class="str">'/api/v1'</span>)

<span class="dec">@blog.route</span>(<span class="str">'/users/&lt;int:user_id&gt;'</span>, methods=[<span class="str">'GET'</span>])
<span class="kw">def</span> <span class="fn">get_user</span>(user_id):
    <span class="kw">return</span> jsonify(user)

<span class="dec">@blog.route</span>(<span class="str">'/posts'</span>, methods=[<span class="str">'POST'</span>])
<span class="kw">def</span> <span class="fn">create_post</span>():
    <span class="kw">return</span> jsonify(post), <span class="num">201</span>`,
            django: `<span class="cm"># urls.py — clean resource routing</span>
<span class="kw">from</span> rest_framework.routers <span class="kw">import</span> DefaultRouter
<span class="kw">from</span> .views <span class="kw">import</span> UserViewSet, PostViewSet

router = DefaultRouter()
router.register(<span class="str">r'users'</span>, UserViewSet)
router.register(<span class="str">r'posts'</span>, PostViewSet)
<span class="cm"># Auto-generates: GET/POST /posts, GET/PUT/DELETE /posts/{id}</span>`,
            fastapi: `<span class="kw">from</span> fastapi <span class="kw">import</span> APIRouter

router = APIRouter(prefix=<span class="str">"/api/v1"</span>, tags=[<span class="str">"posts"</span>])

<span class="dec">@router.get</span>(<span class="str">"/posts/{post_id}"</span>)
<span class="kw">async def</span> <span class="fn">get_post</span>(post_id: int) -> PostResponse:
    <span class="kw">return</span> await post_service.get(post_id)

<span class="dec">@router.post</span>(<span class="str">"/posts"</span>, status_code=<span class="num">201</span>)
<span class="kw">async def</span> <span class="fn">create_post</span>(body: PostCreate) -> PostResponse:
    <span class="kw">return</span> await post_service.create(body)`,
        },
    },
    {
        num: "02",
        title: "Standard HTTP Methods",
        subtitle: "Follow semantics: GET, POST, PUT, PATCH, DELETE.",
        concept: "HTTP Semantics",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Build a Task Manager API. Implement all 5 HTTP methods correctly for the /tasks resource. Document which operations are idempotent and which are not.",
        challenge:
            "Use PATCH for partial updates (e.g., mark task complete) and PUT for full replacement. Show the difference in your request/response bodies.",
        code: {
            flask: `<span class="dec">@app.route</span>(<span class="str">'/tasks/&lt;int:task_id&gt;'</span>, methods=[<span class="str">'PATCH'</span>])
<span class="kw">def</span> <span class="fn">patch_task</span>(task_id):
    <span class="cm"># Partial update — only change provided fields</span>
    data = request.get_json()
    task = Task.query.get_or_404(task_id)
    <span class="kw">if</span> <span class="str">'completed'</span> <span class="kw">in</span> data:
        task.completed = data[<span class="str">'completed'</span>]
    <span class="kw">if</span> <span class="str">'title'</span> <span class="kw">in</span> data:
        task.title = data[<span class="str">'title'</span>]
    db.session.commit()
    <span class="kw">return</span> jsonify(task.to_dict())`,
            django: `<span class="kw">class</span> <span class="fn">TaskViewSet</span>(ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    <span class="cm"># DRF maps: GET→list/retrieve, POST→create,</span>
    <span class="cm"># PUT→update, PATCH→partial_update, DELETE→destroy</span>

    <span class="kw">def</span> <span class="fn">partial_update</span>(self, request, *args, **kwargs):
        kwargs[<span class="str">'partial'</span>] = <span class="ret">True</span>
        <span class="kw">return</span> self.update(request, *args, **kwargs)`,
            fastapi: `<span class="dec">@router.patch</span>(<span class="str">"/tasks/{task_id}"</span>)
<span class="kw">async def</span> <span class="fn">patch_task</span>(task_id: int, body: TaskPatch):
    <span class="cm"># Pydantic model with all Optional fields</span>
    update_data = body.dict(exclude_unset=<span class="ret">True</span>)
    <span class="kw">return</span> await task_service.update(task_id, update_data)

<span class="kw">class</span> <span class="fn">TaskPatch</span>(BaseModel):
    title: Optional[str] = <span class="ret">None</span>
    completed: Optional[bool] = <span class="ret">None</span>`,
        },
    },
    {
        num: "03",
        title: "Idempotency",
        subtitle: "Safe retries via idempotency keys or DB constraints.",
        concept: "Idempotency",
        frameworks: ["flask", "fastapi"],
        objective:
            "Build a payment endpoint that is safe to retry. Implement idempotency keys: if a client sends the same Idempotency-Key header twice, return the cached result — never charge twice.",
        challenge:
            "Store idempotency keys in Redis with a 24hr TTL. Return the exact same response body and status code for duplicate requests.",
        code: {
            flask: `<span class="dec">@app.route</span>(<span class="str">'/payments'</span>, methods=[<span class="str">'POST'</span>])
<span class="kw">def</span> <span class="fn">create_payment</span>():
    key = request.headers.get(<span class="str">'Idempotency-Key'</span>)
    <span class="kw">if not</span> key:
        <span class="kw">return</span> jsonify({<span class="str">'error'</span>: <span class="str">'Idempotency-Key required'</span>}), <span class="num">400</span>

    cached = redis_client.get(f<span class="str">'idem:{key}'</span>)
    <span class="kw">if</span> cached:
        <span class="kw">return</span> jsonify(json.loads(cached))  <span class="cm"># replay</span>

    result = process_payment(request.json)
    redis_client.setex(f<span class="str">'idem:{key}'</span>, <span class="num">86400</span>, json.dumps(result))
    <span class="kw">return</span> jsonify(result), <span class="num">201</span>`,
            fastapi: `<span class="dec">@router.post</span>(<span class="str">"/payments"</span>, status_code=<span class="num">201</span>)
<span class="kw">async def</span> <span class="fn">create_payment</span>(
    body: PaymentCreate,
    idempotency_key: str = Header(...)
):
    cached = <span class="kw">await</span> redis.get(f<span class="str">"idem:{idempotency_key}"</span>)
    <span class="kw">if</span> cached:
        <span class="kw">return</span> JSONResponse(json.loads(cached))

    result = <span class="kw">await</span> payment_service.charge(body)
    <span class="kw">await</span> redis.setex(f<span class="str">"idem:{idempotency_key}"</span>, <span class="num">86400</span>, result.json())
    <span class="kw">return</span> result`,
        },
    },
    {
        num: "04",
        title: "API Versioning",
        subtitle: "URL versioning + backward compatibility.",
        concept: "Versioning",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "You have a working /v1/users endpoint. Introduce /v2/users that adds a 'full_name' field and removes 'first_name'/'last_name'. Keep v1 working. Build routing that supports both simultaneously.",
        challenge:
            "Also implement header-based versioning (Accept: application/vnd.api.v2+json) as an alternative. Compare the two approaches.",
        code: {
            flask: `<span class="cm"># Blueprints per version</span>
<span class="kw">from</span> .v1 <span class="kw">import</span> users <span class="kw">as</span> users_v1
<span class="kw">from</span> .v2 <span class="kw">import</span> users <span class="kw">as</span> users_v2

app.register_blueprint(users_v1, url_prefix=<span class="str">'/v1'</span>)
app.register_blueprint(users_v2, url_prefix=<span class="str">'/v2'</span>)

<span class="cm"># v1/users.py</span>
<span class="dec">@bp.get</span>(<span class="str">'/users/&lt;int:uid&gt;'</span>)
<span class="kw">def</span> <span class="fn">get_user_v1</span>(uid): <span class="kw">return</span> {<span class="str">'first_name'</span>: ..., <span class="str">'last_name'</span>: ...}

<span class="cm"># v2/users.py</span>
<span class="dec">@bp.get</span>(<span class="str">'/users/&lt;int:uid&gt;'</span>)
<span class="kw">def</span> <span class="fn">get_user_v2</span>(uid): <span class="kw">return</span> {<span class="str">'full_name'</span>: ...}`,
            django: `<span class="cm"># urls.py</span>
urlpatterns = [
    path(<span class="str">'v1/'</span>, include(<span class="str">'api.v1.urls'</span>)),
    path(<span class="str">'v2/'</span>, include(<span class="str">'api.v2.urls'</span>)),
]

<span class="cm"># v2/serializers.py — backward-incompatible change</span>
<span class="kw">class</span> <span class="fn">UserSerializerV2</span>(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    <span class="kw">def</span> <span class="fn">get_full_name</span>(self, obj):
        <span class="kw">return</span> f<span class="str">"{obj.first_name} {obj.last_name}"</span>
    <span class="kw">class</span> <span class="fn">Meta</span>:
        fields = [<span class="str">'id'</span>, <span class="str">'full_name'</span>, <span class="str">'email'</span>]`,
            fastapi: `<span class="kw">from</span> fastapi <span class="kw">import</span> FastAPI

app = FastAPI()
v1 = APIRouter(prefix=<span class="str">"/v1"</span>)
v2 = APIRouter(prefix=<span class="str">"/v2"</span>)

<span class="dec">@v1.get</span>(<span class="str">"/users/{uid}"</span>, response_model=UserV1)
<span class="kw">async def</span> <span class="fn">get_user_v1</span>(uid: int): ...

<span class="dec">@v2.get</span>(<span class="str">"/users/{uid}"</span>, response_model=UserV2)
<span class="kw">async def</span> <span class="fn">get_user_v2</span>(uid: int): ...

app.include_router(v1)
app.include_router(v2)`,
        },
    },
    {
        num: "05",
        title: "Correct Status Codes",
        subtitle: "Return error with actionable, safe details.",
        concept: "HTTP Status Codes",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Build a custom error handler for a REST API. Return structured error responses for: 400 (validation), 401 (auth missing), 403 (forbidden), 404 (not found), 409 (conflict), 422 (unprocessable), 429 (rate limited), 500 (server error).",
        challenge:
            "Never leak stack traces or DB errors to the client. Include an error code, human-readable message, and optional details field for 422 validation errors.",
        code: {
            flask: `<span class="dec">@app.errorhandler</span>(<span class="num">404</span>)
<span class="kw">def</span> <span class="fn">not_found</span>(e):
    <span class="kw">return</span> jsonify({
        <span class="str">'error'</span>: <span class="str">'NOT_FOUND'</span>,
        <span class="str">'message'</span>: <span class="str">'Resource not found'</span>
    }), <span class="num">404</span>

<span class="dec">@app.errorhandler</span>(ValidationError)
<span class="kw">def</span> <span class="fn">validation_error</span>(e):
    <span class="kw">return</span> jsonify({
        <span class="str">'error'</span>: <span class="str">'VALIDATION_ERROR'</span>,
        <span class="str">'message'</span>: <span class="str">'Input validation failed'</span>,
        <span class="str">'details'</span>: e.messages
    }), <span class="num">422</span>`,
            django: `<span class="cm"># exceptions.py</span>
<span class="kw">class</span> <span class="fn">CustomExceptionHandler</span>(exception_handler):
    <span class="kw">def</span> <span class="fn">__call__</span>(self, exc, context):
        response = exception_handler(exc, context)
        <span class="kw">if</span> response <span class="kw">is not None</span>:
            response.data = {
                <span class="str">'error'</span>: self._code(exc),
                <span class="str">'message'</span>: str(exc.detail),
                <span class="str">'details'</span>: response.data
            }
        <span class="kw">return</span> response`,
            fastapi: `<span class="kw">from</span> fastapi <span class="kw">import</span> Request
<span class="kw">from</span> fastapi.responses <span class="kw">import</span> JSONResponse

<span class="dec">@app.exception_handler</span>(RequestValidationError)
<span class="kw">async def</span> <span class="fn">validation_handler</span>(req: Request, exc):
    <span class="kw">return</span> JSONResponse(status_code=<span class="num">422</span>, content={
        <span class="str">'error'</span>: <span class="str">'VALIDATION_ERROR'</span>,
        <span class="str">'message'</span>: <span class="str">'Input validation failed'</span>,
        <span class="str">'details'</span>: exc.errors()
    })`,
        },
    },
    {
        num: "06",
        title: "Pagination",
        subtitle: "Cursor (real-time) vs. Offset (simple, less efficient).",
        concept: "Pagination",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Build a /feed endpoint for a social app. Implement BOTH offset and cursor-based pagination. Then add a query param ?mode=cursor|offset to switch between them. Return next_cursor or total_pages accordingly.",
        challenge:
            "Encode the cursor as a base64 opaque string. The cursor should encode: the last item's ID and created_at timestamp. Handle edge cases: last page, invalid cursors.",
        code: {
            flask: `<span class="kw">import</span> base64, json

<span class="dec">@app.get</span>(<span class="str">'/feed'</span>)
<span class="kw">def</span> <span class="fn">get_feed</span>():
    cursor = request.args.get(<span class="str">'cursor'</span>)
    limit = min(int(request.args.get(<span class="str">'limit'</span>, <span class="num">20</span>)), <span class="num">100</span>)

    <span class="kw">if</span> cursor:
        data = base64.b64decode(cursor)
        ref = json.loads(data)
        posts = Post.query.filter(
            Post.created_at &lt; ref[<span class="str">'ts'</span>]
        ).limit(limit + <span class="num">1</span>).all()
    <span class="kw">else</span>:
        posts = Post.query.order_by(
            Post.created_at.desc()).limit(limit+<span class="num">1</span>).all()

    has_more = len(posts) > limit
    <span class="kw">if</span> has_more: posts = posts[:limit]
    next_cur = base64.b64encode(json.dumps({
        <span class="str">'id'</span>: posts[-<span class="num">1</span>].id, <span class="str">'ts'</span>: posts[-<span class="num">1</span>].created_at.isoformat()
    }).encode()).decode() <span class="kw">if</span> has_more <span class="kw">else</span> <span class="ret">None</span>
    <span class="kw">return</span> jsonify({<span class="str">'posts'</span>: [p.to_dict() <span class="kw">for</span> p <span class="kw">in</span> posts], <span class="str">'next_cursor'</span>: next_cur})`,
            django: `<span class="cm"># settings.py</span>
REST_FRAMEWORK = {
    <span class="str">'DEFAULT_PAGINATION_CLASS'</span>:
        <span class="str">'rest_framework.pagination.CursorPagination'</span>,
    <span class="str">'PAGE_SIZE'</span>: <span class="num">20</span>
}

<span class="cm"># views.py — cursor pagination built in</span>
<span class="kw">class</span> <span class="fn">FeedView</span>(ListAPIView):
    queryset = Post.objects.order_by(<span class="str">'-created_at'</span>)
    serializer_class = PostSerializer
    <span class="cm"># DRF returns: {"next": "...", "previous": "...", "results": [...]}</span>`,
            fastapi: `<span class="dec">@router.get</span>(<span class="str">"/feed"</span>)
<span class="kw">async def</span> <span class="fn">get_feed</span>(cursor: Optional[str] = <span class="ret">None</span>, limit: int = <span class="num">20</span>):
    limit = min(limit, <span class="num">100</span>)
    ref = decode_cursor(cursor) <span class="kw">if</span> cursor <span class="kw">else</span> <span class="ret">None</span>
    posts = <span class="kw">await</span> post_service.paginate(ref, limit + <span class="num">1</span>)
    has_more = len(posts) > limit
    <span class="kw">return</span> {
        <span class="str">"posts"</span>: posts[:limit],
        <span class="str">"next_cursor"</span>: encode_cursor(posts[limit-<span class="num">1</span>]) <span class="kw">if</span> has_more <span class="kw">else</span> <span class="ret">None</span>
    }`,
        },
    },
    {
        num: "07",
        title: "Filtering & Sorting",
        subtitle: "Query params + proper DB indexing.",
        concept: "Query Design",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Build a /products endpoint that supports: filtering by category, price range, in_stock. Sorting by price, name, created_at (asc/desc). Combine filtering and sorting with pagination. Validate all query params.",
        challenge:
            "Write a reusable filter builder that avoids SQL injection and prevents users from filtering/sorting on non-indexed columns (raise 400 if they try).",
        code: {
            flask: `ALLOWED_SORT = {<span class="str">'price'</span>, <span class="str">'name'</span>, <span class="str">'created_at'</span>}

<span class="dec">@app.get</span>(<span class="str">'/products'</span>)
<span class="kw">def</span> <span class="fn">list_products</span>():
    sort_by = request.args.get(<span class="str">'sort_by'</span>, <span class="str">'created_at'</span>)
    <span class="kw">if</span> sort_by <span class="kw">not in</span> ALLOWED_SORT:
        <span class="kw">return</span> {<span class="str">'error'</span>: <span class="str">'Invalid sort field'</span>}, <span class="num">400</span>

    q = Product.query
    <span class="kw">if</span> cat := request.args.get(<span class="str">'category'</span>):
        q = q.filter_by(category=cat)
    <span class="kw">if</span> min_p := request.args.get(<span class="str">'min_price'</span>):
        q = q.filter(Product.price >= float(min_p))
    col = getattr(Product, sort_by)
    order = col.desc() <span class="kw">if</span> request.args.get(<span class="str">'order'</span>)==<span class="str">'desc'</span> <span class="kw">else</span> col
    <span class="kw">return</span> jsonify([p.to_dict() <span class="kw">for</span> p <span class="kw">in</span> q.order_by(order).all()])`,
            django: `<span class="kw">from</span> django_filters.rest_framework <span class="kw">import</span> DjangoFilterBackend
<span class="kw">from</span> rest_framework.filters <span class="kw">import</span> OrderingFilter

<span class="kw">class</span> <span class="fn">ProductViewSet</span>(ReadOnlyModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = [<span class="str">'category'</span>, <span class="str">'in_stock'</span>]
    ordering_fields = [<span class="str">'price'</span>, <span class="str">'name'</span>, <span class="str">'created_at'</span>]
    ordering = [<span class="str">'-created_at'</span>]`,
            fastapi: `ALLOWED_SORT = Literal[<span class="str">'price'</span>, <span class="str">'name'</span>, <span class="str">'created_at'</span>]

<span class="dec">@router.get</span>(<span class="str">"/products"</span>)
<span class="kw">async def</span> <span class="fn">list_products</span>(
    category: Optional[str] = <span class="ret">None</span>,
    min_price: Optional[float] = Query(<span class="ret">None</span>, ge=<span class="num">0</span>),
    max_price: Optional[float] = Query(<span class="ret">None</span>, ge=<span class="num">0</span>),
    sort_by: ALLOWED_SORT = <span class="str">'created_at'</span>,
    order: Literal[<span class="str">'asc'</span>, <span class="str">'desc'</span>] = <span class="str">'desc'</span>,
    cursor: Optional[str] = <span class="ret">None</span>
) -> ProductList:
    <span class="kw">return</span> <span class="kw">await</span> product_service.list(
        category=category, min_price=min_price,
        sort_by=sort_by, order=order, cursor=cursor
    )`,
        },
    },
    {
        num: "08",
        title: "Security",
        subtitle: "OAuth, JWT, API keys + validate tokens.",
        concept: "Auth & Security",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Implement JWT authentication end-to-end: POST /auth/login returns access + refresh tokens. Create a reusable auth decorator/dependency. Protect routes with RBAC: admin-only vs. owner-only endpoints.",
        challenge:
            "Implement token refresh (POST /auth/refresh). Store a token blacklist in Redis for logout. Verify the token isn't blacklisted on every protected request.",
        code: {
            flask: `<span class="kw">from</span> functools <span class="kw">import</span> wraps
<span class="kw">import</span> jwt

<span class="kw">def</span> <span class="fn">require_auth</span>(roles=<span class="ret">None</span>):
    <span class="kw">def</span> <span class="fn">decorator</span>(f):
        <span class="dec">@wraps</span>(f)
        <span class="kw">def</span> <span class="fn">wrapper</span>(*args, **kwargs):
            token = request.headers.get(<span class="str">'Authorization'</span>, <span class="str">''</span>).removeprefix(<span class="str">'Bearer '</span>)
            <span class="kw">try</span>:
                payload = jwt.decode(token, SECRET, algorithms=[<span class="str">'HS256'</span>])
            <span class="kw">except</span> jwt.ExpiredSignatureError:
                <span class="kw">return</span> {<span class="str">'error'</span>: <span class="str">'TOKEN_EXPIRED'</span>}, <span class="num">401</span>
            <span class="kw">if</span> roles <span class="kw">and</span> payload[<span class="str">'role'</span>] <span class="kw">not in</span> roles:
                <span class="kw">return</span> {<span class="str">'error'</span>: <span class="str">'FORBIDDEN'</span>}, <span class="num">403</span>
            <span class="kw">return</span> f(*args, **kwargs)
        <span class="kw">return</span> wrapper
    <span class="kw">return</span> decorator`,
            django: `<span class="cm"># simplejwt — production-grade JWT for DRF</span>
REST_FRAMEWORK = {
    <span class="str">'DEFAULT_AUTHENTICATION_CLASSES'</span>: [
        <span class="str">'rest_framework_simplejwt.authentication.JWTAuthentication'</span>,
    ],
    <span class="str">'DEFAULT_PERMISSION_CLASSES'</span>: [
        <span class="str">'rest_framework.permissions.IsAuthenticated'</span>,
    ],
}

<span class="kw">class</span> <span class="fn">IsAdminOrOwner</span>(BasePermission):
    <span class="kw">def</span> <span class="fn">has_object_permission</span>(self, request, view, obj):
        <span class="kw">return</span> request.user.is_staff <span class="kw">or</span> obj.owner == request.user`,
            fastapi: `<span class="kw">from</span> fastapi.security <span class="kw">import</span> HTTPBearer

security = HTTPBearer()

<span class="kw">async def</span> <span class="fn">get_current_user</span>(token=Depends(security)) -> User:
    <span class="kw">try</span>:
        payload = jwt.decode(token.credentials, SECRET, [<span class="str">'HS256'</span>])
    <span class="kw">except</span> JWTError:
        <span class="kw">raise</span> HTTPException(<span class="num">401</span>, <span class="str">"Invalid token"</span>)
    <span class="kw">return</span> <span class="kw">await</span> user_service.get(payload[<span class="str">'sub'</span>])

<span class="dec">@router.get</span>(<span class="str">"/admin/users"</span>)
<span class="kw">async def</span> <span class="fn">admin_users</span>(user=Depends(require_role(<span class="str">"admin"</span>))): ...`,
        },
    },
    {
        num: "09",
        title: "Rate Limiting",
        subtitle: "Prevent abuse, return proper headers.",
        concept: "Rate Limiting",
        frameworks: ["flask", "fastapi"],
        objective:
            "Implement a sliding window rate limiter using Redis. Apply different limits per tier: anonymous (60/hr), free (1000/hr), paid (10000/hr). Return Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining headers.",
        challenge:
            "Implement a token bucket algorithm as an alternative. Compare it to sliding window — when would you prefer each in a system design interview?",
        code: {
            flask: `<span class="kw">from</span> flask_limiter <span class="kw">import</span> Limiter
<span class="kw">from</span> flask_limiter.util <span class="kw">import</span> get_remote_address

limiter = Limiter(app=app, key_func=get_remote_address,
                  storage_uri=<span class="str">"redis://localhost:6379"</span>)

<span class="kw">def</span> <span class="fn">get_user_tier</span>():
    user = get_jwt_identity()
    <span class="kw">return</span> user.plan <span class="kw">if</span> user <span class="kw">else</span> <span class="str">'anonymous'</span>

<span class="dec">@app.route</span>(<span class="str">'/api/data'</span>)
<span class="dec">@limiter.limit</span>(<span class="str">"1000/hour"</span>, key_func=<span class="kw">lambda</span>: current_user.id)
<span class="kw">def</span> <span class="fn">get_data</span>():
    <span class="kw">return</span> jsonify(data)
<span class="cm"># Returns 429 with Retry-After header automatically</span>`,
            fastapi: `<span class="kw">from</span> slowapi <span class="kw">import</span> Limiter, _rate_limit_exceeded_handler
<span class="kw">from</span> slowapi.util <span class="kw">import</span> get_remote_address
<span class="kw">from</span> slowapi.errors <span class="kw">import</span> RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

<span class="dec">@router.get</span>(<span class="str">"/search"</span>)
<span class="dec">@limiter.limit</span>(<span class="str">"30/minute"</span>)
<span class="kw">async def</span> <span class="fn">search</span>(request: Request, q: str):
    <span class="kw">return</span> <span class="kw">await</span> search_service.query(q)`,
        },
    },
    {
        num: "10",
        title: "Caching",
        subtitle: "HTTP cache headers + server-side response cache.",
        concept: "Caching",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Add two layers of caching to a /products/{id} endpoint: (1) HTTP Cache-Control and ETag headers so browsers and CDNs can cache. (2) A Redis response cache on the server to avoid DB hits. Handle cache invalidation when a product is updated.",
        challenge:
            "Implement conditional requests: if client sends If-None-Match with a valid ETag, return 304 Not Modified with no body. Measure the DB query reduction.",
        code: {
            flask: `<span class="kw">import</span> hashlib, json

<span class="dec">@app.get</span>(<span class="str">'/products/&lt;int:pid&gt;'</span>)
<span class="kw">def</span> <span class="fn">get_product</span>(pid):
    cached = redis.get(f<span class="str">'product:{pid}'</span>)
    product = json.loads(cached) <span class="kw">if</span> cached <span class="kw">else</span> Product.query.get_or_404(pid).to_dict()
    <span class="kw">if not</span> cached:
        redis.setex(f<span class="str">'product:{pid}'</span>, <span class="num">300</span>, json.dumps(product))

    etag = hashlib.md5(json.dumps(product).encode()).hexdigest()
    <span class="kw">if</span> request.headers.get(<span class="str">'If-None-Match'</span>) == etag:
        <span class="kw">return</span> <span class="str">''</span>, <span class="num">304</span>

    response = jsonify(product)
    response.headers[<span class="str">'ETag'</span>] = etag
    response.headers[<span class="str">'Cache-Control'</span>] = <span class="str">'public, max-age=300'</span>
    <span class="kw">return</span> response`,
            django: `<span class="kw">from</span> django.views.decorators.cache <span class="kw">import</span> cache_page
<span class="kw">from</span> django.utils.cache <span class="kw">import</span> patch_cache_control

<span class="dec">@cache_page</span>(<span class="num">60</span> * <span class="num">5</span>)  <span class="cm"># 5 min server-side cache</span>
<span class="kw">def</span> <span class="fn">get_product</span>(request, pk):
    product = get_object_or_404(Product, pk=pk)
    response = JsonResponse(ProductSerializer(product).data)
    patch_cache_control(response, public=<span class="ret">True</span>, max_age=<span class="num">300</span>)
    <span class="kw">return</span> response`,
            fastapi: `<span class="kw">from</span> fastapi_cache <span class="kw">import</span> FastAPICache
<span class="kw">from</span> fastapi_cache.decorator <span class="kw">import</span> cache

<span class="dec">@router.get</span>(<span class="str">"/products/{pid}"</span>)
<span class="dec">@cache</span>(expire=<span class="num">300</span>)
<span class="kw">async def</span> <span class="fn">get_product</span>(pid: int, response: Response):
    product = <span class="kw">await</span> product_service.get(pid)
    response.headers[<span class="str">"Cache-Control"</span>] = <span class="str">"public, max-age=300"</span>
    <span class="kw">return</span> product`,
        },
    },
    {
        num: "11",
        title: "API Docs",
        subtitle: "Swagger/OpenAPI — document endpoints + examples.",
        concept: "Documentation",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Write full OpenAPI documentation for a Booking API (/bookings). Every endpoint must have: summary, description, request body schema with examples, all possible response codes with example bodies, and auth requirements marked.",
        challenge:
            "Add a custom /docs UI with Try It Out enabled. Write a doctest or automated test that validates your API responses match the OpenAPI schema exactly.",
        code: {
            flask: `<span class="kw">from</span> apispec <span class="kw">import</span> APISpec
<span class="kw">from</span> apispec_webframeworks.flask <span class="kw">import</span> FlaskPlugin

spec = APISpec(title=<span class="str">"Booking API"</span>, version=<span class="str">"1.0.0"</span>,
               openapi_version=<span class="str">"3.0.3"</span>, plugins=[FlaskPlugin()])

<span class="dec">@app.post</span>(<span class="str">'/bookings'</span>)
<span class="kw">def</span> <span class="fn">create_booking</span>():
    <span class="str">"""Create a booking.
    ---
    post:
      summary: Create a new booking
      requestBody:
        content:
          application/json:
            schema: BookingCreateSchema
            example: {event_id: 1, tickets: 2}
      responses:
        201: {description: Booking created}
        400: {description: Validation error}
    """</span>`,
            django: `<span class="cm"># DRF + drf-spectacular</span>
<span class="kw">from</span> drf_spectacular.utils <span class="kw">import</span> extend_schema, OpenApiExample

<span class="kw">class</span> <span class="fn">BookingViewSet</span>(ModelViewSet):
    <span class="dec">@extend_schema</span>(
        summary=<span class="str">"Create a booking"</span>,
        request=BookingCreateSerializer,
        responses={<span class="num">201</span>: BookingSerializer, <span class="num">400</span>: ErrorSerializer},
        examples=[OpenApiExample(<span class="str">'example'</span>,
            value={<span class="str">'event_id'</span>: <span class="num">1</span>, <span class="str">'tickets'</span>: <span class="num">2</span>},
            request_only=<span class="ret">True</span>
        )]
    )
    <span class="kw">def</span> <span class="fn">create</span>(self, request): ...`,
            fastapi: `<span class="cm"># FastAPI generates OpenAPI automatically from type hints</span>
<span class="kw">class</span> <span class="fn">BookingCreate</span>(BaseModel):
    event_id: int = Field(..., description=<span class="str">"The event to book"</span>, example=<span class="num">42</span>)
    tickets: int = Field(..., ge=<span class="num">1</span>, le=<span class="num">10</span>, example=<span class="num">2</span>)

<span class="dec">@router.post</span>(<span class="str">"/bookings"</span>, status_code=<span class="num">201</span>,
    summary=<span class="str">"Create a booking"</span>,
    response_description=<span class="str">"The created booking"</span>)
<span class="kw">async def</span> <span class="fn">create_booking</span>(body: BookingCreate) -> BookingResponse:
    <span class="str">"""Book tickets for an event. Requires authentication."""</span>
    <span class="kw">return</span> <span class="kw">await</span> booking_service.create(body)
<span class="cm"># Docs auto at /docs (Swagger) and /redoc</span>`,
        },
    },
    {
        num: "12",
        title: "Pragmatic",
        subtitle: "REST is a guideline — adjust conventions as needed.",
        concept: "Real-world Design",
        frameworks: ["flask", "django", "fastapi"],
        objective:
            "Design the API for a batch email sending service. A pure REST approach would be awkward. Justify where you break REST conventions: use POST /emails/send-batch (action in URL) and explain why. Then model the async job result as a resource.",
        challenge:
            "Handle the long-running job pattern: POST /emails/batch returns 202 Accepted with a job_id. Client polls GET /jobs/{job_id} for status. Implement webhook notification as an alternative to polling.",
        code: {
            flask: `<span class="cm"># Pragmatic: action in URL is OK here</span>
<span class="dec">@app.post</span>(<span class="str">'/emails/send-batch'</span>)
<span class="kw">def</span> <span class="fn">send_batch</span>():
    job = celery_task.delay(request.json[<span class="str">'recipients'</span>])
    <span class="kw">return</span> jsonify({
        <span class="str">'job_id'</span>: job.id,
        <span class="str">'status_url'</span>: f<span class="str">'/jobs/{job.id}'</span>
    }), <span class="num">202</span>  <span class="cm"># 202 Accepted, not 201 Created</span>

<span class="dec">@app.get</span>(<span class="str">'/jobs/&lt;job_id&gt;'</span>)
<span class="kw">def</span> <span class="fn">get_job</span>(job_id):
    result = celery_task.AsyncResult(job_id)
    <span class="kw">return</span> jsonify({
        <span class="str">'status'</span>: result.state,   <span class="cm"># PENDING/SUCCESS/FAILURE</span>
        <span class="str">'result'</span>: result.result <span class="kw">if</span> result.ready() <span class="kw">else</span> <span class="ret">None</span>
    })`,
            django: `<span class="kw">class</span> <span class="fn">BatchEmailView</span>(APIView):
    <span class="kw">def</span> <span class="fn">post</span>(self, request):
        <span class="cm"># Model the async job as a resource</span>
        job = EmailJob.objects.create(
            recipients=request.data[<span class="str">'recipients'</span>],
            status=<span class="str">'pending'</span>
        )
        send_batch_emails.delay(job.id)
        <span class="kw">return</span> Response(EmailJobSerializer(job).data, status=<span class="num">202</span>)`,
            fastapi: `<span class="dec">@router.post</span>(<span class="str">"/emails/send-batch"</span>, status_code=<span class="num">202</span>)
<span class="kw">async def</span> <span class="fn">send_batch</span>(body: BatchEmailRequest, bg: BackgroundTasks):
    job = <span class="kw">await</span> job_service.create(<span class="str">"email_batch"</span>)
    bg.add_task(email_service.send_batch, job.id, body.recipients)
    <span class="kw">return</span> {<span class="str">"job_id"</span>: job.id, <span class="str">"status"</span>: <span class="str">"accepted"</span>,
            <span class="str">"poll_url"</span>: f<span class="str">"/jobs/{job.id}"</span>}`,
        },
    },
];

let activeFilter = "all";
let completed = new Set(
    JSON.parse(localStorage.getItem("api-done") || "[]"),
);

function saveCompleted() {
    localStorage.setItem("api-done", JSON.stringify([...completed]));
}

function updateProgress() {
    const pct = Math.round((completed.size / practices.length) * 100);
    document.getElementById("prog-fill").style.width = pct + "%";
    document.getElementById("prog-label").textContent =
        `${completed.size} / ${practices.length}`;
}

function filter(type, btn) {
    activeFilter = type;
    document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderCards();
}

function toggleDone(num) {
    if (completed.has(num)) completed.delete(num);
    else completed.add(num);
    saveCompleted();
    updateProgress();
    const card = document.querySelector(`[data-num="${num}"]`);
    if (card) {
        card.classList.toggle("done", completed.has(num));
        card.querySelector(".check-btn").textContent = completed.has(num)
            ? "✓"
            : "";
    }
    if (activeFilter === "done") renderCards();
}

function renderCards() {
    const grid = document.getElementById("grid");
    grid.innerHTML = "";
    const filtered = practices.filter((p) => {
        if (activeFilter === "all") return true;
        if (activeFilter === "done") return completed.has(p.num);
        return p.frameworks.includes(activeFilter);
    });

    filtered.forEach((p) => {
        const isDone = completed.has(p.num);
        const fwTags = p.frameworks
            .map(
                (f) =>
                    `<span class="tag tag-${f}">${f === "flask" ? "Flask" : f === "django" ? "Django REST" : "FastAPI"}</span>`,
            )
            .join("");
        const codeTabs = p.frameworks
            .map(
                (f, i) =>
                    `<div class="fw-tab ${i === 0 ? "active" : ""}" data-fw="${f}" onclick="switchTab(this, '${p.num}')">${f === "flask" ? "Flask" : f === "django" ? "Django" : "FastAPI"}</div>`,
            )
            .join("");
        const codeBlocks = p.frameworks
            .map(
                (f, i) =>
                    `<div class="code-pane" data-fw="${f}" data-num="${p.num}" style="${i === 0 ? "" : "display:none"}"><div class="code-block">${p.code[f] || ""}</div></div>`,
            )
            .join("");

        const card = document.createElement("div");
        card.className = `card${isDone ? " done" : ""}`;
        card.dataset.num = p.num;
        card.innerHTML = `
      <div class="card-header">
        <div class="card-num">${p.num}</div>
        <div class="card-title-group">
          <div class="card-title">${p.title}</div>
          <div class="card-subtitle">${p.subtitle}</div>
        </div>
        <button class="check-btn" onclick="toggleDone('${p.num}')" title="Mark complete">${isDone ? "✓" : ""}</button>
      </div>
      <div class="card-body">
        <div class="tags">
          ${fwTags}
          <span class="tag tag-concept">${p.concept}</span>
        </div>
        <div class="card-objective">${p.objective}</div>
        <div class="challenge-note"><strong>Challenge:</strong> ${p.challenge}</div>
        <details>
          <summary>Show Python code starters</summary>
          <div style="display:flex;gap:6px;margin:8px 0 4px;flex-wrap:wrap;">${codeTabs}</div>
          ${codeBlocks}
        </details>
      </div>
    `;
        grid.appendChild(card);
    });

    if (filtered.length === 0) {
        grid.innerHTML =
            '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:3rem">No exercises match this filter.</div>';
    }
}

function switchTab(el, num) {
    const fw = el.dataset.fw;
    const card = document.querySelector(`[data-num="${num}"]`);
    card
        .querySelectorAll(".fw-tab")
        .forEach((t) => t.classList.remove("active"));
    el.classList.add("active");
    card
        .querySelectorAll(".code-pane")
        .forEach((p) => (p.style.display = "none"));
    card.querySelector(`.code-pane[data-fw="${fw}"]`).style.display =
        "block";
}

document.head.insertAdjacentHTML(
    "beforeend",
    `<style>
.fw-tab {
  font-size: 11px; padding: 4px 10px; border-radius: 6px;
  border: 1px solid var(--border2); color: var(--muted);
  cursor: pointer; transition: all 0.15s;
}
.fw-tab:hover { color: var(--text); }
.fw-tab.active { background: var(--pill-bg); border-color: var(--pill-border); color: var(--accent); }
</style>`,
);

renderCards();
updateProgress();

window.switchTab = switchTab;
window.toggleDone = toggleDone;