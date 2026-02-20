#!/bin/bash

# CredCheck Setup Script
# This script initializes the development environment

echo "🚀 Setting up CredCheck..."
echo ""

# Create backend .env file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating backend/.env..."
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env"
    echo "   ⚠️  Make sure to update DATABASE_URL, JWT_SECRET, etc."
    echo ""
fi

# Create frontend .env file if it doesn't exist
if [ ! -f frontend/.env ]; then
    echo "📝 Creating frontend/.env"
    echo "REACT_APP_API_URL=http://localhost:5000/api" > frontend/.env
    echo "✅ Created frontend/.env"
    echo ""
fi

# Check Node.js version
NODE_VERSION=$(node -v)
echo "📌 Node.js version: $NODE_VERSION"

# Check PostgreSQL
if command -v psql &> /dev/null; then
    echo "📌 PostgreSQL is installed"
else
    echo "⚠️  PostgreSQL not found. You'll need it to run the backend."
    echo "   Install from: https://www.postgresql.org/download/"
    echo ""
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1️⃣  Set up PostgreSQL:"
echo "   createdb credcheck"
echo ""
echo "2️⃣  Update backend/.env with your database credentials"
echo ""
echo "3️⃣  Start the backend:"
echo "   npm run dev"
echo ""
echo "4️⃣  In another terminal, start the frontend:"
echo "   npm run frontend:start"
echo ""
echo "📖 For more details, see README.md"
