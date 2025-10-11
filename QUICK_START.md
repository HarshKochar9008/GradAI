# Quick Start Guide for GradAI

This guide will help you get GradAI running quickly with the free Ollama LLM integration.

## 🚀 Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB** (for production) OR use the built-in mock database (for development)
3. **Ollama** (for free LLM)

## 📦 Installation

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2. Database Setup (Choose One)

#### Option A: Use Mock Database (Quick Start)
The application will automatically use an in-memory mock database if MongoDB is not available. This is perfect for development and testing.

#### Option B: Install MongoDB (Recommended for Production)

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. MongoDB will run on `mongodb://localhost:27017`

**Using Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 3. Install Ollama (Free LLM)

1. Download from https://ollama.ai
2. Install and start Ollama:
   ```bash
   ollama serve
   ```
3. Pull a model:
   ```bash
   ollama pull llama2
   ```

## 🎯 Running the Application

### Start Backend
```bash
cd backend
npm run dev
```

### Start Frontend
```bash
cd frontend
npm run dev
```

### Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Configuration

### Environment Variables
Create `backend/.env` with:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gradai
JWT_SECRET=your_jwt_secret_here
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

## 🐛 Troubleshooting

### Database Issues
- **MongoDB not available**: The app will automatically use mock database
- **Connection errors**: Check if MongoDB is running on port 27017

### Ollama Issues
- **Ollama not responding**: Make sure Ollama is running (`ollama serve`)
- **Model not found**: Install a model (`ollama pull llama2`)

### Port Issues
- **Port 5000 in use**: Kill existing process or change PORT in .env
- **Port 3000 in use**: Frontend will automatically use next available port

## 🎉 What's Working

✅ **Free LLM Integration**: Uses Ollama for completely free AI chat
✅ **Credit System**: Token-based credit tracking and deduction
✅ **Mock Database**: Works without MongoDB for development
✅ **Real-time Updates**: Credits update after each message
✅ **Credit Restrictions**: Prevents messages when credits are insufficient
✅ **Modern UI**: Clean, responsive interface

## 📚 Next Steps

1. **Test the Chat**: Try sending a message to test the LLM integration
2. **Check Credits**: Verify credits are displayed and updated correctly
3. **Install MongoDB**: For production deployment with persistent data
4. **Customize Models**: Try different Ollama models (llama3, mistral, etc.)

---

**Happy Chatting! 🎊**

Your GradAI platform is ready with free LLM integration!
