@echo off
REM GradAI Deployment Script with Ollama for Windows
REM This script helps you deploy GradAI with Ollama for free LLM chat

echo 🚀 Starting GradAI deployment with Ollama...

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose are installed

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file...
    echo JWT_SECRET=your_jwt_secret_key_here > .env
    echo SESSION_SECRET=your_session_secret_here >> .env
    echo GOOGLE_CLIENT_ID=your_google_client_id >> .env
    echo GOOGLE_CLIENT_SECRET=your_google_client_secret >> .env
    echo CLIENT_URL=http://localhost:3000 >> .env
    echo BACKEND_URL=http://localhost:5000 >> .env
    echo ✅ Created .env file. Please update Google OAuth credentials.
)

REM Build and start services with Docker Compose
echo 🐳 Building and starting services with Docker Compose...
docker-compose up -d --build

REM Wait for services to be ready
echo ⏳ Waiting for services to start...
timeout /t 15 /nobreak >nul

REM Check if services are running
echo 🔍 Checking services...

REM Check Ollama
curl -s http://localhost:11434/api/tags >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Ollama is starting up. This may take a few minutes...
) else (
    echo ✅ Ollama is running
)

REM Check Backend
curl -s http://localhost:5000/api/chat/health >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Backend is starting up...
) else (
    echo ✅ Backend is running
)

REM Check Frontend
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Frontend is starting up...
) else (
    echo ✅ Frontend is running
)

echo.
echo 🎉 Deployment complete!
echo.
echo 🌐 Services:
echo - Frontend: http://localhost:3000
echo - Backend: http://localhost:5000
echo - MongoDB: http://localhost:27017
echo - Ollama: http://localhost:11434
echo.
echo 📋 Management Commands:
echo - View logs: docker-compose logs -f [service_name]
echo - Stop services: docker-compose down
echo - Restart services: docker-compose restart [service_name]
echo - Update and rebuild: docker-compose up -d --build
echo.
echo 📚 For more information, see FREE_LLM_SETUP.md
pause
