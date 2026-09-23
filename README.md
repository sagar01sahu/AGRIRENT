[agrirent-system-architecture.md](https://github.com/user-attachments/files/29942545/agrirent-system-architecture.md)
# AgriRent — Detailed System Architecture
*("AgriRent" is a placeholder working name, not a final product name.)*

## 1. System overview

A microservices-based platform where farmers rent farm equipment/services (drone spraying, tractor, harvester, soil testing, irrigation kits) from vendors matched by geographic zone, receive personalized weather and crop advisory, ask questions in a real-time farmer community (with verified agricultural experts), and chat with an AI assistant that already knows their farm, orders, and history.

**Roles**
| Role | Access |
|---|---|
| Admin | Configure products, pricing, zones, approve vendors/experts, view analytics |
| Vendor | Accept/reject jobs in their zone, manage equipment & availability, track earnings |
| Farmer (Customer) | Book services, track orders, get advisory, use community & AI chat |
| Agri-Expert | Verified community role, answers farmer questions with elevated trust |

**Product catalog (v1)**
| Product | Pricing model |
|---|---|
| Drone spraying (pesticide/water) | ₹/hour, auto-duration from acreage |
| Tractor + tiller (land prep) | ₹/hour or ₹/acre |
| Combine harvester rental | ₹/acre, requires advance booking (seasonal demand spikes) |
| Soil testing & nutrient analysis | Flat fee per sample |
| Drip/sprinkler irrigation kit rental | ₹/day or ₹/acre setup + daily rate |

## 2. Architecture principles

- **One responsibility per service** — each microservice owns one business capability and its own data.
- **Database-per-service** (logically at minimum — separate schema per service, even if hosted on one MySQL instance to start).
- **Async-first for cross-service effects.** Anything that isn't a direct request/response (e.g. "order completed, now settle payment") goes through Kafka events, not a synchronous call chain.
- **Stateless services.** No session state in the services themselves — identity travels in the JWT.
- **Single entry point.** React never calls a microservice directly; everything goes through the API Gateway.

## 3. Layer 1 — Client (React)

**Sub-applications** (can be one codebase with role-based routing, or split later):
- **Farmer app** — browse products, book, track order status live, weather/crop dashboard, community, AI chat
- **Vendor app** — job queue, accept/reject, job detail (farmer contact + land info revealed only after accept), availability calendar, earnings
- **Admin console** — product/pricing configuration, zone-village mapping, vendor/expert approval, analytics dashboards

**Key frontend concerns**
- **Server state**: React Query (or RTK Query) for API data; Context or Redux for auth/session state only
- **Real-time**: WebSocket client (STOMP/SockJS or socket.io) for order-status push, community live feed, AI chat streaming
- **i18n & accessibility**: multi-language UI (Hindi/regional languages) and voice input for chat/community from day one — your core users are farmers, not developers
- **Routing guards**: role read from JWT claims determines which app/routes are reachable

## 4. Layer 2 — API Gateway

Built on Spring Cloud Gateway. Responsibilities:
- **JWT validation** (signature + expiry) on every request before it's forwarded
- **Role-based route filtering** — e.g. `/admin/**` reachable only with `ADMIN` claim
- **Rate limiting** per user/IP — matters most for the AI chat endpoint, since every call costs money upstream
- **Correlation ID injection** for request tracing across services
- **Circuit breaking** (Resilience4j) so one unhealthy service degrades gracefully instead of cascading

## 5. Layer 3 — Platform / cross-cutting services

- **Service registry** (Eureka or Consul) — services find each other by name, not hardcoded IPs
- **Config server** — centralized, environment-specific config: pricing defaults, API keys, feature flags
- **Distributed tracing** (Zipkin/Sleuth) — optional early, valuable once a single farmer action touches 4-5 services and something breaks

## 6. Layer 4 — Microservices

### 6.1 Auth Service
**Purpose**: identity and token issuance for all roles.

**Features**
- Registration — phone + OTP as primary method (more reliable than email for this user base), email/password as secondary
- Login, JWT access token + refresh token issuance
- Password/OTP reset flow
- Role assignment (admin promotes a farmer to vendor, or approves an expert)

**Core data**
| Entity | Key fields |
|---|---|
| User | id, phone, email, password_hash, role, created_at |
| RefreshToken | id, user_id, token, expires_at |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /auth/register` | Create account |
| `POST /auth/otp/verify` | Verify phone OTP |
| `POST /auth/login` | Issue access + refresh token |
| `POST /auth/refresh` | Rotate access token |
| `POST /auth/logout` | Revoke refresh token |

### 6.2 Zone Service
**Purpose**: geographic grouping of villages for vendor matching.

**Features**
- Zone CRUD (admin) — 2-3 villages per zone
- Village-to-zone mapping
- Lookup zone by village name or pincode (consumed by Order Service and Advisory Service)

**Core data**
| Entity | Key fields |
|---|---|
| Zone | id, name |
| Village | id, name, pincode, zone_id |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `GET /zones` | List zones |
| `POST /zones` | Create zone (admin) |
| `GET /zones/lookup?pincode=` | Resolve pincode → zone |

### 6.3 Vendor Service
**Purpose**: vendor identity, equipment inventory, and availability.

**Features**
- Vendor onboarding + admin KYC approval before going live
- Equipment inventory per vendor (a vendor may not carry every product)
- Availability calendar management
- Rating aggregation, fed by completed orders

**Core data**
| Entity | Key fields |
|---|---|
| Vendor | id, user_id, zone_id, status |
| VendorEquipment | vendor_id, product_id |
| VendorAvailability | vendor_id, date, slot, is_free |
| VendorRating | vendor_id, avg_rating, review_count |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /vendors/onboard` | Vendor registration |
| `PATCH /vendors/{id}/approve` | Admin KYC approval |
| `GET /vendors/available?zone=&product=&slot=` | Matching query used by Order Service |
| `POST /vendors/{id}/equipment` | Add equipment to inventory |

### 6.4 Catalog Service
**Purpose**: product definitions and admin-configurable pricing.

**Features**
- Product CRUD — admin only
- Pricing rule per product: rate (₹/hour or ₹/acre), throughput (acres/hour), minimum advance-booking lead time
- Price/duration estimator, called by Order Service before an order is confirmed

**Core data**
| Entity | Key fields |
|---|---|
| Product | id, name, pricing_model, rate, throughput_per_hour, min_lead_days |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `GET /products` | List active products |
| `POST /products` | Create/update product (admin) |
| `POST /products/{id}/estimate` | `{acres}` → `{duration, price}` |

### 6.5 Order Service
**Purpose**: order lifecycle and vendor matching.

**Features**
- Order creation from farmer request (product, land size, slot)
- Calls Catalog Service for price/duration estimate
- Vendor matching — queries Zone + Vendor services, filters by equipment + availability
- State machine: `PENDING → MATCHED → ASSIGNED → IN_PROGRESS → COMPLETED → CLOSED` (+ `CANCELLED` from any pre-`IN_PROGRESS` state)
- Emits `ORDER_CREATED`, `ORDER_ASSIGNED`, `ORDER_COMPLETED` events to Kafka

**Core data**
| Entity | Key fields |
|---|---|
| Order | id, farmer_id, vendor_id, product_id, land_size, slot, status, price, duration |
| OrderStatusHistory | order_id, status, timestamp |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /orders` | Create order |
| `GET /orders/{id}` | Order detail + status |
| `PATCH /orders/{id}/accept` | Vendor accepts |
| `PATCH /orders/{id}/complete` | Vendor marks job done |
| `GET /orders?farmer_id=` | Farmer's order history |

### 6.6 Payment Service
**Purpose**: invoicing, payment capture, vendor payout. Kept separate from Order Service deliberately — different failure domain, different data sensitivity.

**Features**
- Listens for `ORDER_COMPLETED` → generates invoice
- Payment capture via gateway (Razorpay/PhonePe/UPI are the practical choices here)
- Commission split calculation and vendor payout queueing (batched, not instant, to simplify reconciliation)
- Refund processing on cancellation

**Core data**
| Entity | Key fields |
|---|---|
| Payment | id, order_id, amount, platform_fee, vendor_payout, status |
| Payout | id, vendor_id, amount, batch_date, status |
| Refund | id, order_id, amount, reason |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /payments/capture` | Capture payment for an order |
| `GET /payments/{order_id}` | Payment status |
| `POST /payments/{id}/refund` | Issue refund |
| `GET /payouts?vendor_id=` | Vendor payout history |

### 6.7 Weather & Crop Advisory Service (Python / FastAPI)
**Purpose**: personalized weather and crop guidance — the one service that isn't Java, by design.

**Features**
- Fetch weather forecast by zone coordinates (external weather API)
- Crop recommendation — rule-based initially (season + region + soil), upgradeable to a trained model later
- Ingests soil-test results from completed soil-testing orders to refine recommendations
- Scheduled push (weekly/seasonal) via Notification Service; also time-sensitive alerts ("rain expected, delay spraying")

**Core data**
| Entity | Key fields |
|---|---|
| AdvisoryLog | id, farmer_id, zone_id, weather_snapshot, recommendation, created_at |
| SoilTestResult | id, farmer_id, order_id, ph, nutrients_json |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `GET /advisory/{farmer_id}` | Latest advisory for a farmer |
| `POST /advisory/soil-result` | Internal — Order Service posts soil-test results here on completion |

### 6.8 Community Service
**Purpose**: real-time farmer forum.

**Features**
- Post creation with crop/category tags
- Threaded comments, live-updated via WebSocket
- Upvote, mark-as-resolved
- Agri-Expert verification badge (admin-approved) for elevated trust on answers

**Core data**
| Entity | Key fields |
|---|---|
| Post | id, farmer_id, title, body, tags, created_at |
| Comment | id, post_id, author_id, author_role, body, created_at |
| Vote | post_id, user_id |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /community/posts` | Create post |
| `GET /community/posts?tag=` | Browse/filter posts |
| `POST /community/posts/{id}/comments` | Reply |
| `WS /community/ws` | Live feed subscription |

### 6.9 Notification Service
**Purpose**: outbound communication across channels. Internal-facing — no significant public API beyond device registration.

**Features**
- Push/SMS/email dispatch
- Event-triggered: order status change, weather alert, community reply, payout confirmation
- Per-language template management

**Core data**
| Entity | Key fields |
|---|---|
| NotificationLog | id, user_id, channel, template, status, sent_at |
| DeviceToken | user_id, token, platform |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /notifications/register-device` | Register push token |
| *(consumes)* `order.assigned`, `advisory.ready`, `community.replied`, `payout.settled` | Kafka event triggers, no public endpoint |

### 6.10 AI Assistant Service
**Purpose**: personalized conversational assistant.

**Features**
- **Context-Aggregator**: maintains a per-farmer profile built *asynchronously* from Order/Community/Advisory events (not fetched live on every question — faster, and resilient if one upstream service is down)
- Chat session management with conversation history
- Builds a context-rich prompt (land size, zone, recent orders, latest advisory, recent community activity) and calls the LLM API
- Optional voice input transcription for lower-literacy users

**Core data**
| Entity | Key fields |
|---|---|
| ChatSession | id, farmer_id, started_at |
| ChatMessage | session_id, role, content, timestamp |
| FarmerContextCache | farmer_id, profile_json, updated_at |

**Key endpoints**
| Endpoint | Purpose |
|---|---|
| `POST /ai/chat` | `{session_id, message}` → assistant response |
| `GET /ai/sessions/{farmer_id}` | Chat history |

## 7. Layer 5 — Data & messaging

- **MySQL**: one logical schema per service (`auth_db`, `zone_db`, `vendor_db`, `catalog_db`, `order_db`, `payment_db`, `advisory_db`, `community_db`, `notification_db`, `ai_db`). Fine to run all on one MySQL instance initially; split onto separate instances only when a specific service's load demands it.
- **Redis**: caching zone lookups, vendor availability queries, and the farmer context cache (needs to be fast for the AI service to feel responsive)
- **Kafka topics**: `order.created`, `order.assigned`, `order.completed`, `payment.settled`, `advisory.ready`, `community.replied` — consumers are listed per service above

## 8. Layer 6 — Security

- **JWT** issued by Auth Service, short-lived access token + refresh token, validated at the Gateway before any request reaches a service
- **RBAC**: `ADMIN`, `VENDOR`, `FARMER`, `EXPERT`, enforced at both the gateway (route-level) and each service (method-level)
- **Encryption at rest** for sensitive farmer data — phone, address, any ID/land documents
- **HTTPS everywhere**, gateway-level rate limiting
- **Audit logging** on vendor/admin actions — job assignment, price changes, payment settlement

## 9. Deployment notes

- Docker Compose for local development; Kubernetes for production once scaling actually demands it (don't start there)
- CI/CD: each service builds and deploys independently (e.g. GitHub Actions), since that's the whole point of splitting them

## 10. Suggested build order (MVP-first)

1. **Auth + Zone + Vendor + Catalog + Order** + basic React app — this alone is a working, bookable product
2. **Payment Service** integration
3. **Notification Service**
4. **Weather & Crop Advisory**
5. **Community**
6. **AI Assistant** — deliberately last, since it benefits from having real order/community data already flowing to build context from
