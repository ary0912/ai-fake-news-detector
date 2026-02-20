# CredCheck 🔍

**A production-ready full-stack application for detecting fake news and analyzing text credibility.**

CredCheck uses machine learning to analyze news articles and text for signs of misinformation, providing users with a credibility score, confidence percentage, and detailed explanation.

---

## 🎯 Features

- **Text Analysis**: Paste any news article or text to receive a credibility assessment
- **Credibility Score**: Real vs Fake classification with confidence percentage
- **User Accounts**: Register, login, and maintain analysis history
- **Analysis History**: Track all past analyses with timestamps
- **Feedback System**: Mark predictions as correct/incorrect to improve the model
- **RESTful API**: Clean, well-documented API endpoints
- **Production Security**: JWT authentication, password hashing, input validation, rate limiting
- **Docker Ready**: Complete Docker setup for easy deployment

---

## 🏗️ Architecture

### Backend (Node.js + Express + PostgreSQL)
- **Clean Architecture**: Separation of concerns with controllers, services, and models
- **JWT Authentication**: Secure token-based authentication
- **Database**: PostgreSQL with proper schema and indexing
- **Input Validation**: Express-validator with comprehensive rules
- **Error Handling**: Centralized error handler with proper HTTP status codes
- **Rate Limiting**: Protection against abuse on analysis endpoint
- **Security**: Helmet.js, bcrypt password hashing, CORS configuration

### Frontend (React)
- **Landing Page**: Clear value proposition and call-to-action
- **Analysis Page**: Large text area with real-time analysis
- **Dashboard**: User's analysis history with pagination
- **Responsive Design**: Mobile-friendly UI
- **Clean UI**: Minimal, professional design

### Database Schema
```sql
users:
  - id (PK)
  - name, email, password_hash
  - role (user/admin)
  - created_at, updated_at

analyses:
  - id (PK)
  - user_id (FK) - optional for guest analysis
  - text, prediction, confidence, explanation
  - created_at

feedback:
  - id (PK)
  - analysis_id (FK), user_id (FK)
  - comment, created_at
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- npm

### Local Setup (Without Docker)

1. **Clone and install dependencies**
   ```bash
   npm install
   npm run frontend:install
   ```

2. **Set up environment variables**
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your database credentials and JWT secret
   ```

3. **Initialize database**
   ```bash
   psql -U user -d credcheck -f backend/src/config/schema.sql
   ```

4. **Start the backend** (Terminal 1)
   ```bash
   npm run dev
   # Server runs on http://localhost:5000
   ```

5. **Start the frontend** (Terminal 2)
   ```bash
   npm run frontend:start
   # App runs on http://localhost:3000
   ```

### Docker Setup

1. **Build and run containers**
   ```bash
   npm run docker:build
   npm run docker:up
   ```

2. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:5000/api
   - Health check: http://localhost:5000/health

3. **Stop containers**
   ```bash
   npm run docker:down
   ```

---

## 📊 API Endpoints

### Authentication
```
POST   /api/auth/register          Register a new user
POST   /api/auth/login             Login and get JWT token
GET    /api/auth/me                Get current user (requires token)
```

### Analysis
```
POST   /api/analyze                Analyze text (public or authenticated)
GET    /api/analyze/:id            Get specific analysis
DELETE /api/analyze/:id            Delete analysis (requires token)
```

### History & Feedback
```
GET    /api/history                Get user's analysis history (requires token)
POST   /api/history/:analysisId/feedback    Submit feedback (requires token)
GET    /api/history/:analysisId/feedback    Get feedback for analysis (requires token)
```

### Example Requests

**Analyze text (no auth)**
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Your article text here..."}'
```

**Register**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Analyze with authentication**
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": "Your article text here..."}'
```

---

## 🧪 Testing

Run the test suite:
```bash
npm test                  # Run all tests with coverage
npm run test:watch       # Run tests in watch mode
```

Test files are located in `backend/tests/`:
- `auth.test.js` - Authentication endpoints
- `analysis.test.js` - Text analysis endpoints

---

## 📁 Project Structure

```
credcheck/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic
│   │   ├── models/           # Database queries
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── utils/            # Helpers and error classes
│   │   ├── config/           # Database and environment config
│   │   ├── app.js            # Express app
│   │   └── index.js          # Server entry point
│   ├── tests/                # Unit and integration tests
│   ├── .env.example          # Environment template
│   └── jest.config.js        # Test configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API client
│   │   ├── styles/           # CSS/styling
│   │   ├── App.js            # Main app component
│   │   └── index.js          # React entry point
│   └── public/               # Static assets
│
├── docker-compose.yml        # Multi-container setup
├── Dockerfile                # Backend image
└── README.md                 # This file
```

---

## 🔐 Security Features

- **JWT Authentication**: Stateless token-based auth
- **Password Hashing**: bcrypt with configurable rounds
- **Input Validation**: Comprehensive validation rules
- **Rate Limiting**: Protection against brute force attacks
- **CORS**: Configured for secure cross-origin requests
- **Helmet.js**: HTTP security headers
- **SQL Injection Prevention**: Parameterized queries via pg library
- **Error Messages**: Production errors don't expose sensitive info

---

## 🛠️ Tech Stack

**Backend**
- Node.js with Express.js
- PostgreSQL with pg driver
- JWT (jsonwebtoken)
- bcryptjs for password hashing
- express-validator for input validation
- Helmet for security headers
- CORS for cross-origin requests

**Frontend**
- React 18+
- React Router for navigation
- Axios for API calls
- CSS modules for styling

**DevOps**
- Docker & Docker Compose
- PostgreSQL container
- Environment-based configuration

**Testing**
- Jest for unit tests
- Supertest for API testing

---

## 📝 Environment Variables

Create `backend/.env`:
```
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/credcheck
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
FRONTEND_URL=http://localhost:3000
```

---

## 🚦 Running Tests

```bash
# All tests
npm test

# Watch mode (re-run on changes)
npm run test:watch

# With coverage report
npm test -- --coverage
```

Test coverage includes:
- Authentication (register, login, validation)
- Text analysis (validation, prediction)
- Error handling
- Input sanitization

---

## 🌐 Deployment

### Using Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Manual Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations: `psql -U user -d credcheck -f backend/src/config/schema.sql`
4. Start backend: `npm run start`
5. Build and serve frontend

---

## 💡 How It Works

1. User pastes text into the analysis form
2. Frontend sends request to `/api/analyze` endpoint
3. Backend validates input and sanitizes text
4. Analysis service examines text for credibility indicators:
   - Sensational language patterns
   - Unverified claims
   - Emotional language
   - Excessive capitalization
   - URL density
5. Returns prediction (Real/Fake), confidence (0-100%), and explanation
6. If authenticated, result is stored in database
7. User can view history and provide feedback

---

## 🤝 Contributing

This is a showcase project for job portfolio. Feel free to:
- Improve the ML analysis model
- Add more tests
- Enhance the UI/UX
- Optimize database queries
- Add more features

---

## 📄 License

MIT License - feel free to use this project as a template

---

## 👤 Author

Built as a demonstration of full-stack development skills.

- Clean, maintainable code
- Production-ready architecture
- Security best practices
- Professional UI/UX
- Complete testing
- Docker containerization
- Database design
- API design

---

## 🐛 Known Limitations

- ML model is rule-based (not actual neural network)
- For production, integrate with real ML model (DistilBERT, etc.)
- Limited to English text
- No multi-language support (yet)

---

## 📞 Support

For issues or questions, check the code comments and test files for examples.

---

**Built for demonstrating enterprise-level full-stack development.**
