# VLAB
## Virtual Science Lab Platform
### Product Requirements & Technical Design Document

**Version:** 1.0 — MVP  
**Stack:** Kiro + Anthropic  
**Market:** Indian K-12 Schools

---

**Business Requirements · High-Level Design · Low-Level Design**  
*Prepared for Kiro AI IDE · June 2025*

---

## SECTION 1 — BUSINESS REQUIREMENTS DOCUMENT (BRD)

### 1. Executive Summary

VLab is a B2B multi-tenant SaaS platform that brings interactive, curriculum-aligned science simulations to Indian K-12 schools. Indian schools spend on average ₹10,000–₹60,000 per year on lab infrastructure but still face low student engagement and limited access to real experiment outcomes. VLab replaces that friction with browser-based, physics-accurate simulations tied directly to CBSE/ICSE curriculum objectives, automated assessment, and management-ready reporting.

#### 1.1 Problem Statement

| Pain Point | Current Reality & VLab Solution |
|------------|----------------------------------|
| No practical lab access | Tier-2/3 schools lack equipment. VLab runs every experiment in a browser—zero hardware. |
| Teacher productivity drain | Teachers manually track completion and score. VLab auto-scores and generates class reports. |
| No ROI proof for principals | School owners cannot measure learning outcomes. VLab exports PDF analytics per class. |
| "9 AM spike" crashes | Shared school DBs collapse under concurrent login. VLab uses database-per-tenant isolation. |
| Cost barrier to EdTech | Most platforms cost ₹3L+/year. VLab MVP runs at ₹0 infra cost via Turso free tier. |

#### 1.2 Target Market

| Segment | Students | Annual Price (INR) | Infra Tier |
|---------|----------|-------------------|------------|
| Tier 1 — Small | Up to 250 | ₹10,000–15,000 | Turso Free |
| Tier 2 — Medium | 250–500 | ₹20,000–30,000 | Turso Free |
| Tier 3 — Large | 500–1,000 | ₹40,000–60,000 | Turso Scaler |
| VPS Self-host | 1,000+ | Custom | ₹400/mo VPS |

#### 1.3 Success Metrics (MVP)

- **Time-to-first-simulation** for a student < 90 seconds from login
- **Teacher report generation** < 3 seconds for up to 500 students
- **P95 API response time** < 300 ms under 200 concurrent users per tenant
- **Zero cross-tenant data leakage** incidents (enforced by DB-per-tenant architecture)
- **3 fully playable simulations** with accurate physics models at launch

---

### 2. Product Requirements

#### 2.1 User Personas

##### 2.1.1 Student (Primary User)

| Attribute | Detail |
|-----------|--------|
| Age range | 11–18 years, Grade 6–12 |
| Device | Shared school desktop / personal Android device |
| Motivation | Understand concepts, score well in assessments, earn certificates |
| Pain | Experiments feel abstract; no real apparatus; bored by text-only learning |
| Key flows | Login → Browse experiments → Run simulation → Submit observation → See score |

##### 2.1.2 Teacher (Value Driver)

| Attribute | Detail |
|-----------|--------|
| Role | Science teacher, manages 2–6 class sections |
| Motivation | Reduce marking burden; prove student progress to HoD |
| Pain | Manual attendance + scoring takes 3–4 hours/week |
| Key flows | Login → Assign experiment to class → Monitor real-time completion → Export PDF report |

##### 2.1.3 School Admin

| Attribute | Detail |
|-----------|--------|
| Role | Principal / IT admin |
| Motivation | Prove platform ROI to management; manage user accounts |
| Key flows | Onboard users → View school-wide analytics → Manage tier/billing |

#### 2.2 Functional Requirements by Portal

##### 2.2.1 Student Portal

| Feature ID | Feature | Priority | Description |
|------------|---------|----------|-------------|
| SP-01 | Auth / Login | P0 | Email+password login with JWT. Remember-me session (7d). Forgot-password flow via email OTP. |
| SP-02 | Student Dashboard | P0 | Card grid showing assigned experiments with status (not started / in progress / completed). Circular progress ring showing overall completion %. |
| SP-03 | Simulation Engine | P0 | Canvas-based interactive simulation. Sliders for all input variables. Real-time physics calculation. Observation sheet with auto-populated data fields. |
| SP-04 | Assessment Engine | P0 | Post-simulation quiz: MCQ + numeric answer questions. Auto-graded immediately on submit. Score shown with correct answers. |
| SP-05 | Results & History | P1 | List of completed experiments, scores, observation data. Printable digital certificate for 100% module completion. |
| SP-06 | Profile Page | P1 | Student name, grade, section, avatar selection, total experiments completed, average score. |

##### 2.2.2 Teacher Portal

| Feature ID | Feature | Priority | Description |
|------------|---------|----------|-------------|
| TP-01 | Teacher Dashboard | P0 | Summary cards: active assignments, completion % across classes, upcoming due dates. Quick-action button to create new assignment. |
| TP-02 | Assignment Manager | P0 | Create assignment: select experiment, select class section(s), set due date. View assignment card with live completion rate donut chart. |
| TP-03 | Student Roster | P0 | Per-assignment student list with columns: Name, Started, Score, Completed At, Status badge. Sortable and filterable. |
| TP-04 | Analytics Dashboard | P1 | Bar chart: score distribution for class. Table: top/bottom 5 students. Trend line if 2+ assignments. |
| TP-05 | PDF Report Export | P0 | One-click export of class performance PDF with: school logo placeholder, teacher name, class, experiment, date, score table, summary stats. |
| TP-06 | Class Management | P1 | View assigned classes. See student count per section. Cannot edit students (admin-only). |

##### 2.2.3 School Admin Portal

| Feature ID | Feature | Priority | Description |
|------------|---------|----------|-------------|
| AP-01 | User Management | P0 | CRUD: Add/edit/deactivate teachers. Bulk-import students via CSV (name, grade, section, email). Reset passwords. |
| AP-02 | School Overview | P0 | Total active students/teachers, experiments completed this term, avg score school-wide. Trend sparklines. |
| AP-03 | Platform Settings | P1 | School name, academic year, active grades/sections. Toggle which experiments are enabled for the school. |
| AP-04 | Billing & Plan | P2 | Display current plan tier, student count vs limit, renewal date. Link to upgrade. |

#### 2.3 Non-Functional Requirements

| Category | Requirement | Target | Rationale |
|----------|-------------|--------|-----------|
| Performance | API P95 latency | < 300 ms | Low-latency Turso HTTP SDK; edge-ready Node.js |
| Performance | Canvas simulation FPS | ≥ 55 FPS | requestAnimationFrame loop; no heavy libs |
| Security | Auth token | JWT HS256, 1h TTL | Stateless; refresh token in httpOnly cookie |
| Security | Password storage | bcrypt cost=12 | OWASP standard for password hashing |
| Security | CORS | Tenant-specific origin only | No wildcard; subdomain-mapped allowlist |
| Scalability | Tenant isolation | 1 Turso DB per school | Zero cross-tenant query risk |
| Availability | Uptime target | 99.5% monthly | Achieved via Turso + Vercel/Render SLA |
| Accessibility | WCAG level | AA (2.1) | Keyboard navigation + ARIA labels on controls |
| Browser support | Minimum | Chrome 90+, Firefox 88+ | Canvas + CSS grid required |
| Mobile | Responsive breakpoint | 768px min-width | Most school desktops; tablet fallback |

---

### 3. Science Simulation Specifications

All simulations are pure JavaScript/HTML5 Canvas — no external physics libraries. Formulas are sourced from NCERT Class 9–11 science textbooks and are identical to CBSE/ICSE curriculum requirements.

#### 3.1 Simulation 1 — Pendulum Motion (Physics, Class 9)

##### 3.1.1 Curriculum Alignment

- **NCERT Class 9 Physics, Chapter 8:** Motion
- **CBSE Lab Manual:** Experiment to determine the relationship between time period and length of a simple pendulum

##### 3.1.2 Physics Model

**Core Formula:**

```
T = 2π × √(L / g)
```

where:
- T = time period (seconds)
- L = string length (metres)
- g = gravitational acceleration (m/s²)

**Angular position:**

```
θ(t) = θ₀ × cos(√(g/L) × t)
```

for small-angle approximation (θ₀ ≤ 15°)

**For large angles (> 15°):** numerical integration via 4th-order Runge-Kutta

```
θ̈ = -(g/L) × sin(θ)
```

##### 3.1.3 Input Controls (Sliders)

| Variable | Range | Default |
|----------|-------|---------|
| String length (L) | 0.1 m – 2.0 m | 1.0 m |
| Bob mass (m) | 10 g – 500 g | 100 g |
| Gravitational acceleration (g) | 1.0 m/s² – 25 m/s² | 9.8 m/s² |
| Initial release angle (θ₀) | 5° – 45° | 15° |

##### 3.1.4 Real-time Outputs (Live HUD)

- **Current time period T** (seconds) — updates instantly on slider change
- **Current angular velocity ω** (rad/s)
- **Instantaneous KE and PE** (Joules) — shown as stacked bar
- **Oscillation counter**

##### 3.1.5 Canvas Animation Spec

- Pivot point fixed at canvas top-centre. Bob rendered as filled circle (radius ∝ mass).
- String rendered as 2px line. Trail of last 0.5s drawn in faded purple.
- Floor line with shadow at bottom of canvas. Scale ruler on left edge.
- Smooth 60 FPS via requestAnimationFrame. Play/pause toggle. Reset to initial angle button.

##### 3.1.6 Observation Sheet (Auto-populated)

| Trial | String Length (m) | Time for 10 oscillations (s) | Time Period T (s) |
|-------|-------------------|------------------------------|-------------------|
| Trial 1 (auto) | 0.25 | 10.03 | 1.003 |
| Trial 2 (auto) | 0.50 | 14.20 | 1.420 |
| Trial 3 (auto) | 1.00 | 20.09 | 2.009 |
| Trial 4 (custom) | [student input] | [student input] | [calculated] |

##### 3.1.7 Assessment Questions

1. **Which factor does NOT affect the time period of a pendulum?**  
   [MCQ: A. String Length, B. Gravity, C. Bob Mass*, D. Release Angle]

2. **If the length of a pendulum is quadrupled, the time period becomes:**  
   [MCQ: A. Half, B. Double*, C. Same, D. Four times]

3. **A pendulum has L = 2.45 m on Earth (g = 9.8 m/s²). Calculate its time period.**  
   [Numeric: Answer = 3.14 s ± 0.1]

4. **On the Moon (g = 1.62 m/s²) with L = 1 m, what is T?**  
   [Numeric: 4.94 s ± 0.1]

#### 3.2 Simulation 2 — Projectile Motion (Physics, Class 11)

##### 3.2.1 Curriculum Alignment

- **NCERT Class 11 Physics, Chapter 4:** Motion in a Plane
- **CBSE Lab Manual:** Study of projectile motion using a ball projected from an inclined plane

##### 3.2.2 Physics Model

**Core Formulae:**

```
Horizontal: x(t) = v₀ × cos(θ) × t
Vertical: y(t) = h₀ + v₀ × sin(θ) × t − ½ × g × t²

Time of flight: T = [v₀sin(θ) + √(v₀²sin²(θ) + 2gh₀)] / g
Maximum height: H = h₀ + v₀²sin²(θ) / (2g)
Horizontal range: R = v₀cos(θ) × T
Optimal angle for max range (h₀=0): 45°
```

##### 3.2.3 Input Controls

| Variable | Range | Default |
|----------|-------|---------|
| Launch angle (θ) | 0° – 90° | 45° |
| Initial velocity (v₀) | 1 m/s – 50 m/s | 20 m/s |
| Launch height (h₀) | 0 m – 20 m | 0 m |
| Gravity (g) | 1.0 – 25 m/s² | 9.8 m/s² |

##### 3.2.4 Real-time Outputs

- **Maximum height H** (m) — live calculation
- **Horizontal range R** (m) — live calculation
- **Time of flight T** (s)
- **Velocity vector** at any point (shown as arrow on ball during flight)

##### 3.2.5 Canvas Animation Spec

- Coordinate grid drawn with labelled axes. Gridlines every 5 m.
- Ball follows parabolic path. Dashed arc preview shown before launch.
- Decomposed velocity vector arrows (Vx, Vy) drawn on ball during flight.
- Rangefinder line snaps from launch to landing point with 'R = XX m' label.
- Drag enabled: user can click-drag the ball's landing zone to reverse-solve angle.

#### 3.3 Simulation 3 — Ohm's Law (Physics, Class 10)

##### 3.3.1 Curriculum Alignment

- **NCERT Class 10 Physics, Chapter 12:** Electricity
- **CBSE Lab Manual:** Verification of Ohm's Law using a rheostat

##### 3.3.2 Physics Model

**Core Formulae:**

```
Ohm's Law: I = V / R
Power dissipated: P = V × I = V² / R = I² × R
Resistance in series: R_total = R₁ + R₂ + ... Rₙ
Resistance in parallel: 1/R_total = 1/R₁ + 1/R₂ + ... 1/Rₙ

Bulb brightness model: Brightness ∝ P (normalized 0–1 scale)
Wire heat glow: opacity ∝ I (above 0.8A threshold)
```

##### 3.3.3 Input Controls

| Variable | Range | Default |
|----------|-------|---------|
| Voltage (V) | 0 V – 24 V | 6 V |
| Resistance (R) | 1 Ω – 100 Ω | 10 Ω |
| Circuit mode | Series / Parallel | Single |

##### 3.3.4 Visual Circuit Diagram Spec

- SVG-rendered circuit: battery symbol, connecting wires, ammeter (A) and voltmeter (V) symbols, bulb/resistor component.
- **Bulb glow:** CSS box-shadow / canvas radial gradient scaled to brightness = P/P_max. At I = 0, bulb is grey. At I_max, bulb is bright yellow with outer glow.
- **Current animation:** moving dashes along wire path, speed ∝ I. Color shifts from blue (low) to orange (high) based on current level.
- **V-I graph** plotted live as user moves voltage slider. Shows the linear I vs V relationship confirming Ohm's law.

##### 3.3.5 Assessment Questions

1. **If voltage is doubled and resistance remains constant, current will:**  
   [MCQ: A. Halve, B. Double*, C. Stay same, D. Quadruple]

2. **A circuit has V = 12V and R = 4Ω. What is the power dissipated?**  
   [Numeric: 36 W ± 1]

3. **Two resistors 6Ω and 3Ω are in parallel. What is the total resistance?**  
   [Numeric: 2Ω ± 0.1]

---

## SECTION 2 — HIGH-LEVEL DESIGN (HLD)

### 4. System Architecture

#### 4.1 Architecture Overview

VLab uses a multi-tenant architecture where each school (tenant) gets its own isolated Turso database. The frontend is a React SPA served via CDN. The backend is a stateless Node.js/Express API that dynamically routes to the correct tenant database based on the incoming subdomain or header.

**Zero-Cost Launch Strategy:**

**Phase 1 (MVP):** Full stack on Turso Free Tier (100 DBs, 5GB total) + Vercel/Render free tier. Every school runs at ₹0 infrastructure cost until 100 schools are onboarded.

**Phase 2:** Schools that outgrow Turso Free Tier migrate to Turso Scaler plan or a self-hosted VPS at ₹400/month — zero code rewrite required (SQLite-compatible).

#### 4.2 Technology Stack

| Layer | Technology & Rationale |
|-------|------------------------|
| **Frontend** | React 18 + Vite. TailwindCSS for utility-first styling. Framer Motion for animations. React Query for server state. Zustand for client state. |
| **Simulation Engine** | HTML5 Canvas API (native — no Three.js/WebGL overhead). requestAnimationFrame loop. Physics calculations in pure JavaScript. |
| **Backend API** | Node.js 20 + Express 5. Stateless REST API. JWT authentication. Zod for request validation. Drizzle ORM for type-safe SQL. |
| **Database** | Turso (libSQL over HTTP). Database-per-tenant model. Drizzle ORM for schema management and migrations. SQLite-compatible for VPS fallback. |
| **Auth** | JWT (access token: 1h HS256) + Refresh token (httpOnly cookie, 7d). bcrypt (cost=12) for password hashing. |
| **PDF Reports** | @react-pdf/renderer or Puppeteer (serverless). For high-volume, pre-rendered HTML-to-PDF via headless Chrome on Render worker. |
| **Email** | Resend.com free tier (100 emails/day). Used for OTP, password reset, and welcome emails. |
| **Hosting** | Frontend: Vercel (free CDN + edge). Backend: Render.com (free tier, 512MB RAM). Turso: managed SQLite edge DB. |
| **CI/CD** | GitHub Actions: lint → test → build → deploy to Vercel/Render on main branch push. |
| **Monitoring** | Axiom (free tier log ingestion). Sentry (free tier error tracking). No APM at MVP. |

#### 4.3 Multi-Tenant Routing Architecture

##### 4.3.1 Tenant Identification

Tenants are identified by subdomain. A school onboarded as 'Greenwood Academy' gets subdomain `greenwood.vlab.in`. The Node.js API extracts the subdomain from the Host header on every request and looks up the corresponding Turso database URL from a centralized metadata store (the 'conductor database').

**Conductor Database Pattern:**

A single 'conductor' Turso database (the only shared database) stores tenant metadata: school ID, subdomain slug, Turso DB URL, Turso auth token (encrypted with AES-256), plan tier, and status. Every API request does one fast key-value lookup in the conductor DB (< 5 ms) before connecting to the tenant DB. The conductor DB is itself a Turso database, read-cached in-memory per API instance.

##### 4.3.2 Request Flow

1. Browser sends request to `api.greenwood.vlab.in/api/v1/experiments`
2. Express middleware extracts subdomain 'greenwood' from Host header
3. TenantResolver middleware queries conductor DB: `SELECT turso_url, turso_token WHERE slug = 'greenwood'`
4. Result cached in `Map<slug, {url, token, ttl}>` with 5-minute TTL per API instance
5. Drizzle ORM client instantiated with tenant-specific Turso URL and auth token
6. Request handler executes query on isolated tenant database
7. Response returned. DB client not pooled — Turso HTTP SDK is connectionless.

#### 4.4 Frontend Architecture

##### 4.4.1 SPA Route Structure

| Route | Component / Guard |
|-------|-------------------|
| `/login` | PublicRoute → LoginPage (role-aware: redirects to /student or /teacher or /admin after auth) |
| `/student/dashboard` | ProtectedRoute(role=student) → StudentDashboard |
| `/student/experiment/:id` | ProtectedRoute(role=student) → ExperimentPage (Simulation + Assessment) |
| `/student/results` | ProtectedRoute(role=student) → ResultsPage |
| `/teacher/dashboard` | ProtectedRoute(role=teacher) → TeacherDashboard |
| `/teacher/assignments` | ProtectedRoute(role=teacher) → AssignmentManager |
| `/teacher/analytics/:assignmentId` | ProtectedRoute(role=teacher) → AnalyticsPage |
| `/admin/dashboard` | ProtectedRoute(role=admin) → AdminDashboard |
| `/admin/users` | ProtectedRoute(role=admin) → UserManagement |
| `*` | NotFoundPage → redirect to /login |

#### 4.5 Data Flow — Simulation Submission

1. Student completes simulation. Observation sheet is filled. 'Submit & Take Quiz' button clicked.
2. Client POSTs to `/api/v1/results/submit` with: `studentId`, `experimentId`, `observationData` (JSON), `clientTimestamp`.
3. Backend validates JWT, extracts studentId. Checks assignment exists and is not past dueDate.
4. Assessment questions fetched from experiments table. Student answers evaluated.
5. Score calculated as `(correct answers / total questions) × 100`.
6. New row inserted into results table with `score`, `observationData` (JSON string), `completedAt = NOW()`.
7. Assignment completion flag checked: if all students in section submitted → mark assignment as completed.
8. Response: `{ score, correctAnswers, totalQuestions, feedback[] }`

---

## SECTION 3 — LOW-LEVEL DESIGN (LLD)

### 5. Database Schema (Drizzle ORM)

#### 5.1 Conductor Database Schema

**File:** `src/db/conductor.schema.ts`

```typescript
export const schools = sqliteTable('schools', {
  schoolId: text('school_id').primaryKey().$defaultFn(() => createId()),
  schoolName: text('school_name').notNull(),
  slug: text('slug').notNull().unique(),   // subdomain key
  tursoUrl: text('turso_url').notNull(),
  tursoTokenEnc: text('turso_token_enc').notNull(), // AES-256 encrypted
  plan: text('plan', { enum: ['tier1','tier2','tier3'] }).default('tier1'),
  status: text('status', { enum: ['trial','active','suspended'] }).default('trial'),
  trialEndsAt: integer('trial_ends_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const conductorIndex = index('idx_slug').on(schools.slug);
```

#### 5.2 Per-Tenant Database Schema

**File:** `src/db/tenant.schema.ts` — **Table: teachers**

```typescript
export const teachers = sqliteTable('teachers', {
  teacherId: text('teacher_id').primaryKey().$defaultFn(() => createId()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});
```

**File:** `src/db/tenant.schema.ts` — **Table: students**

```typescript
export const students = sqliteTable('students', {
  studentId: text('student_id').primaryKey().$defaultFn(() => createId()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  grade: text('grade').notNull(),           // e.g. '9', '10', '11'
  classSection: text('class_section').notNull(), // e.g. '9-A', '10-B'
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});
```

**File:** `src/db/tenant.schema.ts` — **Table: experiments**

```typescript
export const experiments = sqliteTable('experiments', {
  experimentId: text('experiment_id').primaryKey(),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  gradeLevel: text('grade_level').notNull(),  // '9', '10', '11'
  curriculumRef: text('curriculum_ref'),      // e.g. 'NCERT-9-Ch8'
  description: text('description').notNull(),
  isEnabled: integer('is_enabled', { mode: 'boolean' }).default(true),
});
```

**File:** `src/db/tenant.schema.ts` — **Table: assignments**

```typescript
export const assignments = sqliteTable('assignments', {
  assignmentId: text('assignment_id').primaryKey().$defaultFn(() => createId()),
  teacherId: text('teacher_id').notNull().references(() => teachers.teacherId),
  experimentId: text('experiment_id').notNull().references(() => experiments.experimentId),
  classSection: text('class_section').notNull(),
  dueDate: integer('due_date', { mode: 'timestamp' }).notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});
export const assignmentsIdx = index('idx_assignments_class').on(assignments.classSection);
```

**File:** `src/db/tenant.schema.ts` — **Table: results**

```typescript
export const results = sqliteTable('results', {
  resultId: text('result_id').primaryKey().$defaultFn(() => createId()),
  studentId: text('student_id').notNull().references(() => students.studentId),
  experimentId: text('experiment_id').notNull().references(() => experiments.experimentId),
  assignmentId: text('assignment_id').references(() => assignments.assignmentId),
  score: real('score').notNull(),              // 0.0 – 100.0
  observationData: text('observation_data'),   // JSON string
  completedAt: integer('completed_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});
export const resultsIdx = index('idx_results_student').on(results.studentId);
export const resultsIdx2 = index('idx_results_assignment').on(results.assignmentId);
```

#### 5.3 DB Utility: Tenant Client Factory

**File:** `src/db/client.ts`

```typescript
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { decrypt } from '../utils/crypto';
import * as schema from './tenant.schema';

const cache = new Map<string, ReturnType<typeof drizzle>>();

export async function getTenantDb(slug: string) {
  if (cache.has(slug)) return cache.get(slug)!;

  const row = await conductorDb
    .select()
    .from(schools)
    .where(eq(schools.slug, slug))
    .get();

  if (!row || row.status === 'suspended') {
    throw new TenantNotFoundError(slug);
  }

  const token = decrypt(row.tursoTokenEnc);
  const client = createClient({ url: row.tursoUrl, authToken: token });
  const db = drizzle(client, { schema });

  // Cache with 5-minute TTL
  cache.set(slug, db);
  setTimeout(() => cache.delete(slug), 5 * 60 * 1000);

  return db;
}
```

---

### 6. API Design

#### 6.1 API Conventions

- **Base URL:** `https://api.{slug}.vlab.in/api/v1`
- **All responses:** `{ success: boolean, data?: T, error?: { code, message } }`
- **Authentication:** Bearer token in Authorization header
- **Rate limiting:** 100 req/min per IP via express-rate-limit
- **Input validation:** Zod schemas on all POST/PUT bodies
- **HTTP status codes:** 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests, 500 Internal Server Error

#### 6.2 Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/login` | None | Body: `{email, password, role}`. Returns `{accessToken, user: {id,name,role}}`. Sets httpOnly refreshToken cookie. |
| POST | `/auth/refresh` | Cookie | Validates refreshToken cookie. Returns new accessToken. |
| POST | `/auth/logout` | Bearer | Clears refreshToken cookie. Blacklists token ID. |
| POST | `/auth/forgot-password` | None | Body: `{email}`. Sends 6-digit OTP via Resend. Returns 200 always (anti-enumeration). |
| POST | `/auth/reset-password` | None | Body: `{email, otp, newPassword}`. Validates OTP, updates passwordHash. |

#### 6.3 Student Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/student/dashboard` | student | Returns assigned experiments with status, overall completion%, recent scores. |
| GET | `/student/experiments` | student | Returns all experiments assigned to student's classSection. |
| GET | `/student/experiments/:id` | student | Returns experiment config: title, description, simulation params, question bank. |
| POST | `/student/results` | student | Body: `{experimentId, assignmentId, observationData, answers[]}`. Returns `{score, feedback[]}`. |
| GET | `/student/results` | student | Returns history of all completed experiments with scores. |
| GET | `/student/profile` | student | Returns profile + stats: completed count, avg score, certificates earned. |

#### 6.4 Teacher Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/teacher/dashboard` | teacher | Summary stats: active assignments, completion rates, due-soon items. |
| GET | `/teacher/assignments` | teacher | Returns all assignments created by teacher with live completion %. |
| POST | `/teacher/assignments` | teacher | Body: `{experimentId, classSection, dueDate}`. Creates assignment. Returns assignmentId. |
| PATCH | `/teacher/assignments/:id` | teacher | Update dueDate or isActive. Cannot change experiment or class after creation. |
| GET | `/teacher/assignments/:id/roster` | teacher | Student list with per-student score, status, completedAt. Sortable. |
| GET | `/teacher/assignments/:id/analytics` | teacher | Score distribution, class avg, min/max, top/bottom 5 students. |
| GET | `/teacher/assignments/:id/report.pdf` | teacher | Streams PDF report. Generated server-side via Puppeteer. |

#### 6.5 Admin Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/overview` | admin | School-wide stats: total users, experiments completed this term, avg score. |
| GET | `/admin/teachers` | admin | List all teachers with last-active timestamp. |
| POST | `/admin/teachers` | admin | Body: `{name, email}`. Creates teacher, sends welcome email with temp password. |
| PATCH | `/admin/teachers/:id` | admin | Update name/email/isActive. |
| GET | `/admin/students` | admin | List students with filters: grade, section, isActive. |
| POST | `/admin/students/bulk` | admin | Multipart CSV upload. Validates, creates students, returns `{created, skipped, errors[]}`. |
| GET | `/admin/experiments` | admin | List all experiments with isEnabled toggle per school. |
| PATCH | `/admin/experiments/:id` | admin | Toggle isEnabled for this school. |

---

### 7. Frontend Component Architecture

#### 7.1 Design System

##### 7.1.1 Color Palette

The VLab visual identity is designed for school students: vibrant, educational, and trustworthy — not clinical or corporate.

| Token | Hex Value | Usage | Notes |
|-------|-----------|-------|-------|
| brand-purple | #5C3D8F | Primary CTAs, nav active states, headings | Deep science purple — authority + curiosity |
| brand-teal | #1A8A72 | Secondary actions, success states, data charts | Lab green — growth + accuracy |
| brand-amber | #D97706 | Warnings, due date alerts, badges | Experiment amber — attention |
| brand-coral | #E05252 | Errors, overdue, danger states | Alert red — urgency |
| surface-0 | #F8F6FF | Page background | Faint purple tint — not clinical white |
| surface-1 | #FFFFFF | Card backgrounds | Clean white |
| surface-2 | #EDE9F8 | Secondary card, input fill | Purple surface |
| text-primary | #1A1A2E | Body text, headings | Near-black with purple undertone |
| text-secondary | #6B6B8A | Labels, placeholders, muted text | Muted purple-grey |

##### 7.1.2 Typography

| Element | Specification |
|---------|---------------|
| Display (hero headings) | Inter 700, 36–48px, color: text-primary |
| H1 (page titles) | Inter 600, 28px, color: text-primary |
| H2 (section headings) | Inter 600, 22px, color: brand-purple |
| H3 (card headings) | Inter 600, 18px, color: text-primary |
| Body | Inter 400, 16px, line-height: 1.6, color: text-primary |
| Label / Caption | Inter 500, 13px, color: text-secondary |
| Code / Formula | JetBrains Mono 400, 14px, bg: surface-2 |
| Button text | Inter 600, 14px, letter-spacing: 0.01em |

##### 7.1.3 Spacing & Radius

4px base grid. **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64px.

**Border radius:** sm=6px, md=10px, lg=16px, xl=24px.

Cards use lg. Buttons use md. Input fields use md.

##### 7.1.4 Animation Guidelines

| Animation | Specification |
|-----------|---------------|
| Page transitions | Framer Motion: opacity 0→1, y: 8→0, duration: 200ms, ease: easeOut |
| Card hover | transform: translateY(-2px) + box-shadow increase, 150ms ease |
| Button press | transform: scale(0.97), 100ms |
| Progress ring | SVG stroke-dashoffset animation, 600ms ease-out on load |
| Simulation sliders | Canvas redraws synchronously on input event — no artificial delay |
| Score reveal | Count-up animation from 0 to score, 800ms, requestAnimationFrame |
| Toast notifications | Slide in from top-right, 300ms. Auto-dismiss 4s. |
| Skeleton loaders | Shimmer animation via CSS background-position, 1.5s loop |

#### 7.2 Core Shared Components

| Component | Props & Behaviour |
|-----------|-------------------|
| `<SimulationCanvas />` | Props: `experimentId`, `config`, `onObservationChange`. Renders Canvas element. Exposes play/pause/reset via ref. Calls `onObservationChange` with auto-populated data on each physics tick. |
| `<ObservationSheet />` | Props: `fields`, `onChange`. Renders read-only auto-populated rows + editable custom row. Styled as a lab notebook with ruled lines. |
| `<AssessmentQuiz />` | Props: `questions[]`, `onSubmit`. Renders MCQ (radio) and numeric (input) questions. Validates all answered before submit. Calls `onSubmit` with `answers[]`. |
| `<ScoreReveal />` | Props: `score`, `feedback[]`. Animated circle with score %. Shows correct/incorrect breakdown. Certificate button if score ≥ 80. |
| `<ProgressRing />` | Props: `value` (0-100), `size`, `color`. SVG circle with stroke animation. Used on dashboard. |
| `<DataTable />` | Props: `columns[]`, `rows[]`, `sortable`, `onSort`. Renders table with sticky header. Sort indicators on column headers. |
| `<ExperimentCard />` | Props: `experiment`, `status`, `dueDate`. Card with experiment illustration placeholder, title, subject badge, status chip, CTA button. |
| `<PdfExportButton />` | Props: `assignmentId`. On click: shows loading spinner, POSTs to `/teacher/assignments/:id/report.pdf`, triggers browser download. |

#### 7.3 Simulation Component Architecture

##### 7.3.1 Pendulum Simulation: usePendulum Hook

**File:** `src/hooks/usePendulum.ts`

```typescript
interface PendulumState {
  angle: number;      // radians
  angularVelocity: number;
  timePeriod: number; // seconds
  kineticEnergy: number;
  potentialEnergy: number;
  oscillationCount: number;
}

export function usePendulum(params: { length: number; mass: number; gravity: number; theta0: number }) {
  const [state, setState] = useState<PendulumState>(initialState(params));
  const rafRef = useRef<number>();
  const lastT = useRef<number>(0);

  useEffect(() => {
    const tick = (t: number) => {
      const dt = Math.min((t - lastT.current) / 1000, 0.016); // cap at 60fps delta
      lastT.current = t;
      // Runge-Kutta 4th order integration
      setState(s => integrate(s, params, dt));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current!);
  }, [params]);

  return state;
}
```

##### 7.3.2 Canvas Rendering Pattern

**File:** `src/components/simulations/PendulumCanvas.tsx`

```typescript
export const PendulumCanvas = ({ state, params }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current!.getContext('2d')!;
    drawPendulum(ctx, state, params); // pure function, no side effects
  }, [state]); // re-draws only when physics state changes

  return <canvas ref={canvasRef} width={600} height={500}
    style={{ background: '#F8F6FF', borderRadius: 16 }} />;
};

// drawPendulum is a pure function:
function drawPendulum(ctx: CanvasRenderingContext2D, state, params) {
  ctx.clearRect(0, 0, 600, 500);
  drawGrid(ctx);            // light grey grid
  drawPivot(ctx);           // fixed mount at top-centre
  drawString(ctx, state);   // line from pivot to bob
  drawTrail(ctx, state);    // faded arc of recent positions
  drawBob(ctx, state, params.mass); // filled circle
  drawHUD(ctx, state);      // T, KE, PE readouts
}
```

---

### 8. Security Architecture

#### 8.1 Authentication & Authorization

| Control | Implementation |
|---------|----------------|
| Password hashing | bcrypt with cost=12. Never stored in plaintext. Minimum password: 8 chars, 1 number. |
| JWT structure | Payload: `{ sub: userId, role: 'student'|'teacher'|'admin', tenant: slug, iat, exp }`. Secret: 256-bit random env var. |
| Token storage | Access token: in-memory (React state/Zustand). Refresh token: httpOnly, Secure, SameSite=Strict cookie. |
| Role enforcement | Backend middleware: `extractRole(jwt)` → compare to route's `requiredRole`. No frontend-only role checks. |
| Tenant enforcement | Every DB call uses `getTenantDb(slug)` where slug comes from the verified JWT, not from user input. |
| OTP expiry | Password reset OTP: 6 digits, TTL = 10 minutes, stored hashed in tenant DB, single-use invalidated on use. |

#### 8.2 Input Validation & Injection Prevention

| Threat | Mitigation |
|--------|------------|
| SQL Injection | Drizzle ORM parameterized queries exclusively. No raw SQL string interpolation anywhere. |
| XSS | React JSX escapes all dynamic content. No dangerouslySetInnerHTML. CSP header: `default-src 'self'`. |
| CSRF | SameSite=Strict on refresh cookie. Origin check on API requests. No state-changing GET routes. |
| Mass assignment | Zod schema whitelist on every POST/PUT body. Extra fields stripped before DB insert. |
| Path traversal | No file system operations on user-supplied paths. PDF export is server-generated, not file serving. |
| Rate limiting | express-rate-limit: 10 req/min on `/auth/login` (anti-brute-force), 100 req/min general. |

#### 8.3 Secrets Management

- All secrets (`JWT_SECRET`, `TURSO_CONDUCTOR_URL`, `CONDUCTOR_TOKEN`, `RESEND_API_KEY`, `AES_KEY`) in environment variables only.
- Never committed to git. `.env.example` with placeholder keys checked in as documentation.
- On Render/Vercel: secrets set via platform environment variable UI (not via config files).
- Turso tenant auth tokens stored AES-256-GCM encrypted in conductor DB. Decrypted in-memory only.

---

### 9. Kiro AI Agent Instructions

#### 9.1 Build Phase 1 — Specification for Kiro

**Instruction for Kiro Agent: Phase 1 Scope**

Build Phase 1 of the VLab platform as defined in this document. Phase 1 scope:

1. Turso conductor DB + per-tenant DB setup using Drizzle ORM schemas in Section 5.
2. Express API: auth routes (Section 6.2), student routes (Section 6.3).
3. Tenant resolver middleware (Section 4.3).
4. React frontend: Login page, Student Dashboard, Pendulum Simulation page.
5. Pendulum physics engine per Section 3.1 using usePendulum hook pattern in Section 7.3.

#### 9.2 File Structure

**Monorepo Structure:**

```
vlab/
├── apps/
│   ├── web/                    # React frontend (Vite)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ui/         # Design system primitives
│   │   │   │   ├── simulations/  # Canvas simulation components
│   │   │   │   └── shared/     # ObservationSheet, Quiz, etc.
│   │   │   ├── hooks/          # usePendulum, useProjectile, etc.
│   │   │   ├── pages/          # Route-level components
│   │   │   ├── stores/         # Zustand stores
│   │   │   └── services/       # API client (React Query hooks)
│   └── api/                    # Node.js Express backend
│       ├── src/
│       │   ├── db/             # Drizzle schemas + client factory
│       │   ├── middleware/     # auth, tenant, validation, rateLimit
│       │   ├── routes/         # auth, student, teacher, admin
│       │   ├── services/       # pdfReport, emailOtp, tenantResolver
│       │   └── utils/          # crypto, jwt, zod schemas
│       └── drizzle/            # Migration files
├── packages/
│   └── shared/                 # Types shared between web and api
├── .github/workflows/          # CI/CD pipelines
└── turso-scripts/              # DB provisioning scripts
```

#### 9.3 Environment Variables

| Variable | Description & Example |
|----------|----------------------|
| NODE_ENV | production \| development \| test |
| PORT | 3001 (API server port) |
| JWT_SECRET | 256-bit random hex string. Generate: `openssl rand -hex 32` |
| JWT_REFRESH_SECRET | Separate 256-bit secret for refresh tokens |
| CONDUCTOR_TURSO_URL | libsql://conductor-db-xxx.turso.io |
| CONDUCTOR_TURSO_TOKEN | eyJh... (Turso auth token for conductor DB) |
| AES_ENCRYPTION_KEY | 32-byte hex key for encrypting tenant tokens |
| RESEND_API_KEY | re_xxxx... (from resend.com dashboard) |
| FROM_EMAIL | noreply@vlab.in |
| FRONTEND_URL | https://{slug}.vlab.in (dynamic, used in CORS) |
| CORS_ORIGIN_PATTERN | ^https:\\/\\/[a-z0-9-]+\\.vlab\\.in$ |

#### 9.4 Kiro Antigravity Config

**kiro.config.json**

```json
{
  "projectName": "vlab",
  "stack": {
    "frontend": "react-vite-typescript",
    "backend": "node-express-typescript",
    "database": "turso-drizzle",
    "styling": "tailwindcss"
  },
  "phases": [
    {
      "id": "phase1",
      "name": "Auth + Dashboard + Pendulum",
      "tasks": [
        "setup-monorepo",
        "setup-turso-conductor-schema",
        "setup-tenant-db-schema",
        "implement-tenant-resolver-middleware",
        "implement-auth-routes",
        "implement-student-routes",
        "implement-login-page",
        "implement-student-dashboard",
        "implement-pendulum-simulation"
      ]
    }
  ],
  "security": {
    "requireZodValidation": true,
    "requireJwtOnProtectedRoutes": true,
    "requireTenantIsolation": true
  }
}
```

---

### 10. Delivery Timeline & Milestones

#### 10.1 Phase 1 — Foundation (Weeks 1-3)

| Week | Deliverable | Owner | Done Criteria |
|------|-------------|-------|---------------|
| Week 1 | Repo setup, Turso schemas, tenant resolver, auth API | Backend | Login API returns JWT, tenant DB isolated |
| Week 1 | Design system, Tailwind config, Login page | Frontend | Login page renders, calls API, stores token |
| Week 2 | Student dashboard + experiment listing API | Full Stack | Dashboard shows assigned experiments with status |
| Week 2 | Pendulum physics engine + Canvas renderer | Frontend | Pendulum swings at correct T for all slider values |
| Week 3 | Observation sheet + assessment + scoring API | Full Stack | Student completes experiment, gets auto-graded score |
| Week 3 | End-to-end Phase 1 test: login → simulate → score | QA | Full student flow works without errors |

#### 10.2 Phase 2 — Teacher Portal (Weeks 4-5)

| Deliverable | Notes |
|-------------|-------|
| Teacher login + dashboard | Separate role-based routing from student portal |
| Assignment creation flow | Experiment select + class section + due date picker |
| Student roster with live completion | Polling or SSE for real-time update |
| Projectile + Ohm's Law simulations | Per specs in Section 3.2 and 3.3 |
| PDF report generation | Puppeteer on Render worker. One-click download. |

#### 10.3 Phase 3 — Admin Portal (Week 6)

| Deliverable | Notes |
|-------------|-------|
| School admin portal | User CRUD, bulk CSV student import |
| School-wide analytics | Completion rates, score distribution charts |
| Onboarding automation | Script to provision Turso DB + conductor record for new school |
| Production hardening | CORS lockdown, rate limits tuned, error monitoring via Sentry |

#### 10.4 Definition of Done — Per Feature

- All API routes have Zod validation and return typed responses
- All DB queries use Drizzle ORM parameterized queries — no raw SQL
- Frontend components have error boundaries and loading/empty states
- Simulations produce physics-accurate results (verified against NCERT textbook values)
- PDF reports open correctly in Chrome and Adobe Reader
- All secrets are in env vars — no hardcoded credentials
- Lighthouse score ≥ 85 on Performance, Accessibility, Best Practices for main student pages

---

### 11. Appendix

#### A. Physics Formula Reference (NCERT Sources)

| Experiment | Formula | Source | Key Variables |
|------------|---------|--------|---------------|
| Pendulum | T = 2π√(L/g) | NCERT Class 9 Ch 8 | T=period(s), L=length(m), g=gravity(m/s²) |
| Pendulum (large angle) | Numerical RK4 integration of θ̈ = -(g/L)sin(θ) | NCERT Class 11 Ch 14 | θ = angle(rad) |
| Projectile height | H = h₀ + v₀²sin²(θ)/(2g) | NCERT Class 11 Ch 4 | H=max height, v₀=launch speed |
| Projectile range | R = v₀cos(θ) × T | NCERT Class 11 Ch 4 | R=range(m), T=flight time(s) |
| Projectile time | T = [v₀sin(θ) + √(v₀²sin²(θ)+2gh₀)] / g | NCERT Class 11 Ch 4 | T=flight time(s) |
| Ohm's Law | I = V/R | NCERT Class 10 Ch 12 | I=current(A), V=voltage(V), R=resistance(Ω) |
| Power | P = V×I = V²/R = I²R | NCERT Class 10 Ch 12 | P=power(W) |
| Series R | R_total = R₁ + R₂ + ... Rₙ | NCERT Class 10 Ch 12 | R in same path |
| Parallel R | 1/R_total = 1/R₁ + 1/R₂ + ... 1/Rₙ | NCERT Class 10 Ch 12 | R in different paths |

#### B. Turso Free Tier Limits Reference

| Limit | Value |
|-------|-------|
| Databases per organization | 100 |
| Total storage | 5 GB across all DBs |
| Rows read per month | 1 billion |
| Rows written per month | 25 million |
| Max DB size per database | No hard limit within 5GB total |
| Estimated schools supported | 90–95 schools at ₹0 infra cost |
| Estimated data per school (MVP) | ~10MB per school for text/scores data |

#### C. Turso Drizzle Setup Commands

**Terminal Commands:**

```bash
# Install dependencies
npm install drizzle-orm @libsql/client
npm install -D drizzle-kit

# Create a new tenant database (run during school onboarding)
turso db create vlab-school-{slug}
turso db show vlab-school-{slug}  # get URL
turso db tokens create vlab-school-{slug}  # get auth token

# Push schema to tenant DB
npx drizzle-kit push --config=drizzle-tenant.config.ts

# Push schema to conductor DB
npx drizzle-kit push --config=drizzle-conductor.config.ts
```

#### D. VPS Migration Path (Zero Code Rewrite)

| Step | Command / Action |
|------|------------------|
| Export school's Turso DB | `turso db shell {db-name} .dump > school-export.sql` |
| Provision VPS (DigitalOcean Mumbai) | 4GB RAM, 2 vCPU Droplet at ₹1,400/month |
| Install sqld (libSQL server) | `docker run -p 8080:8080 ghcr.io/tursodatabase/sqld` |
| Import dump | `sqlite3 vlab-school.db < school-export.sql` |
| Update conductor record | `UPDATE schools SET turso_url='http://vps-ip:8080' WHERE slug='school-slug'` |
| Zero downtime | Old Turso DB stays alive during migration. DNS switch is instant. |

---

**VLab Product Requirements & Technical Design Document · v1.0 · Ready for Kiro**
