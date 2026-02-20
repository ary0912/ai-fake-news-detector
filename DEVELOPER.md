# Developer Reference

Quick reference for common development tasks.

## 📋 NPM Scripts

### Backend (Development)
```bash
npm run dev                    # Start backend with auto-reload (nodemon)
npm run start                  # Start production backend
npm test                       # Run all tests with coverage report
npm run test:watch            # Run tests continuously (watch mode)
```

### Frontend
```bash
npm run frontend:install      # Install frontend dependencies
npm run frontend:start        # Start frontend dev server (:3000)
npm run frontend:build        # Build production bundle
```

### Docker
```bash
npm run docker:build          # Build Docker images
npm run docker:up             # Start all containers
npm run docker:down           # Stop all containers
```

---

## 🔄 Request/Response Cycle

### Example: POST /api/analyze

**Frontend (React)**
```javascript
import { analysisService } from '../services/api';

const response = await analysisService.analyze(text);
// {
//   success: true,
//   data: {
//     prediction: "Real" | "Fake",
//     confidence: 75,
//     explanation: "...",
//     createdAt: "2026-02-20T..."
//   }
// }
```

**Backend Flow**
```javascript
// routes/analysisRoutes.js
router.post('/', validateAnalyze, handleValidationErrors, analysisController.analyze);

// controllers/analysisController.js
const { prediction, confidence, explanation } = 
  await AnalysisService.analyzeText(text);

if (userId) {
  await Analysis.create(userId, text, prediction, confidence, explanation);
}

return { success: true, data: { prediction, confidence, explanation } };

// models/Analysis.js
const result = await db.query(
  'INSERT INTO analyses (...) VALUES (...) RETURNING *',
  [userId, text, prediction, confidence, explanation]
);
```

---

## 🔐 Authentication Flow

### Register
```javascript
// Frontend
await authService.register(name, email, password);
// Stores token and user in localStorage
// Redirects to /analyze

// Backend
1. Validate input
2. Check if email exists → Reject if yes
3. Hash password with bcrypt
4. Insert user into database
5. Generate JWT token
6. Return user + token
```

### Login
```javascript
// Frontend
const { user, token } = await authService.login(email, password);

// Backend
1. Find user by email
2. Compare provided password with hash
3. If match: Generate JWT, return user + token
4. If no match: Return 401 Unauthorized
```

### Protected Routes
```javascript
// Frontend - api.js interceptor automatically adds token
const token = localStorage.getItem('token');
config.headers.Authorization = `Bearer ${token}`;

// Backend - middleware verifies token
const token = req.headers['authorization']?.split(' ')[1];
jwt.verify(token, JWT_SECRET); // Throws if invalid/expired
```

---

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    "id": 123,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Invalid email or password",
  "statusCode": 401
}
```

### Status Codes
- `200` - OK, operation succeeded
- `201` - Created, new resource made
- `400` - Bad Request, validation error
- `401` - Unauthorized, needs authentication
- `403` - Forbidden, not allowed
- `404` - Not Found, resource doesn't exist
- `409` - Conflict, email already registered
- `500` - Server Error

---

## 🛠️ Common Tasks

### Add a New API Endpoint

1. **Create route** (`backend/src/routes/newRoutes.js`)
```javascript
const express = require('express');
const newController = require('../controllers/newController');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.get('/:id', authenticateToken, newController.getItem);

module.exports = router;
```

2. **Create controller** (`backend/src/controllers/newController.js`)
```javascript
const { catchAsync, ApiError } = require('../utils/errors');

const newController = {
  getItem: catchAsync(async (req, res) => {
    const { id } = req.params;
    const item = await Item.findById(id);
    if (!item) throw new ApiError('Not found', 404);
    
    res.json({ success: true, data: item });
  }),
};

module.exports = newController;
```

3. **Create model** (`backend/src/models/Item.js`)
```javascript
const db = require('../config/database');

class Item {
  static async findById(id) {
    const result = await db.query('SELECT * FROM items WHERE id = $1', [id]);
    return result.rows[0];
  }
}

module.exports = Item;
```

4. **Register route** (`backend/src/app.js`)
```javascript
const newRoutes = require('./routes/newRoutes');
app.use('/api/new', newRoutes);
```

5. **Add validation** (`backend/src/middleware/validation.js`)
```javascript
const validateNewItem = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name required'),
];
```

### Add a New Frontend Page

1. **Create page component** (`frontend/src/pages/NewPage.js`)
```javascript
import React, { useEffect, useState } from 'react';
import './NewPage.css';

export default function NewPage() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    // Fetch data
  }, []);
  
  return <div className="new-page">...</div>;
}
```

2. **Add CSS** (`frontend/src/pages/NewPage.css`)
```css
.new-page {
  /* Styles */
}
```

3. **Register route** (`frontend/src/App.js`)
```javascript
import NewPage from './pages/NewPage';

<Route path="/new" element={<NewPage />} />
```

---

## 🧪 Testing

### Test a Service
```javascript
// backend/tests/item.test.js
describe('ItemService', () => {
  it('should fetch item by id', async () => {
    const item = await Item.findById(1);
    expect(item).toBeDefined();
    expect(item.id).toBe(1);
  });
});

npm test
```

### Test an API Endpoint
```javascript
describe('GET /api/items/:id', () => {
  it('should return 404 for non-existent item', async () => {
    const response = await request(app).get('/api/items/99999');
    expect(response.status).toBe(404);
  });
});
```

---

## 🐛 Debugging

### Backend
```javascript
// Add console logs
console.log('Data:', { userId, text });

// Use debugger
node --inspect backend/src/index.js
// Then open chrome://inspect in Chrome

// Check logs
npm run dev  // See output in terminal

// Database query logging (automatic)
// See query time and rows affected in console
```

### Frontend
```javascript
// React DevTools extension
// Check in Chrome DevTools → Console

// API debugging
// Network tab → see requests/responses

// State debugging
// Redux DevTools (if using Redux)

// Console logs
console.log('Component mounted', props);
console.error('Error occurred', error);
```

---

## 📦 Adding Dependencies

### Backend
```bash
npm install express-cors-package
npm install --save-dev testing-library
```

### Frontend
```bash
npm run frontend:install  # First, go to frontend directory
# cd frontend && npm install react-new-library
```

---

## 🔍 Code Organization

### When to use each layer

**Models** - Pure database operations
```javascript
// ✅ Good
User.findByEmail(email)
User.create(name, email)

// ❌ Bad
sendEmail(user)
validateInput(user)
```

**Services** - Business logic and rules
```javascript
// ✅ Good
AuthService.register(name, email, password)
// - Validates input
// - Checks email not used
// - Hashes password
// - Creates user
// - Generates token

// ❌ Bad
AuthService.findUser(email)  // Use model instead
```

**Controllers** - Request handling
```javascript
// ✅ Good
const result = await AuthService.register(...);
res.json({ success: true, data: result });

// ❌ Bad
const hashedPw = await bcrypt.hash(password);  // Use service
```

**Middleware** - Cross-cutting concerns
```javascript
// ✅ Good
authenticateToken  // Auth
validateInput      // Validation
errorHandler       // Error handling

// ❌ Bad
preventCaching    // Use Helmet instead
logAllRequests    // Too specific
```

---

## 🚀 Performance Tips

### Database
```javascript
// ✅ Use indexes on frequently queried columns
CREATE INDEX idx_analyses_user_id ON analyses(user_id);

// ✅ Use LIMIT/OFFSET for pagination
SELECT * FROM analyses LIMIT 20 OFFSET 0;

// ❌ Don't fetch unnecessary columns
SELECT * FROM users;  // Bad

// ✅ Do fetch only what you need
SELECT id, name, email FROM users;  // Good
```

### Frontend
```javascript
// ✅ Code splitting
const NewPage = React.lazy(() => import('./pages/NewPage'));

// ✅ Memoization for expensive components
const MemoizedResultCard = React.memo(ResultCard);

// ✅ useCallback to prevent unnecessary re-renders
const handleAnalyze = useCallback(() => { ... }, []);

// ❌ Avoid rendering all items
{items.map(item => <Item key={item.id} {...item} />)}  // OK

// ✅ Pagination
{items.slice(0, 20).map(...)}  // Better
```

---

## 📝 Commit Conventions

```
feat: Add new feature description
fix: Fix bug description
refactor: Improve code structure
docs: Update documentation
test: Add/modify tests
style: Format code
chore: Dependencies, build config

Examples:
git commit -m "feat: Add user feedback API endpoint"
git commit -m "fix: Correct JWT expiration time"
git commit -m "refactor: Extract service method"
```

---

## 🔗 Useful Links

- [Express Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Introduction](https://jwt.io/introduction)
- [REST API Best Practices](https://restfulapi.net/)

---

For full documentation, see [README.md](README.md) and [ARCHITECTURE.md](ARCHITECTURE.md).
