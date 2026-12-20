# TenantBase — Multi-Tenant Headless CMS API

A production-oriented multi-tenant Headless CMS backend built with **NestJS**, **TypeScript**, **PostgreSQL (Neon)**, **Prisma**, **Zod**, and **Google Gemini AI**. Designed with strict tenant isolation at both the application and database layers (Row-Level Security).

* **Live Swagger UI:** `https://tenantbase-66y4.onrender.com/api/docs`
* *(Note: Hosted on Render's free tier — the first request after inactivity may take ~30–50 seconds to wake up.)*

---

## Core Architecture & Engineering Decisions

### 1. Defense-in-Depth Multi-Tenancy (App + DB Layer)
* **Application Layer:** Every query scopes by `tenantId` extracted strictly from the verified JWT payload (never trusted from request bodies/headers) and checks `deletedAt: null` for soft-deletes.
* **Database Layer (PostgreSQL RLS):** `Document` and `Blueprint` enforce `ENABLE` and `FORCE ROW LEVEL SECURITY` using a dedicated `NOBYPASSRLS` role (`tenantbase_app`). Every tenant-scoped operation runs inside `prisma.withTenant()`, which executes `SET LOCAL ROLE tenantbase_app` and `set_config('app.current_tenant_id', $tenantId, true)` inside an interactive transaction—so even a query missing a `WHERE` clause returns `0` rows across tenants.

### 2. Dynamic JSONB Blueprints & Runtime Validation
* Admins define reusable content templates (`Blueprint`) stored as PostgreSQL `JSONB`.
* At runtime, `buildZodSchemaFromBlueprint()` compiles the stored JSONB definition into a strict Zod schema (`.strict()`) that validates incoming `POST /documents` and merged `PATCH /documents/:id` payloads, rejecting unknown keys and type mismatches with structured `400` errors.

### 3. Role-Based Access Control (RBAC) & Ownership
* Three workspace roles enforced via `JwtAuthGuard` + `RolesGuard`:
  * **ADMIN:** Manage workspace blueprints, users, and all documents.
  * **EDITOR:** Create documents; update, delete, and AI-improve **only their own** documents.
  * **VIEWER:** Read-only access to workspace documents and blueprints.
* Duplicate company display names are supported via automatic collision-safe slug suffixing (e.g., `acme-corp-a9f2`).

### 4. Composite Indexing & Performance
* `Document` uses a composite index on `(tenantId, createdAt DESC)` so paginated workspace feeds hit the index directly without full-table scans.

### 5. Human-in-the-Loop AI Integration
* `POST /documents/:id/improve` calls the **Gemini API** (`@google/genai`) with structured JSON output validation, a 10-second `AbortController` timeout, and graceful fallback (`aiFallback: true`).
* Runs **outside** the database transaction so external LLM latency never holds open a PostgreSQL connection.
* Returns a preview (`original` vs. `suggestion`) without mutating the database directly.

---

## Tech Stack
* **Runtime & Framework:** Node.js, NestJS, TypeScript
* **Database & ORM:** PostgreSQL (Neon), Prisma 7 (`@prisma/adapter-pg`)
* **Validation & Auth:** Zod, JWT (`@nestjs/jwt`), bcrypt
* **AI:** Google Gemini (`@google/genai`)
* **Docs & Hosting:** Swagger (`@nestjs/swagger`), Render

---

## Quick Smoke Test (via Live Swagger UI)
1. Open `/api/docs`.
2. Run **`POST /auth/register`** to create a workspace and `ADMIN` user (copy the `accessToken`).
3. Click **Authorize**, paste the token (without `Bearer `), and confirm.
4. Run **`POST /blueprints`** or **`POST /documents`**, then test **`POST /documents/:id/improve`**.

---

## Local Setup
```bash
git clone [https://github.com/neha-0428/TenantBase.git](https://github.com/neha-0428/TenantBase.git)
cd TenantBase
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev