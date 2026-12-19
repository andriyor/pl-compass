import type { ImportForm } from '../components/ImportForms.tsx'

// API styles: how a client and a server agree on calls. Hand-written; `from` is what the server defines, `to` is the call.
export type StyleId = 'rest' | 'graphql' | 'grpc' | 'trpc' | 'jsonrpc' | 'soap' | 'websocket' | 'sse' | 'webhook'

export const STYLES: (ImportForm & { id: StyleId })[] = [
  {
    id: 'rest',
    title: 'REST',
    from: { file: 'openapi.yaml', code: 'paths:\n  /users/{id}:\n    get:\n      responses:\n        "200": { $ref: "#/components/schemas/User" }\n  /users/{id}/orders:\n    get: ...' },
    to: { file: 'request', code: 'GET /users/42 HTTP/1.1\nAccept: application/json\n\nHTTP/1.1 200 OK\nCache-Control: max-age=60\n{ "id": 42, "name": "Ada" }', lang: 'http' },
    get: 'Resources at URLs, acted on with HTTP methods (GET reads, POST creates, PUT/PATCH change, DELETE removes) and answered with status codes.',
    note: 'The default for public APIs: any language and curl can call it, and GETs cache in browsers and CDNs for free. The cost is shape: the server decides what each URL returns, so a screen may need several calls (under-fetching) or get fields it never shows (over-fetching). OpenAPI adds the contract and generated clients.',
    links: [['MDN: HTTP request methods', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods'], ['OpenAPI specification', 'https://spec.openapis.org/oas/latest.html']],
  },
  {
    id: 'graphql',
    title: 'GraphQL',
    from: { file: 'schema.graphql', code: 'type User {\n  id: ID!\n  name: String!\n  orders(last: Int): [Order!]!\n}\n\ntype Query {\n  user(id: ID!): User\n}' },
    to: { file: 'request', code: 'POST /graphql\n\nquery {\n  user(id: 42) {\n    name\n    orders(last: 3) { total }\n  }\n}', lang: 'graphql' },
    get: 'One endpoint and a typed schema; the client writes a query naming exactly the fields it wants, across related objects, in one round trip.',
    note: 'Built for front ends with many screens over the same data. The server pays: each field has a resolver, naive ones cause N+1 database queries (DataLoader batches them), queries need depth and cost limits, and POSTs don’t cache over HTTP, so clients like Apollo and Relay cache by object instead. Errors usually come back as 200 with an errors array.',
    links: [['GraphQL: learn', 'https://graphql.org/learn/'], ['GraphQL: performance and N+1', 'https://graphql.org/learn/performance/']],
  },
  {
    id: 'grpc',
    title: 'gRPC',
    from: { file: 'user.proto', code: 'service Users {\n  rpc Get (GetUser) returns (User);\n  rpc Watch (GetUser) returns (stream Order);\n}\n\nmessage GetUser { int64 id = 1; }\nmessage User { int64 id = 1; string name = 2; }' },
    to: { file: 'client.go', code: 'c := pb.NewUsersClient(conn)\nu, err := c.Get(ctx, &pb.GetUser{Id: 42})\n\n// HTTP/2, binary Protobuf on the wire' },
    get: 'Remote functions declared in a .proto file, with clients and servers generated for each language, Protobuf binary messages over HTTP/2, and streaming in either or both directions.',
    note: 'The usual pick between your own services: small fast messages, strict contracts and deadlines built in. Browsers can’t speak it directly (they can’t control HTTP/2 frames and trailers), so a web client needs gRPC-Web or Connect behind a proxy, and you can’t read the traffic with curl without grpcurl.',
    links: [['gRPC: introduction', 'https://grpc.io/docs/what-is-grpc/introduction/'], ['Connect protocol', 'https://connectrpc.com/docs/protocol/']],
  },
  {
    id: 'trpc',
    title: 'tRPC',
    from: { file: 'server.ts', code: 'export const appRouter = router({\n  user: publicProcedure\n    .input(z.object({ id: z.number() }))\n    .query(({ input }) => db.user.find(input.id)),\n})\nexport type AppRouter = typeof appRouter' },
    to: { file: 'client.ts', code: 'const trpc = createTRPCClient<AppRouter>({ links: [httpBatchLink({ url: "/trpc" })] })\n\nconst u = await trpc.user.query({ id: 42 })\nu.name   // typed from the server, no codegen' },
    get: 'Server functions called from the client with their TypeScript types shared directly: rename a field on the server and the client stops compiling.',
    note: 'No schema file and no generator, because the type is the contract. That ties both ends to TypeScript in one repo (or a shared package), so it fits a full-stack app, not a public API. Under the hood it is JSON over HTTP, with queries as GETs.',
    links: [['tRPC: introduction', 'https://trpc.io/docs/']],
  },
  {
    id: 'jsonrpc',
    title: 'JSON-RPC',
    from: { file: 'server', code: '// methods by name, no schema required\nmethods = {\n  "user.get": (params) => ...,\n}', lang: 'javascript' },
    to: { file: 'request', code: '{ "jsonrpc": "2.0", "id": 1,\n  "method": "user.get",\n  "params": { "id": 42 } }\n\n{ "jsonrpc": "2.0", "id": 1,\n  "result": { "name": "Ada" } }', lang: 'json' },
    get: 'A method name and params in a JSON envelope, an id to match the reply, and a standard error object. Any transport: HTTP, WebSocket, stdin and stdout.',
    note: 'Tiny and transport-free, which is why the Language Server Protocol, MCP and Ethereum nodes use it. Batches are one array of calls. Every call is a POST to one URL, so HTTP caching and status codes don’t help.',
    links: [['JSON-RPC 2.0 specification', 'https://www.jsonrpc.org/specification'], ['MCP: base protocol', 'https://modelcontextprotocol.io/specification/latest/basic']],
  },
  {
    id: 'soap',
    title: 'SOAP',
    from: { file: 'users.wsdl', code: '<wsdl:operation name="GetUser">\n  <wsdl:input message="tns:GetUserRequest"/>\n  <wsdl:output message="tns:GetUserResponse"/>\n</wsdl:operation>' },
    to: { file: 'request', code: 'POST /UserService\nContent-Type: application/soap+xml; action="GetUser"\n\n<soap:Envelope ...>\n  <soap:Body>\n    <GetUser><Id>42</Id></GetUser>\n  </soap:Body>\n</soap:Envelope>', lang: 'http' },
    get: 'XML envelopes described by a WSDL contract, with WS-* standards for security, transactions and reliable delivery.',
    note: 'What you meet in banks, payments, insurance and government systems from the 2000s. Verbose but strict: tools generate the whole client from the WSDL. You integrate with it; you rarely start a new one.',
    links: [['W3C: SOAP 1.2 primer', 'https://www.w3.org/TR/soap12-part0/']],
  },
  {
    id: 'websocket',
    title: 'WebSocket',
    from: { file: 'server.ts', code: 'wss.on("connection", (ws) => {\n  ws.on("message", (m) => {\n    const msg = JSON.parse(m)\n    if (msg.type === "chat") broadcast(msg)\n  })\n})' },
    to: { file: 'client.ts', code: 'const ws = new WebSocket("wss://app/ws")\nws.onmessage = (e) => render(JSON.parse(e.data))\nws.send(JSON.stringify({ type: "chat", text: "hi" }))' },
    get: 'One long-lived connection, upgraded from HTTP, where either side sends messages whenever it likes.',
    note: 'For chat, multiplayer, collaborative editing, live trading: anything where the client talks as often as it listens. It is a pipe, not an API style, so you invent the message format (or use Socket.IO, or JSON-RPC over it), and reconnects, auth and scaling sticky connections across servers are yours.',
    links: [['MDN: WebSocket API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API']],
  },
  {
    id: 'sse',
    title: 'Server-sent events',
    from: { file: 'response', code: 'HTTP/1.1 200 OK\nContent-Type: text/event-stream\n\nevent: token\ndata: {"text":"Hel"}\n\nevent: token\ndata: {"text":"lo"}\n\n', lang: 'http' },
    to: { file: 'client.ts', code: 'const es = new EventSource("/stream")\nes.addEventListener("token", (e) =>\n  append(JSON.parse(e.data).text))\n// reconnects by itself, resumes with Last-Event-ID' },
    get: 'A normal HTTP response that never ends: the server writes events as text lines, the browser reads them as they arrive.',
    note: 'Enough when only the server pushes: notifications, progress, live dashboards, and streaming LLM tokens (OpenAI’s and Anthropic’s APIs stream this way). Plain HTTP, so proxies, auth and HTTP/2 multiplexing just work; EventSource reconnects on its own. Text only, and the client sends nothing back on it.',
    links: [['MDN: using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events']],
  },
  {
    id: 'webhook',
    title: 'Webhooks',
    from: { file: 'provider (e.g. Stripe)', code: 'POST https://your.app/hooks/stripe\nStripe-Signature: t=…,v1=…\nContent-Type: application/json\n\n{ "type": "invoice.paid",\n  "data": { ... } }', lang: 'http' },
    to: { file: 'your server', code: 'app.post("/hooks/stripe", (req, res) => {\n  verifySignature(req)        // reject forgeries\n  if (seen(req.body.id)) return res.sendStatus(200)\n  queue.add(req.body)         // reply fast\n  res.sendStatus(200)\n})', lang: 'javascript' },
    get: 'An HTTP callback: you give a service a URL, and it POSTs to it when something happens on its side.',
    note: 'How a third party tells you about events without you polling. The sender retries on failure, so deliveries arrive late, out of order and more than once: verify the signature, dedupe by event id, and answer within seconds, doing the work later. Your endpoint must be public, which makes local testing awkward.',
    links: [['Standard Webhooks', 'https://www.standardwebhooks.com/'], ['Stripe: webhooks', 'https://docs.stripe.com/webhooks']],
  },
]

// Side-by-side facts per style. `browser`: can a web page call it with fetch or a built-in API, no proxy.
export const COLUMNS = ['Transport', 'Format', 'Contract', 'Who starts', 'Streams', 'HTTP caching', 'Browser'] as const
export const COMPARE: Record<StyleId, Record<(typeof COLUMNS)[number], string>> = {
  rest: { Transport: 'HTTP', Format: 'JSON (any)', Contract: 'OpenAPI, optional', 'Who starts': 'client', Streams: 'no', 'HTTP caching': 'yes, GETs', Browser: 'yes' },
  graphql: { Transport: 'HTTP, WS for subscriptions', Format: 'JSON', Contract: 'schema, required', 'Who starts': 'client (subscriptions push)', Streams: 'subscriptions', 'HTTP caching': 'hard, mostly POST', Browser: 'yes' },
  grpc: { Transport: 'HTTP/2', Format: 'Protobuf binary', Contract: '.proto, required', 'Who starts': 'client', Streams: 'both ways', 'HTTP caching': 'no', Browser: 'via gRPC-Web or Connect' },
  trpc: { Transport: 'HTTP, WS for subscriptions', Format: 'JSON', Contract: 'TypeScript types', 'Who starts': 'client', Streams: 'subscriptions', 'HTTP caching': 'queries are GETs', Browser: 'yes' },
  jsonrpc: { Transport: 'any', Format: 'JSON', Contract: 'none built in', 'Who starts': 'either', Streams: 'no', 'HTTP caching': 'no', Browser: 'yes' },
  soap: { Transport: 'HTTP (mostly)', Format: 'XML', Contract: 'WSDL, required', 'Who starts': 'client', Streams: 'no', 'HTTP caching': 'no', Browser: 'rarely' },
  websocket: { Transport: 'TCP after HTTP upgrade', Format: 'yours to define', Contract: 'none', 'Who starts': 'either', Streams: 'both ways', 'HTTP caching': 'no', Browser: 'yes' },
  sse: { Transport: 'HTTP', Format: 'text events', Contract: 'none', 'Who starts': 'server, after a GET', Streams: 'server to client', 'HTTP caching': 'no', Browser: 'yes, EventSource' },
  webhook: { Transport: 'HTTP', Format: 'JSON', Contract: 'provider’s docs', 'Who starts': 'the other server', Streams: 'no', 'HTTP caching': 'no', Browser: 'no, server to server' },
}

// Situations and the style that fits, first match is the usual answer.
export const PICKS: { when: string; use: StyleId[]; why: string }[] = [
  { when: 'A public API other teams or companies will call', use: ['rest'], why: 'Every language and tool speaks it, it caches, and OpenAPI gives them docs and generated clients.' },
  { when: 'Many screens or apps reading the same related data', use: ['graphql'], why: 'Each screen asks for exactly its fields in one round trip, and the schema documents itself.' },
  { when: 'Your own services calling each other', use: ['grpc', 'rest'], why: 'Generated clients, binary messages, deadlines and streaming; REST if the team or tooling isn’t ready for Protobuf.' },
  { when: 'A TypeScript front end and back end in one repo', use: ['trpc'], why: 'Types flow from server to client with no schema or build step.' },
  { when: 'Chat, multiplayer, collaborative editing', use: ['websocket'], why: 'Both sides send often over one open connection.' },
  { when: 'Live updates, progress, or streaming AI output to a page', use: ['sse'], why: 'Only the server talks, and plain HTTP with built-in reconnects is enough.' },
  { when: 'Being told when something happens in another company’s system', use: ['webhook'], why: 'They call you; no polling. Plan for retries and duplicates.' },
  { when: 'Tools and editors talking to a local or remote process', use: ['jsonrpc'], why: 'A tiny envelope over stdio or a socket: LSP and MCP both use it.' },
  { when: 'Integrating with an older bank, payment or government system', use: ['soap'], why: 'It’s what they offer; generate the client from their WSDL.' },
]

// Where a REST API's OpenAPI document comes from. `from` is what you write, `to` is what checks or produces the spec.
export const CONTRACTS: ImportForm[] = [
  {
    id: 'spec-first',
    title: 'Hand-written spec',
    from: { file: 'openapi.yaml', code: 'paths:\n  /users/{id}:\n    get:\n      description: >\n        Prose you write once, for people.\n      responses:\n        "200": { $ref: "#/components/schemas/User" }' },
    to: { file: 'routes.ts', code: 'app.get("/users/:id", (req, res) => {\n  const id = Number(req.params.id)\n  if (!Number.isInteger(id)) return res.sendStatus(400)\n  res.json(findUser(id))   // nothing checks this matches the YAML\n})' },
    get: 'The YAML is the contract, and the routes and their validation are written separately by hand.',
    note: 'Good for docs with real prose and for designing the API before building it. The catch is drift: rename a field in code and the spec still promises the old one, with nothing to tell you. Fine while the API is small or frozen; risky once many people change routes.',
    links: [['OpenAPI: getting started', 'https://learn.openapis.org/']],
  },
  {
    id: 'spec-checked',
    title: 'Hand-written spec, checked',
    from: { file: 'openapi.yaml', code: '# same hand-written file\npaths:\n  /users/{id}:\n    get: ...' },
    to: { file: 'app.ts', code: 'import * as OpenApiValidator from "express-openapi-validator"\n\napp.use(OpenApiValidator.middleware({\n  apiSpec: "./openapi.yaml",\n  validateRequests: true,\n  validateResponses: true, // in tests: a mismatch fails CI\n}))' },
    get: 'Keep writing the YAML, but make the server or the test suite validate real requests and responses against it.',
    note: 'The cheap fix for an existing hand-written spec: no route rewrites, and drift turns into a failing test instead of wrong docs. Response validation costs time per request, so many teams turn it on in tests and staging only. The spec still has to be updated by hand; the check only tells you when you forgot.',
    links: [['express-openapi-validator', 'https://github.com/cdimascio/express-openapi-validator']],
  },
  {
    id: 'code-first-fastapi',
    title: 'Generated: FastAPI',
    from: { file: 'main.py', code: 'class User(BaseModel):\n    id: int\n    name: str\n\n@app.get("/users/{id}")\ndef get_user(id: int) -> User:\n    return find_user(id)' },
    to: { file: 'GET /openapi.json', code: '{ "paths": { "/users/{id}": { "get": {\n  "parameters": [{ "name": "id",\n    "schema": { "type": "integer" } }],\n  "responses": { "200": { "content": {\n    "application/json": { "schema":\n      { "$ref": "#/components/schemas/User" } } } } }\n} } } }', lang: 'json' },
    get: 'Type hints and Pydantic models are the contract: the same types validate input, serialize output and produce the spec, served at /openapi.json with docs at /docs.',
    note: 'The spec can’t drift, because it is read from the code that runs. Validation comes free from the same types. Long prose and examples are clumsier, written as docstrings and field descriptions, and the API is designed by writing code rather than a document.',
    links: [['FastAPI: first steps', 'https://fastapi.tiangolo.com/tutorial/first-steps/']],
  },
  {
    id: 'code-first-fastify',
    title: 'Generated: Fastify',
    from: { file: 'server.ts', code: 'await app.register(swagger, {\n  openapi: { info: { title: "Users", version: "1.0.0" } },\n}) // before the routes\n\napp.get("/users/:id", { schema: {\n  params: { type: "object",\n    properties: { id: { type: "integer" } } },\n  response: { 200: UserSchema },\n} }, (req) => findUser(req.params.id))' },
    to: { file: 'after app.ready()', code: 'app.swagger()              // the OpenAPI document\napp.swagger({ yaml: true }) // the same, as YAML', lang: 'typescript' },
    get: 'Each route declares a JSON Schema; Fastify validates requests and serializes responses with it, and @fastify/swagger collects the schemas into the spec.',
    note: 'The Node answer to FastAPI. In Express there is no built-in schema per route, so code-first means adding one yourself, usually Zod plus zod-to-openapi; on an existing API that is a rewrite of every route, which is why the checked hand-written spec is often the better move there.',
    links: [['@fastify/swagger', 'https://github.com/fastify/fastify-swagger'], ['zod-to-openapi', 'https://github.com/asteasolutions/zod-to-openapi']],
  },
]
