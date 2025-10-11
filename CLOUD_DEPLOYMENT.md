# Cloud Deployment Guide for GradAI

This guide covers deploying GradAI with free LLM (Ollama) to cloud platforms like Render and Railway.

## 🚨 Important Note

**Ollama on Cloud Platforms**: Ollama is designed for local deployment and may have limitations on cloud platforms due to resource constraints and model size. For production cloud deployment, consider using cloud-based LLM APIs instead.

## 🎯 Deployment Options

### Option 1: Render (Recommended for Simplicity)

#### Prerequisites
- Render account (free tier available)
- GitHub repository with your code

#### Steps

1. **Connect Repository**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure Backend Service**
   ```
   Name: gradai-backend
   Environment: Node
   Build Command: cd backend && npm install
   Start Command: cd backend && npm start
   ```

3. **Environment Variables**
   ```
   NODE_ENV=production
   PORT=5000
   JWT_SECRET=<generate-secure-key>
   SESSION_SECRET=<generate-secure-key>
   MONGODB_URI=<render-mongodb-uri>
   OLLAMA_BASE_URL=<ollama-service-url>
   OLLAMA_MODEL=llama2
   MAX_TOKENS=2048
   TEMPERATURE=0.7
   DEFAULT_CREDITS=1000
   CLIENT_URL=<frontend-url>
   BACKEND_URL=<backend-url>
   ```

4. **Configure Frontend Service**
   ```
   Name: gradai-frontend
   Environment: Static Site
   Build Command: cd frontend && npm install && npm run build
   Publish Directory: frontend/build
   ```

5. **Add MongoDB Database**
   - Create a new MongoDB database service
   - Note the connection string for backend configuration

#### Limitations on Render
- Ollama models are large (4GB+) and may not fit in free tier
- Consider using Hugging Face Inference API as alternative

### Option 2: Railway

#### Prerequisites
- Railway account (free tier available)
- GitHub repository

#### Steps

1. **Deploy from GitHub**
   - Go to [Railway Dashboard](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository

2. **Configure Services**
   - Railway will auto-detect services from `railway.json`
   - Add environment variables in Railway dashboard

3. **Environment Variables**
   ```
   NODE_ENV=production
   PORT=5000
   JWT_SECRET=<generate-secure-key>
   SESSION_SECRET=<generate-secure-key>
   MONGODB_URI=<railway-mongodb-uri>
   OLLAMA_BASE_URL=<ollama-service-url>
   OLLAMA_MODEL=llama2
   MAX_TOKENS=2048
   TEMPERATURE=0.7
   DEFAULT_CREDITS=1000
   CLIENT_URL=<frontend-url>
   BACKEND_URL=<backend-url>
   ```

4. **Add Database**
   - Add MongoDB service from Railway marketplace
   - Connect to your backend service

### Option 3: Alternative LLM Services for Cloud

Since Ollama has limitations on cloud platforms, consider these alternatives:

#### Hugging Face Inference API (Free Tier)
```javascript
// Update llmService.js to use Hugging Face
const HF_API_URL = 'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium';
const HF_TOKEN = process.env.HUGGING_FACE_TOKEN;

async generateHuggingFaceResponse(messages, conversationId) {
  const response = await axios.post(HF_API_URL, {
    inputs: this.formatMessagesForHF(messages),
    parameters: {
      max_length: this.maxTokens,
      temperature: this.temperature
    }
  }, {
    headers: {
      'Authorization': `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json'
    }
  });

  return {
    content: response.data.generated_text,
    provider: 'huggingface',
    model: 'microsoft/DialoGPT-medium'
  };
}
```

#### Groq API (Free Tier)
```javascript
// Update llmService.js to use Groq
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

async generateGroqResponse(messages, conversationId) {
  const response = await axios.post(GROQ_API_URL, {
    model: 'llama3-8b-8192',
    messages: this.formatMessagesForOpenAI(messages),
    max_tokens: this.maxTokens,
    temperature: this.temperature
  }, {
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    }
  });

  return {
    content: response.data.choices[0].message.content,
    provider: 'groq',
    model: 'llama3-8b-8192'
  };
}
```

## 🔧 Local Development with Docker

For local development, use the included Docker setup:

```bash
# Start all services
docker-compose up -d

# Check service health
curl http://localhost:5000/api/chat/health
curl http://localhost:11434/api/tags

# View logs
docker-compose logs -f
```

## 📊 Resource Requirements

| Service | CPU | RAM | Storage | Notes |
|---------|-----|-----|---------|-------|
| Backend | 0.5 vCPU | 512MB | 1GB | Node.js app |
| Frontend | 0.25 vCPU | 256MB | 500MB | Static files |
| MongoDB | 0.5 vCPU | 512MB | 2GB | Database |
| Ollama | 2+ vCPU | 4GB+ | 8GB+ | LLM model |

## 🚀 Production Recommendations

1. **Use Managed Databases**
   - MongoDB Atlas for database
   - Avoid self-hosting MongoDB

2. **CDN for Frontend**
   - Use Vercel, Netlify, or CloudFlare for frontend
   - Better performance and global distribution

3. **Alternative LLM Services**
   - Groq API (free tier, fast)
   - Hugging Face Inference API (free tier)
   - OpenAI API (paid, but reliable)

4. **Environment Variables**
   - Use secure secret management
   - Rotate keys regularly
   - Use different keys for different environments

## 🛠️ Troubleshooting

### Common Issues

**Ollama not starting on cloud:**
- Models are too large for free tiers
- Use alternative LLM services
- Consider using smaller models

**Database connection issues:**
- Check MongoDB connection string
- Ensure database is accessible from your service
- Check firewall/security group settings

**Frontend build failures:**
- Check Node.js version compatibility
- Ensure all dependencies are in package.json
- Check for TypeScript errors

### Health Checks

```bash
# Backend health
curl https://your-backend-url/api/chat/health

# LLM service health
curl https://your-backend-url/api/chat/health

# Frontend
curl https://your-frontend-url
```

## 📚 Additional Resources

- [Render Documentation](https://render.com/docs)
- [Railway Documentation](https://docs.railway.app)
- [Hugging Face Inference API](https://huggingface.co/docs/api-inference)
- [Groq API Documentation](https://console.groq.com/docs)

## 🆘 Support

If you encounter issues:
1. Check service logs in your cloud platform dashboard
2. Verify environment variables are set correctly
3. Test services individually
4. Consider using alternative LLM services for cloud deployment

---

**Note**: For the best cloud experience, consider using managed LLM services instead of self-hosting Ollama on cloud platforms.
