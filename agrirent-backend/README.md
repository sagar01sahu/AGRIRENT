# AGRIRENT: Full Monolith Platform

AGRIRENT is a high-performance agricultural machinery rental, precision farming, crop marketplace, and AI Agronomy Advisory backend built on **Java 21**, **Spring Boot 3.3.4**, and **PostgreSQL 16 (pgvector)**.

---

## 🏛️ Architecture Overview

The system is a clean **Modular Monolith** running in a single Spring Boot application container with a single PostgreSQL database (`agrirent_db`) and automatic schema synchronization (`hibernate.ddl-auto: update`).

### Package & Module Structure (`com.agrirent.*`):
Each business domain is organized into dedicated sub-packages (`controller`, `service`, `repository`, `entity`, and `dto`):

- 🔐 **`auth`**: Farmer & vendor registration, OTP verification, PIN login, KYC profile
- 🗺️ **`zone`**: Agro-climatic zones, GPS polygon geo-fencing, telemetry
- 🚜 **`catalog`**: Machinery equipment, implements, dynamic hourly & acreage pricing
- 📦 **`order`**: Conflict-free time slot booking engine, FSM status lifecycle
- 🌾 **`marketplace`**: Farmer crop listings, corporate demand orders, Mandi bids
- 💳 **`payment`**: Escrow hold & release, transaction logging
- 🛠️ **`vendor`**: Machinery fleet telematics, operators, maintenance tracking
- 🔔 **`notification`**: In-app push alerts, SMS/WhatsApp notifications (in-memory Spring events)
- 📖 **`advisory`**: Agronomy best practices, seasonal crop manuals
- 🧠 **`ai`**: Farmer context window builder, Gemini LLM chat, RAG vector retrieval, computer vision diagnosis

---

## 🚀 Quickstart with Docker Compose

Running the entire platform now only requires **2 containers** (`agrirent-app` and `agrirent-postgres`) using **~500MB RAM**:

```bash
# 1. Navigate to backend directory
cd agrirent-backend

# 2. Clear previous volumes and containers (clean slate)
docker compose down -v

# 3. Build and launch with a single command
docker compose up --build -d
```

### Check Status:
```bash
docker compose ps
```

### Stop:
```bash
docker compose down
```

---

## 🧪 Postman & API Endpoints

All APIs are available at **`http://localhost:8080/api/v1`**:

### 1. Swagger / OpenAPI Documentation
* Interactive Swagger UI: **`http://localhost:8080/api/v1/swagger-ui.html`**
* OpenAPI Spec JSON: **`http://localhost:8080/api/v1/api-docs`**

### 2. Authentication (`/api/v1/auth`)
* **Send Login OTP**:
  * `POST http://localhost:8080/api/v1/auth/send-otp`
  * Body: `{"phone": "+919876543210"}`
* **Verify OTP & Get JWT**:
  * `POST http://localhost:8080/api/v1/auth/verify-otp`
  * Body: `{"phone": "+919876543210", "otpCode": "123456"}`
* **Register Farmer**:
  * `POST http://localhost:8080/api/v1/auth/register/farmer`
  * Body:
    ```json
    {
      "phone": "+919876543210",
      "pin": "1234",
      "zoneId": "zone_punjab_central",
      "lang": "en"
    }
    ```
* **Farmer / Vendor PIN Login**:
  * `POST http://localhost:8080/api/v1/auth/login`
  * Body: `{"phone": "+919876543210", "pin": "1234"}`

### 3. AI Agronomy Co-pilot (`/api/v1/ai`)
* **Chat with Co-pilot**:
  * `POST http://localhost:8080/api/v1/ai/chat`
  * Body:
    ```json
    {
      "prompt": "How do I treat yellow rust on wheat in Punjab?",
      "farmerId": "usr_farmer_101",
      "zoneId": "zone_punjab_central",
      "preferredLang": "en"
    }
    ```
* **Diagnose Crop Disease (Vision)**:
  * `POST http://localhost:8080/api/v1/ai/diagnose-crop`
  * Body:
    ```json
    {
      "cropName": "Wheat",
      "imageBase64": "data:image/jpeg;base64,...",
      "farmerNotes": "Yellow stripes on leaf"
    }
    ```
