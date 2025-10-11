# Quick Deploy Guide for GradAI

## 🚀 Choose Your Deployment Method

### Option 1: Local Development with Docker (Recommended for Testing)

```bash
# Clone and setup
git clone <your-repo>
cd GradAI

# Run the deployment script
chmod +x deploy.sh
./deploy.sh

# Or on Windows
deploy.bat
```

### Option 2: Cloud Deployment (Render/Railway)

#### For Render:
1. Fork this repository
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Create new Web Service from GitHub
4. Use the `render.yaml` configuration
5. Set environment variables in Render dashboard

#### For Railway:
1. Fork this repository
2. Go to [Railway Dashboard](https://railway.app)
3. Deploy from GitHub
4. Add MongoDB service
5. Set environment variables

## 🔧 Environment Setup

### For Local Development:
```bash
# Copy environment template
cp backend/config.example.env backend/.env

# Edit backend/.env with your settings
# For Ollama (free, local):
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

### For Cloud Deployment:
```bash
# For Groq (free tier, fast):
LLM_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key

# For Hugging Face (free tier):
LLM_PROVIDER=huggingface
HUGGING_FACE_TOKEN=your_hf_token
```

## 🎯 Quick Start Commands

```bash
# Local development
docker-compose up -d

# Check services
curl http://localhost:5000/api/chat/health
curl http://localhost:3000

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔑 Getting API Keys

### Groq API (Recommended for Cloud)
1. Go to [Groq Console](https://console.groq.com/keys)
2. Sign up for free account
3. Create API key
4. Add to environment: `GROQ_API_KEY=your_key`

### Hugging Face API
1. Go to [HF Settings](https://huggingface.co/settings/tokens)
2. Create account
3. Generate access token
4. Add to environment: `HUGGING_FACE_TOKEN=your_token`

## 🐛 Troubleshooting

### Common Issues:

**"No conversation selected" error:**
- Check if LLM service is running
- Verify environment variables are set
- Check service health: `curl http://localhost:5000/api/chat/health`

**Ollama not working on cloud:**
- Use Groq or Hugging Face instead
- Set `LLM_PROVIDER=groq` or `LLM_PROVIDER=huggingface`

**Database connection issues:**
- Check MongoDB connection string
- Ensure database service is running

## 📊 Service URLs

After deployment:
- **Frontend**: http://localhost:3000 (or your cloud URL)
- **Backend**: http://localhost:5000 (or your cloud URL)
- **Health Check**: http://localhost:5000/api/chat/health

## 🎉 You're Ready!

Your GradAI platform is now running with:
- ✅ Free LLM integration (Ollama/Groq/Hugging Face)
- ✅ User authentication
- ✅ Conversation management
- ✅ Credit system
- ✅ Cloud deployment ready

Start chatting! 🚀
