# 72-Day First-Principles & AI-Infused Full-Stack FDE Blueprint (`FINAL FROZEN v5.1`)

> [!IMPORTANT]
> **Status: FINAL FROZEN (`v5.1` — Locked Dec 17, 2026).** No daily lectures have been generated upfront.  
> This locked blueprint preserves `v5`'s winning chassis (**1 + 1 daily focus**, **Asymmetric TS/Python stack**, **Mon–Wed primitive → Thu–Fri AI feature**, **2 extraordinary deployed flagships + 4 CS-from-scratch labs**) with all **7 surgical refinements**: zero broken prerequisites, WebSockets restored from scratch, decompressed Week 6/10, 3 full days of FDE Customer Decomposition, practical FDE coding drills, skill-first outreach timing, and an explicit **Interactive Physics Lecture vs Code-First Lab** split.

---

## 1. Architecture of `v5.1`

```mermaid
flowchart LR
    subgraph DAILY["Every Weekday (~5.5-6 hrs · Zero Whiplash)"]
        C["Morning (75-90m)<br/>Coding Muscle Track<br/>Core DSA + Practical FDE Drills"]
        S["Core Block (3.5-4h)<br/>ONE Focused Daily Spine<br/>🎮 Interactive Lecture OR 🛠️ Code Lab"]
    end
    subgraph WEEK["Weekly Thematic Rhythm (6 Days + Sun Off)"]
        MW["Mon-Wed (D1-D3)<br/>First-Principles CS / FE / BE<br/>Derived ONCE, Deeply"]
        TF["Thu-Fri (D4-D5)<br/>AI-Infused Full-Stack Feature<br/>Built ON TOP of Mon-Wed"]
        SAT["Saturday (D6)<br/>1 Realistic Build / Deploy (3.5h)<br/>+ Boss Quiz + 1h Catch-Up Buffer"]
    end
    subgraph MILESTONES["Skill-First Milestones (No Premature Burn)"]
        M1["Wk 4 (D24): Resume & LinkedIn Locked"]
        M2["Wk 6 (D36): Flagship #1 Live (Hybrid RAG)"]
        M3["Wk 10 (D60): Flagship #2 Live (HITL MCP + CI Evals)<br/>Optional Warm Outreach Begins"]
    end
    MW --> TF --> SAT
    M1 --> M2 --> M3
```

### Locked Configuration (`v5.1`)
| Setting | Selection |
| :--- | :--- |
| **Daily Structure** | **1 + 1 Cohesive Model (~5.5–6 hrs/day, Mon–Sat · Sun 100% off):** 75–90m Morning Coding Track + **ONE** 3.5–4h Deep Spine. |
| **Asymmetric Production Stack** | **TypeScript** (`React`/`Next.js`, `Node`/`NestJS`, `Zod`) for FE & Web APIs + Angular/NestJS resume defense; **Python (`FastAPI` + `uv` + `Pydantic` v2)** strictly for PDF/RAG/Evals workers. |
| **Skill-First Runway** | Resume upgraded on **D24** and Flagship #1 live on **D36**, but Weeks 7–9 stay 100% distraction-free on mastery. Optional warm outreach & calibration loops begin **late Week 10 (D60+)** once both Flagships, Docker/K8s, Agents, Evals & Distributed Systems are complete. |
| **Portfolio Artifacts** | **2 Deployed Production Flagships** + **4 Crisp Zero-Framework CS Labs** (~80–120 lines each) + **Consistent Hashing Benchmark**. |

### Your 2 Deployed Production Flagships + 4 CS-From-Scratch Labs
- **Flagship #1 (Built Wks 3–6 · Deployed D36):** **Multi-Tenant Grounded Hybrid RAG Workspace** — React/Next.js Streaming SSE + Inline Citation UI, TS API (PKCE/RBAC Auth + Real Postgres Schema), Python `FastAPI` PDF/Table Ingestion Worker, Postgres (`pgvector` + BM25 RRF + Row-Level Security).
- **Flagship #2 (Built Wks 8–10 · Deployed D60):** **Containerized HITL Enterprise Ops Agent, Hardened MCP Gateway & CI Eval Dashboard** — Docker/K8s + Postgres Outbox + Durable Checkpointed Agent + Streamable-HTTP MCP Server w/ Per-User OAuth/RBAC & React Dry-Run Approval Inbox + OpenTelemetry + **Combinatorial AI Eval Runner, Calibrated LLM-Judge & GitHub Actions Prompt-Diff Gate** *(turns your 10-yr QE + DXC MCP + CCDV-F into an undeniable FDE weapon)*.
- **4 Zero-Framework CS Labs:** `MyPromise` & Microtask Scheduler (`D06`) · **Raw TCP HTTP/1.1 + RFC 6455 WebSocket & SSE Server** (`D12` — Playwright prerequisite!) · Mini-Signals + Mini-VDOM Diff Engine (`D30`) · Crash-Safe Bitcask Storage Engine (`D42`) *(+ 80-line Consistent Hashing Ring on `D57`)*.

---

## 2. Four Purpose-Built Daily Delivery Modes (Zero "Slider Procrastination")

Each day (`D01`–`D72`) is generated on demand in the exact format that maximizes real mastery:

1. **`🎮 Interactive Lecture` (30 Physics & Internals Days):** Full 5-stage gamified HTML5 Canvas/SVG experience — *(1) The Broken World prediction hook → (2) Interactive Visual Derivation Sandbox → (3) Micro-Quiz Unlock Gates → (4) Daily Coding Invariant Bridge → (5) 6-line Blank-Sheet Proof*.
2. **`🛠️ Code-First Lab` (23 Shipping & Integration Days):** Lean engineering lab brief straight in IDE + terminal — *(1) Failure/Spec Brief → (2) Architecture & Failing Acceptance Tests → (3) Hands-On Implementation & Verification → (4) Blank-Sheet Trade-Off Defense*.
3. **`🎯 FDE Decomp / Design` (6 Days — Week 11 + D69):** Ambiguous customer discovery prompt → scoping constraints → 2-week thin-slice MVP vs 3-month architecture → CISO/VP objection defense + 1-page ADR.
4. **`🏆 Boss Fight` (13 Days — 12 Saturdays + D71 Loop):** Focused 3.5h build/deploy/simulation + Blank-Sheet Boss Quiz + **1-hr built-in catch-up buffer**.

---

## 3. Complete Day 1 – Day 72 Master Syllabus (`FINAL FROZEN v5.1`)

### Phase 1: Physics of Computing, Networking, Crypto, SQL & First AI Primitives (Weeks 1–3 · Days 1–18)

#### Week 1 — Execution Physics: CPU, Memory, OS & Async Runtimes
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D01** | `🎮` | **CPU, Cache Lines, Stack & Heap**<br>*Why is scanning a contiguous array 20x faster than following pointers?* | Registers, L1/L2/L3 cache lines, spatial locality, RAM vs SSD latencies, Call Stack frames vs Heap, Virtual Memory basics | CPU-op Big-O intuition + Contiguous Array vs Linked List + **Two Pointers I** |
| **D02** | `🎮` | **Processes, Threads, Context Switching & Race Conditions**<br>*How does a 4-core CPU run 300 apps "at once", and why does shared RAM break?* | OS scheduler time slices, PCB, thread stack RAM cost, race conditions, mutexes & atomics | **Two Pointers II** (fast/slow pointers & in-place partitioning) |
| **D03** | `🎮` | **User/Kernel Space, Syscalls, FDs & Non-Blocking I/O**<br>*Why can't JS touch a NIC directly, and how does 1 thread watch 10K sockets?* | Privilege rings, syscalls (`read`/`write`/`socket`), FD table (`ulimit`), `epoll`/`kqueue` kernel readiness | **Sliding Window I** (fixed-size incremental add/remove window) |
| **D04** | `🎮` | **Node `libuv` Event Loop vs Python `asyncio` & the GIL**<br>*Why does 1 CPU-heavy loop stall a Node or FastAPI server?* | `libuv` phases, microtask starvation, Node Worker Threads ↔ Python `asyncio` loop & the sync-blocking GIL trap | **Sliding Window II** (variable-size shrink-until-valid invariant) |
| **D05** | `🛠️` | **TypeScript Type System & Dual-Stack Boundaries (`Zod` ↔ `Pydantic` v2 + `uv`)**<br>*Types vanish at runtime — how do TS & Python `FastAPI` service boundaries stay safe?* | Structural typing, generics, discriminated unions, `never` exhaustiveness, runtime schema parsing + **`uv`/FastAPI hello setup** | **Practical:** Build a typed async task queue with concurrency limit (TS) |
| **D06** | `🏆` | **WEEK 1 BOSS FIGHT · CS Lab #1: Build `MyPromise` & Microtask Scheduler**<br>*One focused build (~100 lines TS, zero native `Promise`) + Wk 1 Boss Quiz + 1h buffer.* | Promises/A+ `.then` chaining, microtask draining & error propagation from scratch | **Wk 1 Speed Drill:** 2 unseen Array / Sliding-Window problems |

#### Week 2 — Bare-Wire Networking, RFC 6455 WebSockets & Streaming AI Over HTTP
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D07** | `🎮` | **Bits on a Wire, IP Routing, NAT & DNS**<br>*How does a packet leave Chennai and find Frankfurt without any router knowing the world?* | Encapsulation (Ethernet→IP), CIDR/subnets, NAT, DNS chain (Recursive → Root → TLD → Auth) & TTL caching | **HashMap Internals** (hash functions, buckets, collisions, load factor) + Lookup Patterns |
| **D08** | `🎮` | **UDP & Deriving TCP Reliability + AIMD Congestion Control**<br>*The wire drops, duplicates & reorders pulses — how do we build a clean, fair stream?* | UDP simplicity, 3-way handshake, Seq/ACK, receive window, AIMD congestion feedback loop *(E&I lens!)*, TCP HoL blocking | **Frequency Maps** & Canonical Grouping Invariants |
| **D09** | `🎮` | **HTTP/1.1 (Chunked Transfer) → HTTP/2 → HTTP/3 (QUIC)**<br>*Why did HTTP/2 stall on packet loss, and why did HTTP/3 rebuild transport over UDP?* | Keep-alive, chunked transfer encoding, H2 binary frames/multiplexing/HPACK, TCP HoL stall & QUIC streams over UDP | **Prefix Sums** + Prefix Sum / HashMap Combo (subarray sum = K) |
| **D10** | `🎮` | **RFC 6455 WebSockets Wire Protocol & SSE vs WS**<br>*How do Playwright and trading UIs hold a full-duplex binary pipe over HTTP?* | HTTP `101` Upgrade (`Sec-WebSocket-Accept`), binary frame headers, XOR client masking, fragmentation, ping/pong & SSE comparison | **Stacks From Call Frames** (LIFO nesting & expression parsing) |
| **D11** | `🛠️` | **[AI 1] LLM APIs, BPE Tokens, Structured Outputs & SSE Streaming**<br>*How do you force 100% schema-valid JSON and stream tokens cleanly over HTTP?* | BPE edge cases, prompt-as-spec, `Zod`/`Pydantic` structured outputs w/ validation retries, `text/event-stream` (Node + FastAPI) & `AbortController` | **Queues, Deques** & Circular Stream Buffers |
| **D12** | `🏆` | **WEEK 2 BOSS FIGHT · CS Lab #2: Raw TCP HTTP/1.1 + WebSocket & SSE Server**<br>*Zero `http`/`ws` libs! Parse raw TCP bytes into HTTP routes, RFC 6455 WS frames & SSE + 1h buffer.* | Bare Node `net` server handling HTTP parsing, WS upgrade/unmasking/echo & chunked SSE streaming + Wk 2 Boss Quiz | **Wk 2 Speed Drill:** 2 unseen Hash / Prefix / Stack problems |

#### Week 3 — Cryptography, TLS 1.3, Enterprise Auth, Postgres SQL & MCP
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D13** | `🎮` | **Symmetric Crypto (AES-GCM), Hashes, HMAC & Diffie-Hellman (ECDHE)**<br>*Stop eavesdropping, tampering, DB password leaks & derive shared secrets over Eve's wire.* | XOR/ECB leak, AEAD (AES-GCM/ChaCha20), SHA-256 avalanche, Argon2 salts, modular trapdoor & ECDHE key exchange | **Monotonic Stack** (next-greater & streaming span invariants in `O(n)`) |
| **D14** | `🎮` | **Asymmetric Signatures, PKI/X.509 & Full TLS 1.3 (1-RTT) + mTLS**<br>*Defeat active Mallory MITM, protect past traffic via Forward Secrecy & fix corporate proxies.* | RSA/ECDSA signing, Root CA chains, SNI, ephemeral Forward Secrecy, TLS 1.3 1-RTT flights, `NODE_EXTRA_CA_CERTS` & live `openssl s_client` | **Practical:** 25-line BigInt Diffie-Hellman + constant-time HMAC webhook verifier |
| **D15** | `🎮` | **Enterprise Auth From Crypto: Sessions, JWT, OAuth2/OIDC (PKCE) & SAML/RBAC**<br>*When do cookies beat JWTs, how does Okta SSO work, and how do you enforce tenant RBAC?* | Stateful cookies vs signed JWTs, OAuth2 Auth Code + PKCE, rotating refresh tokens, SAML/OIDC SSO & tenant RBAC middleware | **Stack/Queue Mixed Patterns** (Min-Stack, nested decoder) |
| **D16** | `🛠️` | **Relational Schema Design & Practical Postgres SQL *(Flagship #1 DB Foundation)***<br>*Model multi-tenant enterprise data cleanly and query it without ORM N+1 traps.* | Docker Postgres setup, normalization vs `JSONB`, safe migrations, Joins, CTEs, Window Functions (`ROW_NUMBER`/`LAG`), cursor pagination & N+1 fixes | **Practical SQL Drill:** 5 real-world multi-table CTE & Window Function queries |
| **D17** | `🛠️` | **[AI 2] Tool Calling & MCP Protocol Internals (JSON-RPC + Auth)**<br>*How does an LLM safely trigger backend tools via MCP without becoming a Confused Deputy?* | Tool schemas, MCP JSON-RPC (`stdio` vs Streamable HTTP), read vs mutating gates & least-privilege scopes *(DXC Jenkins MCP link!)* | **Trees From DOM Physics** (N-ary/Binary memory layout + DFS) |
| **D18** | `🏆` | **WEEK 3 BOSS FIGHT · Flagship #1 Foundation (Real Postgres!)**<br>*Wire D15 Auth/RBAC + D16 Real Postgres Schema + D11 SSE + 1 typed tool call + 1h buffer.* | Zero-throwaway authenticated TS API backed by Docker Postgres, streaming SSE endpoint & schema-validated tool loop + Phase 1 Boss | **Phase 1 Capstone Drill:** 3 mixed Array / Hash / Stack problems |

---

### Phase 2: Frontend Systems, Browser Internals & High-Craft AI UIs (Weeks 4–5 · Days 19–30)

#### Week 4 — Browser Engine, React Core, Web Security & Streaming AI UX
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D19** | `🎮` | **Multi-Process Browser Architecture & Raw CDP Over WebSockets *(Playwright Core)***<br>*Why doesn't 1 crashing tab freeze Chrome, and how does Playwright drive Chromium?* | Browser/Renderer/Network/GPU processes, Site Isolation, IPC & driving headless Chrome directly via your D10/D12 raw WebSockets! | **Tree BFS via Queue** (level traversal, views, minimum depth) |
| **D20** | `🎮` | **Critical Rendering Path, CSS Layout Physics & Browser Event Loop (16.6ms)**<br>*Why does animating `top` stutter at 15fps while `transform` hits 60fps — and how do clicks route?* | DOM/CSSOM/Render Tree, Flexbox/Grid/Stacking basics, layout thrashing, GPU compositor, `rAF`/microtask starvation & Capture→Target→Bubble delegation | **Tree Path & Ancestor Invariants** (diameter, LCA, path sums) |
| **D21** | `🛠️` | **React Core Foundations *(Prerequisite to Streaming AI UI)***<br>*How do you write bug-free modern React state, effects, forms & strict TS components?* | `UI = f(state)`, Hooks mental model, `useEffect` stale-closure & race-condition hygiene, `useRef`, derived state, controlled forms & composition | **Tree Serialization** & Binary Search Trees (BST invariants) |
| **D22** | `🎮` | **Web Security From Attack Models: SOP, CORS, XSS, CSRF & CSP**<br>*Why does `curl` pass while browser `fetch()` fails CORS, and what breaks `localStorage` vs cookies?* | Ambient cookie authority, origin tuple, Preflight `OPTIONS`, Stored/DOM XSS, CSRF + `SameSite`, CSP & `HttpOnly` BFF auth pattern | **Binary Search I** (boundary invariants, zero off-by-one bugs) |
| **D23** | `🛠️` | **[AI 3] High-Craft Streaming AI & Tool-Progress UI in React**<br>*Stream 60 tokens/sec + live tool cards + cancellation cleanly into D18's live API.* | Buffered SSE rendering, `useEffect` cleanup + `AbortController` stop button, live tool-progress cards, keyboard UX & error recovery | **Binary Search II** (monotonic predicate search on answer space) |
| **D24** | `🏆` | **WEEK 4 BOSS FIGHT + MILESTONE #1 · Flamegraph Surgery + Resume Overhaul!**<br>*Fix a live layout-thrashing page in Chrome DevTools (2h) + Lock upgraded Resume & LinkedIn (2.5h) + 1h buffer.* | (1) Live Core Web Vitals / reflow fix; (2) Rebrand to **Senior Full-Stack & AI Engineer** (3 yrs DXC, 6 enterprise domains, QE→Evals, MCP) | **Wk 4 Speed Drill:** 2 unseen Tree / Binary-Search problems |

#### Week 5 — V8 Internals, React Fiber vs Angular Signals & Modern Fullstack FE
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D25** | `🎮` | **V8 Internals: Ignition, TurboFan JIT, Hidden Classes & Garbage Collection**<br>*JS is dynamically typed — how does V8 run near C++ speed, and what leaks RAM in SPAs?* | AST → Bytecode → JIT profiling/deopt, Hidden Classes (Shapes), Inline Caches, Generational GC (Scavenger vs Mark-Sweep) & detached DOM leaks | **Heaps / Priority Queues From Scratch** (flat-array binary heap) |
| **D26** | `🎮` | **React Internals: VDOM Reconciliation (`O(n^3)`→`O(n)`) & Fiber Architecture**<br>*How does React diff trees in `O(n)`, and why did Fiber replace recursion with a linked list?* | Type + `key` heuristics, why index keys corrupt state, interruptible Fiber work loop yielding to browser, double buffering & priority lanes | **Heap Patterns** (Top-K, K-way merge, two-heap running median) |
| **D27** | `🎮` | **Angular Internals (`Zone.js` → Signals) & NestJS Defense *(DXC Resume Edge)***<br>*How did Angular update without `setState`, why are Signals `O(1)`, and how does NestJS DI run?* | Zone.js monkey-patching, `OnPush`, Signal reactive DAG vs React Fiber, NestJS IoC/DI container graph & onion middleware pipeline | **Tries / Prefix Trees** (shared prefix, autocomplete, wildcards) |
| **D28** | `🛠️` | **Production Next.js/React: SSR, Hydration, HTTP Caching & TanStack Query**<br>*Why do SPAs waterfall, what is the SSR hydration gap, and how do CDN/ETag & TanStack align?* | CSR/SSR/Streaming Suspense, Server vs Client Components, `Cache-Control`/`ETag`/304, SWR & TanStack Query optimistic mutations | **Practical:** Live React + Flaky API build (debounce, cancel, retry & cache) |
| **D29** | `🛠️` | **[AI 4] 60fps Virtualized Grids & Flagship #1 Citation Viewer UI**<br>*Render 100K rows / 500 ticks/sec AND inline clickable AI citations `[1]` at locked 60fps.* | `rAF` frame batching, DOM list virtualization, clickable source-chunk previews, conflict UX & *"insufficient evidence"* abstention states | **Binary Search** on Rotated / 2D / Peak Spaces |
| **D30** | `🏆` | **WEEK 5 BOSS FIGHT · CS Lab #3: Build Mini-Signals + Mini-VDOM Diff (~120 Lines TS)**<br>*One focused build implementing BOTH reactivity engines from zero deps + Wk 5 Boss + 1h buffer.* | Zero-lib `signal/computed/effect` reactive DAG + minimal `h()/patch()` DOM reconciler | **Timed Mock Coding Round #1 (45m):** 2 unseen Tree/Heap/BS problems |

---

### Phase 3: Postgres Storage Internals, Hybrid RAG, Backend Resilience & Cloud Infra (Weeks 6–8 · Days 31–48)

#### Week 6 — Postgres Internals, Decompressed Hybrid RAG & Deploying Flagship #1
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D31** | `🎮` | **Disk Physics, Page Cache, Crash Recovery (WAL) & LSM-Trees Overview**<br>*Power cuts mid-write — how does Postgres stay uncorrupted, and when do LSM-Trees beat B+ Trees?* | Sequential vs random I/O, OS page cache, `fsync`, append-only WAL redo/undo, MemTable/SSTable compaction & Bloom filter trade-offs | **Graphs I:** Adjacency list vs matrix, BFS & multi-source BFS |
| **D32** | `🎮` | **B+ Trees, Composite/Covering/GIN Indexes & Live `EXPLAIN (ANALYZE, BUFFERS)`**<br>*Why do DBs use 8KB B+ Tree pages, and why didn't `(status, created_at)` speed up `created_at > ...`?* | Branching factor `O(log_B N)`, leftmost-prefix order, Covering/GIN scans, join algorithms + **seed 1M Postgres rows & tune 5 slow queries live** | **Graphs II:** DFS, connected components & 3-color cycle detection |
| **D33** | `🛠️` | **[AI 5] Embeddings, Ugly PDF/Table Parsing & Chunking Worker (`FastAPI` + `uv`)**<br>*Why do naive 500-char splits ruin enterprise PDFs, and how do you ingest documents idempotently?* | Cosine/dot geometry, layout-aware PDF/table parsing, parent-child chunking & content-hash dedup in your D05 `FastAPI` worker | **Practical:** Implement a Bit-Array Bloom Filter + Hierarchical Document Chunker |
| **D34** | `🎮` | **[AI 6] HNSW Vector Internals, `pgvector` + BM25 Hybrid Search & Reranking**<br>*How do HNSW graphs search 10M vectors in 10ms, and why does Hybrid BM25 + Vector crush pure vector?* | Curse of dimensionality, HNSW multi-layer navigable graphs, Postgres `tsvector` + `pgvector` via RRF & cross-encoder reranking | **Topological Sort** (Kahn's BFS & DFS — dependency graphs) |
| **D35** | `🛠️` | **[AI 7] Multi-Tenant RAG Security via Postgres RLS & Flagship #1 Integration**<br>*Guarantee Tenant A's RAG search NEVER leaks Tenant B's docs — enforced inside Postgres itself.* | Postgres Row-Level Security (RLS) policies, pre-filter ACLs, grounded citation prompts & full FE (D23/D29) ↔ API (D18) ↔ Worker (D33) wiring | **Union-Find / DSU** (path compression + union by rank) |
| **D36** | `🏆` | **WEEK 6 BOSS FIGHT + MILESTONE #2 · Deploy Flagship #1 Live!**<br>*Clean deploy of Multi-Tenant Grounded Hybrid RAG App + Architecture README + 3-min Loom + 1h buffer.* | Live deployed **Next.js + TS API + FastAPI Worker + Postgres (`pgvector`/BM25/RLS)** with verified inline citations | **Wk 6 Speed Drill:** 2 unseen Graph problems |

#### Week 7 — Transactions, MVCC, Resilient APIs & Storage-Engine CS Lab
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D37** | `🎮` | **ACID Decoded, Concurrency Anomalies & Postgres MVCC (`xmin`/`xmax`)**<br>*Two transactions debit the last \$100 at once — what breaks, and why don't readers block writers?* | Dirty/Phantom/Lost Update/Write Skew, Isolation levels, MVCC tuple snapshots (`xmin`/`xmax`) & `VACUUM` bloat | **Weighted Shortest Paths** (Dijkstra via Min-Heap) |
| **D38** | `🛠️` | **Pessimistic Locking, Deadlocks & Optimistic Concurrency (Live Two-Terminal `psql` Lab)**<br>*When do you pick `SELECT FOR UPDATE` vs a `version` column — and how do deadlocks happen?* | Hands-on Docker Postgres lab: intentionally trigger Lost Update & Deadlock in two `psql` shells, inspect `pg_locks` & fix both | **Backtracking I** (decision tree: choose → explore → undo) |
| **D39** | `🎮` | **Backend Concurrency, Reverse Proxies, Pooling & API Protocols**<br>*Why put Nginx/Envoy + `PgBouncer` in front of Node/FastAPI, and when do GraphQL/gRPC beat REST?* | Thread-per-req vs Event Loop, L4/L7 proxies, keep-alive pools, `SIGTERM` graceful drain, GraphQL `DataLoader` & gRPC Protobuf | **Backtracking II** (combinatorial pruning — FourKites DNA!) |
| **D40** | `🛠️` | **Resilience: Idempotency, Backoff+Jitter, Circuit Breakers & Rate Limits**<br>*A payment or ERP sync times out — did it run, and why do naive retries trigger cascading outages?* | Idempotency keys, exponential backoff + full jitter, half-open Circuit Breakers, Token Bucket & Redis Lua Sliding Window | **Practical:** Build a Token Bucket + Sliding-Window Rate Limiter |
| **D41** | `🛠️` | **[AI 8] Production LLM Ops: Cost/Latency Math, Routing & Fallbacks**<br>*Survive `429` provider bursts and cut LLM spend 70% without degrading answer accuracy.* | TTFT vs TPOT math, prompt caching, fast-vs-frontier model routing, per-tenant TPM Redis limiters & usage telemetry in Postgres | **Dynamic Programming I** (DAG subproblems → memo → 1D tabulation) |
| **D42** | `🏆` | **WEEK 7 BOSS FIGHT · CS Lab #4: 100-Line Crash-Safe Bitcask KV DB (Node)**<br>*One focused build from DDIA Ch. 3 (append log + byte-offset index + crash recovery + compaction) + 1h buffer.* | Real persistent key-value storage engine proving WAL, disk byte offsets, recovery replay & log compaction | **Timed Mock Coding Round #2 (45m):** 1 Graph/Backtracking + 1 Practical |

#### Week 8 — Async Messaging, Containers (Docker/K8s) & Full-Stack Observability
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D43** | `🎮` | **Message Brokers From First Principles: Queues (RabbitMQ/SQS) vs Logs (Kafka)**<br>*Why did LinkedIn build an immutable partitioned log when push queues already worked?* | Push-and-delete queue vs partitioned append-only log, consumer groups, offset commits, zero-copy `sendfile` & event replay | **Dynamic Programming II** (2D Grid & String DP — Edit Distance / LCS) |
| **D44** | `🛠️` | **Delivery Guarantees, Idempotent Consumers, Transactional Outbox & Messy ETL**<br>*Why is "Exactly-Once Delivery" impossible across a network — and how does Outbox fix dual-writes?* | At-least-once duplicates, DB+Queue dual-write bug, Transactional Outbox + CDC, DLQs & messy customer ERP/CSV reconciliation | **Practical:** Messy CSV/JSON schema reconciliation & idempotent deduplicator |
| **D45** | `🎮` | **Linux Containers & Docker Internals From Scratch**<br>*A container is NOT a VM — which 3 Linux kernel primitives create the illusion of an isolated box?* | Namespaces (`PID`/`NET`/`MNT`), `cgroups`/OOMKiller, OverlayFS union layers, lean multi-stage Next.js/TS & `uv` Python Dockerfiles | **Dynamic Programming III** (State-Machine & Sequence DP: cooldown, LIS) |
| **D46** | `🎮` | **Kubernetes Control Loop & Production Triage**<br>*Why is K8s reconciliation the exact same mental model as React (`desired -> diff -> reconcile`)?* | Control plane + `etcd`, Pods/Deployments/Services/Ingress, Liveness vs Readiness probes, HPA & debugging `CrashLoopBackOff`/OOMKills | **Intervals First Principles** (sorting to expose merge/overlap invariants) |
| **D47** | `🛠️` | **[AI 9] End-to-End Full-Stack & AI Observability (OpenTelemetry)**<br>*A user says "the AI was slow and wrong" — trace 1 click from React → API → Worker → DB → LLM.* | W3C `traceparent` propagation, RED/USE metrics, structured logs & OTel GenAI spans (prompt, retrieval, tool latency & cost) | **Practical:** Concurrency-limited paginated API syncer w/ checkpoints & retries |
| **D48** | `🏆` | **WEEK 8 BOSS FIGHT · Flagship #2 Foundation: Containerized Outbox + OTel Stack**<br>*Spin up Docker/local-K8s stack (React + TS API + FastAPI Worker + Postgres Outbox + Redis + OTel) & chaos-test it.* | Kill worker mid-job and prove zero lost/duplicate tasks with full OTel trace visibility + Wk 8 Boss + 1h buffer | **Wk 8 Speed Drill:** 2 unseen DP / Interval problems |

---

### Phase 4: Stateful Agents, AI Evals Superpower, Distributed Systems & FDE Mastery (Weeks 9–12 · Days 49–72)

#### Week 9 — Deep LLM Physics, Durable HITL Agents & Hardened Enterprise MCP
| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D49** | `🎮` | **[AI 10] Deep LLM Physics: Attention, Prefill vs Decode & KV-Cache Math**<br>*Why does long context explode VRAM, and why is token generation memory-bandwidth bound?* | Self-attention intuition, Prefill (compute) vs Decode (bandwidth), KV-cache VRAM sizing, quantization & VPC/vLLM vs managed APIs | **Greedy Algorithms** (exchange-argument proofs & counterexamples) |
| **D50** | `🛠️` | **[AI 11] Agent State Machines & Durable Pause/Resume Execution**<br>*Why do unbounded ReAct loops fail, and how does an agent pause 4 hours awaiting human approval?* | Explicit Postgres-backed state graphs, idempotent step keys, context compaction, loop budgets & Saga compensating rollbacks | **Design Data Structures** (LRU Cache = HashMap + DLL; LFU; Time-KV) |
| **D51** | `🛠️` | **[AI 12] Hardened Enterprise MCP Gateway & Prompt-Injection Defense**<br>*Stop a poisoned Jira ticket from tricking your agent into deploying to prod.* | Streamable-HTTP MCP, per-user OAuth token delegation (no god-keys!), indirect prompt injection, read/write policy gates & audit logs | **Practical:** In-Memory Transactional KV Store (`BEGIN`/`COMMIT`/`ROLLBACK`) |
| **D52** | `🛠️` | **[AI 13] HITL Dry-Run Approval Inbox & Replay UI (React + SSE)**<br>*Build agent UX that cautious enterprise teams actually trust in production.* | Dry-run diff previews (*Approve / Edit / Reject*), concurrent-approver guard (2 humans clicking at once!), live trace & replay drawer | **Practical:** JSON-RPC 2.0 request multiplexer w/ timeouts & cancellation |
| **D53** | `🎮` | **[AI 14] Agent Memory & Multi-Agent Reliability Math**<br>*When does 1 well-tooled state machine beat a 5-agent swarm (latency & error-compounding math)?* | Thread state vs episodic Postgres memory, reliability math (\(0.9^5 = 59\%\)) & Progressive Autonomy (Shadow → Copilot → HITL → Auto) | **Practical Debugging Kata #1:** Fix a broken multi-service Docker repo (race + N+1) |
| **D54** | `🏆` | **WEEK 9 BOSS FIGHT · Flagship #2 Part 1: Durable HITL Ops Agent + Hardened MCP**<br>*Wire D48's containerized backbone to your Streamable-HTTP MCP server, durable agent & React Inbox.* | End-to-end working HITL Ops Agent pausing for dry-run approval and executing safely with OTel traces + 1h buffer | **Timed Mock Coding Round #3 (45m):** 1 Design-DS/Greedy + 1 Practical |

#### Week 10 — Distributed Systems First Principles + Your QE → AI Evals Superpower
> [!TIP]
> **Optional Outreach Starts Only After D60:** Once Flagship #2 ships with CI Evals on Day 60, every single core pillar (CS, FE, Postgres, Docker/K8s, RAG, Agents, MCP, Evals, Distributed Systems) is locked in—so you enter any remote FDE screen fully armed.

| Day | Mode | Core First-Principles Spine (~3.5–4 hrs) | Key Primitives Derived | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D55** | `🎮` | **Distributed Physics: Partial Failures, Clocks, Leases & Fencing Tokens**<br>*Why can't two servers compare `Date.now()`, and why do Redis locks fail under GC pauses?* | 8 Fallacies, NTP skew, wall vs monotonic clocks, Lamport logical clocks & monotonic fencing tokens | **Blind Pattern Set #1:** 2 unseen Mixed Mediums (Arrays/Hash/Trees) |
| **D56** | `🎮` | **Replication, Stale Reads & Dynamo Quorums (\(W + R > N\))**<br>*Why did a user's brand-new update vanish right after hitting refresh?* | Single-leader vs multi-leader, replication lag, Read-Your-Own-Writes (FE + BE fixes), Split Brain, Leaderless Quorums & anti-entropy | **Blind Pattern Set #2:** 2 unseen Mixed Mediums (Graphs/Heaps) |
| **D57** | `🎮` | **Sharding, Consistent Hashing (+ 80-Line Lab), CAP/PACELC & Raft Consensus**<br>*Why does `hash(k) % N` wreck resharding, why do cache stampedes melt DBs, and how do 5 nodes elect 1 leader?* | Consistent Hashing Ring + virtual nodes *(80-line TS 100K-key benchmark built in-session!)*, Cache Stampedes (`singleflight`), CAP/PACELC & Raft | **Blind Pattern Set #3:** 2 unseen Mixed Mediums (BS/Intervals/Window) |
| **D58** | `🛠️` | **[AI 15 — YOUR QE SUPERPOWER] AI Evals I: Golden Datasets & Deterministic/Retrieval Graders**<br>*Turn 10 years of SDET & combinatorial engine DNA into bullet-proof AI reliability.* | Error taxonomy, golden datasets from real failures, tool/schema accuracy & Retrieval Recall@K / MRR / NDCG | **Practical:** Combinatorial Eval Scenario Runner *(FourKites DNA!)* + Recall@K/MRR |
| **D59** | `🛠️` | **[AI 16] AI Evals II: Calibrated LLM-as-Judge, Red-Teaming & CI Gates**<br>*Prove an LLM judge agrees with humans (Kappa) and block prompt regressions on every PR.* | Tight binary rubrics, human-judge agreement, faithfulness scoring, prompt-injection & ACL-leakage red-team suites + React Prompt-Diff UI | **Timed Mock Coding Round #4 (45m):** 2 unseen Mediums out loud |
| **D60** | `🏆` | **WEEK 10 BOSS FIGHT + MILESTONE #3 · Deploy Flagship #2 Complete w/ CI Eval Gate!**<br>*Wire your Combinatorial Eval Runner, Red-Team suite & React Diff Dashboard into GitHub Actions + deploy.* | Live deployed **Flagship #2 (HITL Agent + Hardened MCP + OTel + CI Evals)** + README + 3-min Loom demo + 1h buffer | **Blind Pattern Set #4:** 1 Hard / 1 Medium |

#### Week 11 — FDE Customer Decomposition ("Decomp") & Vertical System Design
| Day | Mode | Core FDE Decomposition / System Design Spine (~3.5–4 hrs) | End-to-End Scope (Discovery + Fullstack + AI + Trade-Offs) | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D61** | `🎯` | **[FDE Decomp 1] Discovery Framework + Supply Chain Delay Ops *(FourKites DNA)***<br>*Turn a vague 2-sentence VP pain across SAP, carrier PDFs & email into a 2-week MVP + 3-month architecture.* | Discovery questions → ops bottleneck → dirty data/ERP constraints → 2-week thin-slice React MVP vs v2 platform + 1-page ADR | **Blind Pattern Set #5:** 2 unseen Mixed Mediums |
| **D62** | `🎯` | **[Design 1] Capital Markets Live Price & Order Feed + Distributed Rate Limiter *(DXC Luxoft)***<br>*Fan out sub-second ticks to 100K connected screens without dropping frames or order.* | Capacity math, Redis Lua limits, WebSocket gateway fleet, symbol-partitioned Kafka, backpressure shedding & 60fps virtualized React grid | **Practical Debugging Kata #2:** Triage broken multi-service Docker repo (deadlock + stale read + WS drop) |
| **D63** | `🎯` | **[FDE Decomp 2] Regulated Healthcare Ops AI (VP Velocity vs CISO Security)**<br>*VP wants an agent live in 3 weeks; CISO says "zero PHI leaves our VPC" — land the winning architecture.* | Private VPC endpoints, mTLS, zero-retention guarantees, audit logs, Progressive Autonomy rollout (Shadow → HITL → Auto) & CISO defense | **Timed Mock Coding Round #5 (45m):** Practical FDE Fullstack Build from an ambiguous spec |
| **D64** | `🎯` | **[Design 2] Auto-Scaling Test/Eval Platform + Multi-Tenant Webhook Hub *(Humanitec/FourKites)***<br>*Orchestrate 50K parallel tests/evals on ephemeral K8s + deliver webhooks to flaky endpoints reliably.* | Combinatorial job sharding, dynamic K8s workers, blob artifacts, per-tenant webhook queues, HMAC signing, backoff+jitter, DLQ & breakers | **Blind Pattern Set #6:** 1 Hard / 1 Medium |
| **D65** | `🎯` | **[FDE Decomp 3 + Design 3] Enterprise AI/MCP Gateway + Supply Chain GPS Ingestion *(DXC MCP + CCDV-F)***<br>*Scope an enterprise-wide agent/MCP gateway AND design write-heavy spatial geofencing.* | MCP tool registry, OAuth/RBAC sandboxing, durable HITL jobs, SSE streaming, token caps, eval gates + LSM/Geohash spatial alerting | **Timed Mock Coding Round #6 (45m):** Realistic remote mixed algo + practical screen |
| **D66** | `🏆` | **WEEK 11 BOSS FIGHT · 60-Min Unseen FDE Decomposition + Vertical Design Simulation**<br>*Blank-sheet 60m unseen scoping + verbal CISO/VP defense + 1-page ADR + 1h buffer.* | Realistic senior/staff FDE pressure test synthesizing Phases 1–4 | Re-solve top 4 hardest missed DSA/practical problems |

#### Week 12 — Proof-of-Work, Technical Writing, Full-Loop Simulations & Launch
| Day | Mode | Focus & Deliverable (~3.5–4 hrs) | Concrete Output | Morning Coding Track (~75–90 mins) |
| :---: | :---: | :--- | :--- | :--- |
| **D67** | `🛠️` | **Proof-of-Work Audit (4 Zero-Framework CS Labs + 2 Live Flagships)** | Verify every live URL, Mermaid diagram, README & 3-min Loom demo passes a 90-second remote hiring-manager scan | **Timed Mock Coding Round #7 (45m):** Concurrency-limited priority async job queue |
| **D68** | `🛠️` | **Publish 1 Standout Medium Essay + Scope 1 Playwright/MCP OSS PR** | Turn your WebSockets/CDP or QE→AI Evals depth into public engineering signal | High-frequency weak-spot refresher (2 targeted problems) |
| **D69** | `🎯` | **Senior/Staff FDE Behavioral & Architecture Defense Calibration** | Lock 8 quantified STAR stories (DXC Luxoft, Humanitec, FourKites, WeInvest) + final resume metrics pass | **Practical:** Build an idempotent async worker pool w/ graceful `SIGTERM` drain |
| **D70** | `🛠️` | **Targeted Gap Surgery & Early Screen Debrief** | Drill your weakest 2–3 tracker nodes & review real feedback from any early practice loops | **Timed Mock Coding Round #8 (45m):** Full remote coding screen (algo + live debugging) |
| **D71** | `🏆` | **Full-Loop Simulation #1 (Coding + "Peel-the-Onion" First-Principles Deep Dive)** | 45m Coding + 45m vertical grill (*"Trace a browser click through TLS, React, API, Postgres WAL/MVCC, and back"*) | Post-mock debrief & clean re-implementation |
| **D72** | `🏆` | **FINAL BOSS FIGHT · Full-Loop Simulation #2 (FDE Decomp + Vertical Design) & 72-Day Audit** | Final realistic full loop + complete 72-day mastery ledger sign-off! | **Complete!** |

---

## 4. Final Freeze Record (`v5.1`)

- **Frozen Status:** **FINAL FROZEN (`v5.1`)** — Locked December 17, 2026.
- **Synced Artifacts:**
  - Machine-Readable Syllabus: `docs/curriculum.v5.1.json`
  - Versioned OpenBot Repo: `https://github.com/vignesh-thangaraj/first-principles-learning-lab`
