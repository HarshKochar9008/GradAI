@echo off
echo Starting MongoDB for GradAI...
echo.

REM Check if Docker is available
docker --version >nul 2>&1
if %errorlevel% == 0 (
    echo Docker found. Starting MongoDB container...
    docker run -d -p 27017:27017 --name gradai-mongodb mongo:latest
    if %errorlevel% == 0 (
        echo MongoDB container started successfully!
        echo MongoDB is now running on localhost:27017
        echo.
        echo You can now start your backend server with: npm start
    ) else (
        echo Failed to start MongoDB container.
        echo Make sure Docker Desktop is running.
    )
) else (
    echo Docker not found.
    echo Please install Docker Desktop or MongoDB locally.
    echo.
    echo Alternative: Install MongoDB from https://www.mongodb.com/try/download/community
)

echo.
pause
