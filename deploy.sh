#!/bin/bash

# GradAI Deployment Script with Ollama
# This script helps you deploy GradAI with Ollama for free LLM chat

set -e

echo "🚀 Starting GradAI deployment with Ollama..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
JWT_SECRET=$(openssl rand -base64 32)
SESSION_SECRET=$(openssl rand -base64 32)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLIENT_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
EOF
    echo "✅ Created .env file. Please update Google OAuth credentials."
fi

# Build and start services with Docker Compose
echo "🐳 Building and starting services with Docker Compose..."
docker-compose up -d --build

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 15

# Check if services are running
echo "🔍 Checking services..."

# Check MongoDB
if docker exec gradai-mongo mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
    echo "✅ MongoDB is running"
else
    echo "⚠️  MongoDB is starting up..."
fi

# Check Ollama
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ Ollama is running"
else
    echo "⚠️  Ollama is starting up. This may take a few minutes..."
fi

# Check Backend
if curl -s http://localhost:5000/api/chat/health > /dev/null 2>&1; then
    echo "✅ Backend is running"
else
    echo "⚠️  Backend is starting up..."
fi

# Check Frontend
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is running"
else
    echo "⚠️  Frontend is starting up..."
fi

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "🌐 Services:"
echo "- Frontend: http://localhost:3000"
echo "- Backend: http://localhost:5000"
echo "- MongoDB: http://localhost:27017"
echo "- Ollama: http://localhost:11434"
echo ""
echo "📋 Management Commands:"
echo "- View logs: docker-compose logs -f [service_name]"
echo "- Stop services: docker-compose down"
echo "- Restart services: docker-compose restart [service_name]"
echo "- Update and rebuild: docker-compose up -d --build"
echo ""
echo "📚 For more information, see FREE_LLM_SETUP.md"
