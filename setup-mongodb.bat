@echo off
echo ========================================
echo GradAI MongoDB Setup Script
echo ========================================
echo.

REM Check if Docker is available
echo Checking for Docker...
docker --version >nul 2>&1
if %errorlevel% == 0 (
    echo ✓ Docker found!
    echo.
    echo Starting MongoDB container...
    docker run -d -p 27017:27017 --name gradai-mongodb mongo:latest
    
    if %errorlevel% == 0 (
        echo ✓ MongoDB container started successfully!
        echo ✓ MongoDB is now running on localhost:27017
        echo.
        echo Next steps:
        echo 1. Update your .env file with: MONGODB_URI=mongodb://localhost:27017/gradai
        echo 2. Start your backend server with: npm start
        echo.
        pause
        exit /b 0
    ) else (
        echo ✗ Failed to start MongoDB container.
        echo Please make sure Docker Desktop is running.
        goto :manual_install
    )
) else (
    echo ✗ Docker not found.
    goto :manual_install
)

:manual_install
echo.
echo ========================================
echo Manual MongoDB Setup Required
echo ========================================
echo.
echo Option 1: Install Docker Desktop
echo 1. Download Docker Desktop from: https://www.docker.com/products/docker-desktop/
echo 2. Install and start Docker Desktop
echo 3. Run this script again
echo.
echo Option 2: Install MongoDB locally
echo 1. Download MongoDB from: https://www.mongodb.com/try/download/community
echo 2. Install MongoDB Community Server
echo 3. Start MongoDB service
echo.
echo Option 3: Use MongoDB Atlas (Cloud)
echo 1. Go to: https://cloud.mongodb.com/
echo 2. Create a free account and database
echo 3. Get your connection string and update .env file
echo.
echo Current .env file needs to be updated with:
echo MONGODB_URI=mongodb://localhost:27017/gradai
echo (for local MongoDB)
echo.
pause
