# Alumni Influencer Platform

A full-stack university alumni analytics platform (Node.js / Express / MongoDB / EJS). Alumni maintain live professional profiles that the university uses to detect curriculum skills gaps, track industry trends, and plan strategic development.

---

## Architecture

The application follows a strict **MVC pattern** with a clear three-layer split:

```
┌─────────────────────────────────────────────┐
│              Browser / API Client           │
└────────────────────┬────────────────────────┘
                     │ HTTP
┌────────────────────▼────────────────────────┐
│           Express.js Web Layer              │
│  routes/web/   → EJS server-rendered pages  │
│  routes/api/   → JSON REST API              │
│  middlewares/  → auth, CSRF, rate limit     │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│         Service / Business Logic            │
│  services/analyticsService.js               │
│  services/winnerService.js                  │
└────────────────────┬────────────────────────┘
                     │ Mongoose
┌────────────────────▼────────────────────────┐
│               MongoDB Database              │
│  models/ — User, Profile, Employment,       │
│  Degree, Certification, Licence, Course,    │
│  Bid, ApiKey, ApiUsageLog                   │
└─────────────────────────────────────────────┘
```

**Key separation decisions:**
- Web routes and API routes are entirely separate. Browser users authenticate via session cookies; API consumers use scoped Bearer tokens. Neither can use the other's auth method.
- The analytics service is the single data-access layer for both the web dashboard and the JSON API, so query logic is not duplicated.
- Sensitive operations (token hashing, winner selection) live in `utils/` and `services/` so controllers stay thin.

```
alumni-api/
├── config/          # DB, session store, mailer, Swagger setup, Multer
├── controllers/     # Request handlers — auth, profile, bidding, dashboard, developer, admin
├── middlewares/     # requireAuth, requireAdmin, requireApiKey, requireScope, CSRF, rate limit, error handler
├── models/          # Mongoose schemas
├── routes/
│   ├── api/         # /api/v1/* — JSON, Bearer-token protected
│   └── web/         # / — EJS server-rendered, session-protected
├── services/        # analyticsService (aggregations), winnerService (bid resolution)
├── utils/           # token.js (crypto), date.js (helpers)
├── validators/      # express-validator rule sets per form
├── views/           # EJS templates
│   ├── layouts/main.ejs
│   ├── partials/    # navbar, flash
│   ├── auth/        # register, login, verify, forgot-password, reset-password
│   ├── dashboard/   # index, analytics, charts, alumni
│   ├── developer/   # api-keys, usage-logs
│   ├── profile/     # view, edit
│   └── errors/      # 404, 500
└── public/
    ├── css/style.css
    └── uploads/     # profile images
```

---

## Prerequisites

- Node.js 18+
- MongoDB 6+ (local) or a MongoDB Atlas URI
- An SMTP account (Mailtrap recommended for development) for email verification and password reset

---

## Setup

```bash
# 1. Clone and install
git clone <repo-url>
cd alumni-api
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — see Environment Variables table below

# 3. Start the development server
npm run dev

# 4. Open the app
# Web:     http://localhost:3000
# Swagger: http://localhost:3000/api-docs
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | HTTP port the server listens on (default `3000`) |
| `NODE_ENV` | Yes | `development` or `production`. Controls cookie `secure` flag and error detail visibility |
| `MONGODB_URI` | Yes | Full MongoDB connection string. Session data is also stored here via connect-mongo |
| `SESSION_SECRET` | Yes | Long random string used to sign and verify session cookies. Changing this invalidates all active sessions |
| `BASE_URL` | Yes | Public root URL of the app — used to build email verification and password-reset links |
| `MAIL_HOST` | Yes | SMTP hostname (e.g. `smtp.mailtrap.io` for dev, `smtp.sendgrid.net` for prod) |
| `MAIL_PORT` | Yes | SMTP port — typically `587` (STARTTLS) or `465` (SSL) |
| `MAIL_USER` | Yes | SMTP username |
| `MAIL_PASS` | Yes | SMTP password |
| `MAIL_FROM` | Yes | Sender address shown on outgoing emails |
| `ALLOWED_EMAIL_DOMAINS` | Yes | Comma-separated list of email domains permitted to register (e.g. `westminster.ac.uk,my.westminster.ac.uk`) |

> **Note:** In development, if email delivery fails, verification and reset links are logged to the terminal so you can test without a real SMTP account.

---

## Database Schema

All collections are normalised to **Third Normal Form (3NF)**. Profile sub-entities (Employment, Degree, etc.) are stored as separate collections linked by `profileId` rather than embedded arrays — this allows efficient cross-alumni aggregation queries without unwinding nested documents.

### Entity Relationship

```
User ──────────── Profile (1:1)
                     │
          ┌──────────┼──────────┬──────────┬──────────┐
          │          │          │          │          │
      Employment  Degree  Certification Licence  Course

User ──── Bid (many bids per user, one per date)
User ──── ApiKey (many keys per user)
ApiKey ── ApiUsageLog (one log entry per API call)
```

### Key Schema Details

**User**
- `passwordHash` — bcrypt hash (12 rounds). Raw password never stored.
- `verificationToken` / `resetToken` — SHA-256 hash of the cryptographically random token emailed to the user. The raw token travels only in the email link; the hash is what's stored and compared.
- `verificationExpiry` / `resetExpiry` — tokens expire after 24h (verification) and 1h (reset).

**Profile**
- `isFeaturedToday` — set by the midnight cron job when a bid wins. Cleared on the next cycle.
- `appearanceCountMonth` / `appearanceMonth` — track how many times this month a user has won, enforcing the 3-per-month (or 4 with admin grant) limit.

**ApiKey**
- `keyHash` — SHA-256 of the raw API key. The raw key is shown once at creation and never persisted.
- `keyPrefix` — first 12 characters of the raw key, stored in plain text for display in the UI.
- `scopes` — array of permission strings. Validated on every request by `requireScope` middleware.

**Bid**
- `bidDate` — date string `YYYY-MM-DD` representing tomorrow's featured slot.
- `status` — `pending → winning/outbid` (updated by `refreshBidStatusesForTomorrow`) `→ won/lost` (set at midnight by the cron job).

---

## API Endpoints

### No Authentication Required
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Returns `{ status: "ok" }` — service health check |

### Mobile AR App — scope: `read:alumni_of_day`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/featured-alumnus` | Today's featured alumnus with profile, employment, and certifications |

**Example response:**
```json
{
  "success": true,
  "data": {
    "profile": { "bio": "...", "linkedinUrl": "...", "profileImage": "/uploads/..." },
    "user": { "fullName": "Jane Doe" },
    "employment": [...],
    "certifications": [...]
  }
}
```

### Analytics Dashboard — scope: `read:analytics`
| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| GET | `/api/v1/analytics/overview` | — | Total alumni, certifications, employment records, featured count |
| GET | `/api/v1/analytics/top-job-titles` | — | Top 10 job titles by count |
| GET | `/api/v1/analytics/top-employers` | — | Top 10 employers by alumni count |
| GET | `/api/v1/analytics/top-certifications` | — | Top 10 certifications |
| GET | `/api/v1/analytics/top-certification-providers` | — | Top 10 certification providers |
| GET | `/api/v1/analytics/certification-trends` | — | Monthly certification completion counts |
| GET | `/api/v1/analytics/alumni-list` | `programme`, `graduationYear`, `industrySector` | Filtered alumni list |
| GET | `/api/v1/analytics/industry-sectors` | — | Employment counts grouped by industry sector |
| GET | `/api/v1/analytics/geographic-distribution` | — | Alumni counts grouped by location |
| GET | `/api/v1/analytics/skills-gap` | — | Post-graduation skills (certifications + courses) — curriculum gap signal |
| GET | `/api/v1/analytics/filter-options` | — | Distinct programmes and graduation years for filter dropdowns |

**Authentication header:**
```
Authorization: Bearer aip_<your-key>
```

**Error responses:**
- `401` — missing, invalid, revoked, or expired API key
- `403` — key exists but lacks the required scope
- `429` — rate limit exceeded

Full interactive documentation: `/api-docs` (Swagger UI)

---

## API Key Scoping

The permission system prevents key cross-use between client applications:

| Client Platform | Required Scopes | Blocked From |
|---|---|---|
| Mobile AR App | `read:alumni_of_day` | All analytics endpoints |
| Analytics Dashboard | `read:alumni`, `read:analytics` | `/featured-alumnus` |
| Donation Portal | `read:donations` | Alumni and analytics endpoints |

Generate scoped keys at `/developer/api-keys`. Each key must have at least one scope. The `requireScope(scope)` middleware on every protected route returns a descriptive 403 if the key lacks the permission — it does not fall back or degrade silently.

---

## Security Design

| Concern | Implementation |
|---|---|
| Password storage | bcrypt, 12 salt rounds |
| Session security | httpOnly cookie, sameSite=lax, secure in production, MongoDB-backed store |
| CSRF | csurf middleware on all web POST routes; token passed in form body or query string for multipart uploads |
| API key storage | SHA-256 hash stored; raw key shown once and never persisted |
| Email tokens | 32-byte cryptographically random (`crypto.randomBytes`), SHA-256 hashed before storage, short-lived |
| Input validation | express-validator on every form; sanitised before DB write |
| Security headers | Helmet.js (CSP disabled for Chart.js CDN) |
| Rate limiting | express-rate-limit on all `/api/v1/` routes |
| Access control | `requireAuth` (session), `requireAdmin` (role check), `requireApiKey` + `requireScope` (API) |

---

## Testing Key Flows

**Registration and email verification**
1. Register at `/register` with a permitted domain email
2. Copy the verification link from the terminal (dev mode)
3. Open the link → account verified → log in

**Password reset**
1. Visit `/forgot-password` and submit your email
2. Copy the reset link from the terminal
3. Open the link and set a new password

**Bidding**
1. Log in and go to `/bidding`
2. Place a bid for tomorrow's slot (you see only your own amount)
3. Use the "Run Winner Selection" button to simulate midnight
4. Check the home page — featured alumnus is now shown

**API access**
1. Go to `/developer/api-keys` and generate a key with the required scope
2. Copy the raw key (shown once only)
3. Use it in Postman or curl:
```bash
curl -H "Authorization: Bearer aip_<your-key>" http://localhost:3000/api/v1/featured-alumnus
```

---

## Author

Isindu Nimandith
