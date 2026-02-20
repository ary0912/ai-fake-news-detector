# Architecture & Technical Deep Dive

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Browser                             │
│                    (React SPA @ :3000)                          │
└────────────────────────────────────────┬──────────────────────────┘
                                         │
                                    HTTP/JSON
                                         │
        ┌────────────────────────────────▼──────────────────────┐
        │           API Gateway (Express.js @ :5000)            │
        │  ┌──────────────────────────────────────────────────┐ │
        │  │  CORS | Helmet | Rate Limiting | Auth         │ │
        │  └──────────────────────────────────────────────────┘ │
        │                                                       │
        │  ┌────────────┬─────────────┬───────────────────┐  │
        │  │            │             │                   │  │
        │  ▼            ▼             ▼                   ▼  │
        │ Routes      Routes         Routes             Routes│
        │  /auth       /analyze       /history           /api │
        │   │            │             │                      │
        │   ▼            ▼             ▼                      │
        │ Controllers (Handle requests)                      │
        │   │            │             │                      │
        │   ▼            ▼             ▼                      │
        │ Services (Business Logic)                         │
        │ - AuthService          - AnalysisService         │
        │ - User extraction      - Text analysis           │
        │ - JWT generation       - ML inference            │
        │   │            │             │                      │
        │   └────────────┼─────────────┘                      │
        │                ▼                                    │
        │  ┌──────────────────────────────────────────────┐  │
        │  │  Models (Database Layer)                     │  │
        │  │  - User.js                                   │  │
        │  │  - Analysis.js                               │  │
        │  │  - Feedback.js                               │  │
        │  └──────────────────────────────────────────────┘  │
        │                   │                                │
        └───────────────────┼────────────────────────────────┘
                            │
                       PostgreSQL
                        (pg pool)
                            │
        ┌───────────────────▼──────────────────┐
        │    PostgreSQL Database @ :5432       │
        │  ┌────────────────────────────────┐ │
        │  │ Tables:                        │ │
        │  │ - users (auth & profiles)      │ │
        │  │ - analyses (predictions)       │ │
        │  │ - feedback (user corrections)  │ │
        │  │                                │ │
        │  │ Indexes on FK & timestamps     │ │
        │  └────────────────────────────────┘ │
        └────────────────────────────────────┘
```

## Request Flow: Text Analysis

```
1. User pastes text into form
   ├─ Frontend validates input (length check)
   └─ Sends: POST /api/analyze { text: "..." }

2. Express receives request
   ├─ Rate limiter checks request frequency
   ├─ Validator middleware checks text length
   └─ Passes to analysisController.analyze()

3. Controller orchestrates the process
   ├─ Calls AnalysisService.analyzeText(text)
   └─ Receives: { prediction, confidence, explanation }

4. Service performs AI analysis
   ├─ Sanitizes text input
   ├─ Checks for fake news indicators:
   │  ├─ Sensational language
   │  ├─ Unverified claims
   │  ├─ Emotional language
   │  ├─ Excessive capitalization
   │  └─ URL density
   ├─ Calculates confidence score (0-100%)
   └─ Generates user-friendly explanation

5. Controller stores result (if authenticated)
   ├─ Calls Analysis.create(userId, text, ...)
   └─ Database INSERT into analyses table

6. Response sent to frontend
   ├─ Status: 200 OK
   └─ Body: {
       success: true,
       data: {
         prediction: "Real" | "Fake",
         confidence: 75,
         explanation: "...",
         createdAt: "2026-02-20T..."
       }
     }

7. Frontend displays result
   ├─ Shows prediction badge (color-coded)
   ├─ Displays confidence bar
   └─ Explains the analysis
```

## Authentication Flow

```
1. User submits registration form
   └─ POST /api/auth/register
      { name, email, password }

2. Backend validates input
   ├─ Check password strength (8+ chars, 1 uppercase, 1 number)
   ├─ Check email format
   ├─ Check email not already registered
   └─ Reject if invalid

3. Password is hashed
   ├─ bcrypt.hash(password, 10 rounds)
   └─ Result: $2b$10$... (60 chars)

4. User stored in database
   ├─ INSERT into users (name, email, password_hash)
   └─ Returns: user record with id

5. JWT token generated
   ├─ payload: { id, email, role }
   ├─ secret: JWT_SECRET from environment
   ├─ expires_in: 7d
   └─ Returns: eyJhbGc... (token)

6. Response to frontend
   ├─ Status: 201 Created
   └─ Body: {
       success: true,
       data: {
         user: { id, name, email, role },
         token: "eyJhbGc..."
       }
     }

7. Frontend stores token
   ├─ localStorage.setItem('token', token)
   ├─ localStorage.setItem('user', userJSON)
   └─ Redirects to /analyze

8. Future requests include token
   ├─ Header: Authorization: Bearer eyJhbGc...
   ├─ JWT middleware verifies signature
   ├─ Extracts user data
   └─ Attached to req.user
```

## Database Schema

### Users Table
```sql
users (
  id: serial PRIMARY KEY,
  name: varchar(255) NOT NULL,
  email: varchar(255) UNIQUE NOT NULL,
  password_hash: varchar(255) NOT NULL,
  role: varchar(50) DEFAULT 'user',
  created_at: timestamp DEFAULT NOW(),
  updated_at: timestamp DEFAULT NOW()
)
```

### Analyses Table
```sql
analyses (
  id: serial PRIMARY KEY,
  user_id: integer REFERENCES users(id) ON DELETE SET NULL,
  text: text NOT NULL,
  prediction: varchar(50) NOT NULL,
  confidence: decimal(5, 2) NOT NULL,
  explanation: text,
  created_at: timestamp DEFAULT NOW()
)
```

### Feedback Table
```sql
feedback (
  id: serial PRIMARY KEY,
  analysis_id: integer NOT NULL REFERENCES analyses(id),
  user_id: integer REFERENCES users(id) ON DELETE SET NULL,
  comment: text,
  created_at: timestamp DEFAULT NOW()
)
```

## Key Design Decisions

### 1. Separation of Concerns
- **Routes**: Only define endpoints, delegate to controllers
- **Controllers**: Handle request/response, coordinate services
- **Services**: Pure business logic, no HTTP knowledge
- **Models**: Only database operations
- **Middleware**: Cross-cutting concerns (auth, validation, errors)

This makes code testable, maintainable, and scalable.

### 2. Authentication Security
- Passwords hashed with bcrypt (not reversible)
- JWT tokens stateless (no server-side session needed)
- Token expiration (7 days) forces re-authentication
- Rate limiting prevents brute force attacks
- Middleware validates token on protected routes

### 3. Input Validation
- Whitelist approach (only accept known good data)
- Server-side validation (not just frontend)
- Sanitization (remove HTML/script tags)
- Length limits prevent oversized payloads
- Type checking prevents injection attacks

### 4. Error Handling
- Centralized error middleware
- Custom ApiError class for consistency
- Production mode hides sensitive details
- Development mode includes stack traces
- HTTP status codes reflect error type

### 5. Rate Limiting
- `/analyze` endpoint: 100 requests per 15 minutes
- `/auth` endpoints: 5 failed attempts per 15 minutes
- Prevents abuse without breaking legitimate use
- Stock limit includes rate limiting info in response

### 6. Database Design
- Foreign key constraints maintain integrity
- Indexes on frequently queried columns
- ON DELETE CASCADE for feedback (cleanup)
- ON DELETE SET NULL for user analyses (preserve data)
- Timestamps auto-populated and auto-updated

## Performance Considerations

### Current Bottlenecks
1. **ML Analysis**: Rule-based (no real model)
   - Solution: Integrate transformers with model caching

2. **Database Queries**: Not optimized for large datasets
   - Solution: Add pagination, caching layer (Redis)

3. **Frontend Rendering**: Full page refresh on navigation
   - Solution: React Router already handles this

### Optimization Opportunities
```javascript
// Cache analysis results for same text
const analysisCache = new Map();

// Use connection pooling (already done)
const pool = new Pool({ max: 20 });

// Add Redis for user sessions
// Add ElasticSearch for analysis search
// CDN for static assets
// Backend horizontal scaling
```

## Security Checklist

- ✅ JWT for authentication
- ✅ bcrypt for passwords (not MD5/SHA)
- ✅ Parameterized queries (prevent SQL injection)
- ✅ Input validation and sanitization
- ✅ CORS configured
- ✅ Helmet.js security headers
- ✅ Rate limiting on sensitive endpoints
- ✅ Environment variables (secrets not in code)
- ✅ HTTPS-ready (needs reverse proxy in production)
- ✅ Error messages don't leak sensitive info
- ✅ Password requirements enforced
- ✅ Token expiration set

## Testing Strategy

### Unit Tests
- Validate input/output of services
- Mock database calls
- Test error cases

### Integration Tests
- Test API endpoints end-to-end
- Real database (test instance)
- Verify request/response cycle

### Load Tests
- Verify rate limiting works
- Check database connection pooling
- Monitor memory usage

## Deployment Checklist

Before deploying to production:

1. **Environment Variables**
   - [ ] Strong JWT_SECRET generated
   - [ ] DATABASE_URL points to production DB
   - [ ] NODE_ENV=production
   - [ ] FRONTEND_URL configured

2. **Database**
   - [ ] Production PostgreSQL instance
   - [ ] Backups configured
   - [ ] Schema migrated
   - [ ] Indexes created

3. **Security**
   - [ ] HTTPS enabled (SSL cert)
   - [ ] Firewall rules configured
   - [ ] Rate limits adjusted for scale
   - [ ] Monitoring/logging set up

4. **Optimization**
   - [ ] Frontend minified/bundled
   - [ ] CDN for static assets
   - [ ] Database connection pooling tuned
   - [ ] Caching strategy implemented

---

For more details, see [README.md](README.md) and [SETUP.md](SETUP.md).
