# Free LLM Setup for GradAI

This guide provides a complete setup for GradAI using **Ollama** as the free, self-hosted LLM solution.

## 🎯 What You Get

- **100% Free LLM**: No API costs, no usage limits
- **Self-Hosted**: Complete control over your AI models
- **Privacy-First**: All data stays on your server
- **Production Ready**: Scalable and deployable solution

## 🚀 Quick Start

### Option 1: Automated Deployment (Recommended)

**For Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

**For Windows:**
```cmd
deploy.bat
```

### Option 2: Manual Setup

1. **Install Ollama**
   ```bash
   # Download from https://ollama.ai
   # Or use package managers:
   brew install ollama  # macOS
   curl -fsSL https://ollama.ai/install.sh | sh  # Linux
   ```

2. **Start Ollama and Pull a Model**
   ```bash
   # Start Ollama server
   ollama serve
   
   # In another terminal, pull a model
   ollama pull llama2  # 4GB RAM required
   # or
   ollama pull llama3  # 8GB RAM required (better quality)
   ```

3. **Configure Environment**
   ```bash
   # Copy configuration
   cp backend/config.example.env backend/.env
   
   # Edit backend/.env and set:
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama2
   ```

4. **Start the Application**
   ```bash
   # Start backend
   cd backend
   npm install
   npm run dev
   
   # Start frontend (in another terminal)
   cd frontend
   npm install
   npm run dev
   ```

## 🐳 Docker Deployment

Use the included `docker-compose.yml` for containerized deployment:

```bash
# Start all services
docker-compose up -d

# Pull a model
docker exec gradai-ollama ollama pull llama2
```

## 📊 Model Recommendations

| Model | Size | RAM Required | Quality | Best For |
|-------|------|--------------|---------|----------|
| `llama2` | 7B | 4GB | Good | General chat |
| `llama3` | 8B | 8GB | Better | Higher quality responses |
| `mistral` | 7B | 4GB | Good | Fast responses |
| `codellama` | 7B | 4GB | Good | Coding assistance |

## 🔧 Configuration

### Environment Variables
```env
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2

# LLM Settings
MAX_TOKENS=2048
TEMPERATURE=0.7

# Credit System
DEFAULT_CREDITS=1000
```

### Production Settings
For production deployment, consider:
- Using `llama3` for better quality
- Increasing `MAX_TOKENS` for longer responses
- Setting up proper monitoring and logging
- Using a reverse proxy (nginx) for better performance

## 🛠️ Troubleshooting

### Common Issues

**Ollama not responding:**
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama
ollama serve
```

**Model not found:**
```bash
# List available models
ollama list

# Pull the model
ollama pull llama2
```

**Out of memory:**
- Use a smaller model (`mistral` instead of `llama3`)
- Increase server RAM
- Close other applications

**Slow responses:**
- Use a faster model (`mistral` is typically faster)
- Ensure you have adequate CPU and RAM
- Check system resource usage

## 📈 Performance Tips

1. **Hardware Optimization**
   - Use SSD storage for faster model loading
   - Ensure adequate RAM (8GB+ recommended)
   - Use a CPU with good single-thread performance

2. **Model Selection**
   - Start with `llama2` for testing
   - Upgrade to `llama3` for production
   - Use `mistral` for faster responses

3. **System Tuning**
   - Monitor resource usage
   - Implement caching for repeated queries
   - Use load balancing for high traffic

## 🔒 Security Considerations

- **No External APIs**: All processing happens locally
- **No API Keys**: No sensitive credentials to manage
- **Data Privacy**: All conversations stay on your server
- **Network Security**: Use proper firewall rules
- **Regular Updates**: Keep Ollama and models updated

## 📚 Additional Resources

- [Ollama Documentation](https://ollama.ai/docs)
- [Model Library](https://ollama.ai/library)
- [Performance Guide](https://ollama.ai/docs/performance)
- [Docker Setup](https://ollama.ai/docs/docker)

## 🆘 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review the logs in your backend console
3. Verify Ollama is running: `curl http://localhost:11434/api/tags`
4. Check system resources (RAM, CPU usage)

---

**Happy Chatting! 🎉**

Your GradAI platform is now ready with a completely free, self-hosted LLM solution.
