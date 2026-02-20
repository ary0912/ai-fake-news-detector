# CredCheck - Quick Start Guide

This guide will help you get CredCheck running locally in minutes.

## Prerequisites

- Node.js 20+ (Check: `node -v`)
- PostgreSQL 14+ (Check: `psql --version`)
- npm (comes with Node.js)

## 🚀 Local Development Setup

### 1. Start PostgreSQL

**On macOS:**
```bash
# If installed via Homebrew
brew services start postgresql@15

# Verify it's running
psql -U postgres -c "SELECT version();"
```

**On Linux:**
```bash
sudo systemctl start postgresql
```

**On Windows:**
- PostgreSQL should have been installed with a GUI installer
- Start it from Services or the PostgreSQL app

### 2. Create the Database

```bash
# Create the database
createdb credcheck

# Run the schema
psql -U postgres -d credcheck -f backend/src/config/schema.sql

# Verify (should show the tables)
psql -U postgres -d credcheck -c "\dt"
```

### 3. Configure Environment Variables

The setup script already created `.env` files. Update them:

**backend/.env:**
```bash
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/credcheck
JWT_SECRET=your_secret_key_change_this_in_production
JWT_EXPIRE=7d
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
FRONTEND_URL=http://localhost:3000
```

Replace:
- `password` with your PostgreSQL password (default is empty on macOS)
- `JWT_SECRET` with a random string

**frontend/.env:**
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Install Frontend Dependencies

```bash
npm run frontend:install
```

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
npm run dev
# Server will run on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
npm run frontend:start
# App will run on http://localhost:3000
```

### 6. Test the Application

1. Open http://localhost:3000
2. Click "Get Started Free"
3. Enter test credentials:
   - Email: test@example.com
   - Password: TestPassword123
   - Name: Test User
4. Click "Analyze"
5. Paste some text and click "Analyze"

You should see a credibility score!

---

## 🐳 Docker Setup (Alternative)

If you have Docker installed, this is much simpler:

```bash
# Build images and start containers
npm run docker:build
npm run docker:up

# Access the app
# Frontend: http://localhost:3000
# Backend: http://localhost:5000/api/health

# Stop containers
npm run docker:down
```

**Note:** Docker will handle PostgreSQL setup automatically.

---

## 🧪 Running Tests

```bash
npm test                  # Run all tests with coverage
npm run test:watch       # Run tests in watch mode
```

---

## 📁 Project Structure

```
credcheck/
├── backend/              # Node.js/Express server
│   ├── src/
│   │   ├── controllers/  # Request handlers
│   │   ├── services/     # Business logic
│   │   ├── models/       # Database queries
│   │   ├── routes/       # API endpoints
│   │   ├── middleware/   # Auth, validation
│   │   ├── utils/        # Helpers
│   │   ├── config/       # Configuration
│   │   ├── app.js        # Express setup
│   │   └── index.js      # Server entry
│   ├── tests/            # Test files
│   ├── jest.config.js    # Test configuration
│   ├── .env.example      # Environment template
│   └── package.json
│
├── frontend/             # React app
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API client
│   │   ├── App.js        # Main component
│   │   └── index.js      # Entry point
│   ├── public/           # Static files
│   └── package.json
│
├── Dockerfile            # Backend image
├── docker-compose.yml    # Multi-container setup
├── package.json          # Root scripts
└── README.md             # Full documentation
```

---

## 🔧 API Endpoints

Test with curl:

**Health Check:**
```bash
curl http://localhost:5000/api/health
```

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Analyze Text:**
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Your article text here..."}'
```

---

## 🛠️ Troubleshooting

### "Database connection refused"
- Make sure PostgreSQL is running: `pg_isready`
- Check `DATABASE_URL` in `.env` is correct
- Verify database exists: `psql -l | grep credcheck`

### "Port 5000 already in use"
- Change PORT in `.env`
- Or kill the process: `lsof -i :5000`

### "Cannot find module 'express'"
- Run `npm install` in backend directory
- Or run `npm run frontend:install` for frontend

### Frontend can't reach backend
- Check `REACT_APP_API_URL` in `frontend/.env`
- Make sure backend is running
- Check for CORS errors in browser console

---

## 📚 Useful Commands

```bash
# Backend
npm run dev              # Start development server with auto-reload
npm run start            # Start production server
npm test                 # Run tests

# Frontend
npm run frontend:start   # Start development server
npm run frontend:build   # Build for production
npm run frontend:test    # Run frontend tests

# Docker
npm run docker:build     # Build Docker images
npm run docker:up        # Start containers
npm run docker:down      # Stop containers

# Database
psql -U postgres -d credcheck  # Connect to database
```

---

## 🚀 Deployment

See the main [README.md](README.md) for deployment instructions.

---

## 💡 Next Steps

1. **Understand the Architecture:**
   - Read `README.md` for full overview
   - Check `backend/src/services/AnalysisService.js` to see how analysis works
   - Look at `frontend/src/pages/AnalyzePage.js` to understand the UI flow

2. **Customize the ML Model:**
   - Edit `backend/src/services/AnalysisService.js`
   - Add your own detection logic
   - For production, integrate a real ML model

3. **Deploy to Production:**
   - Set up a real database
   - Generate strong JWT_SECRET
   - Configure FRONTEND_URL for CORS
   - Use Docker for easy deployment

4. **Add Features:**
   - More detailed analysis explanations
   - User profile customization
   - Advanced analytics dashboard
   - Real-time notifications

---

**Happy coding! 🎉**
