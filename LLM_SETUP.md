# Ollama Setup Guide for GradAI

This guide explains how to set up and configure Ollama (free LLM) for the GradAI chat platform.

## Ollama - Free Self-Hosted LLM

Ollama is a free, self-hosted solution that allows you to run LLMs locally without any API costs.

### Installation

#### Option 1: Direct Download (Recommended)
1. Download and install Ollama from [https://ollama.ai](https://ollama.ai)
2. Follow the installation instructions for your operating system

#### Option 2: Using Package Managers
```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh
```

### Model Installation
Install a recommended model:
```bash
# Install Llama 2 (7B parameters) - Good balance
ollama pull llama2

# Or install Llama 3 (8B parameters) - Newer and better
ollama pull llama3

# Or install Mistral (7B parameters) - Fast alternative
ollama pull mistral

# Or install CodeLlama (7B parameters) - Good for coding
ollama pull codellama
```

### Configuration
1. Copy `backend/config.example.env` to `backend/.env`
2. Set the following variables:
   ```env
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama2  # or llama3, mistral, codellama
   ```

### Starting Ollama
```bash
# Start the Ollama server (runs on port 11434 by default)
ollama serve

# In another terminal, verify your model is available
ollama list
```

## Environment Variables

### Required Variables
- `OLLAMA_BASE_URL`: Ollama server URL (default: http://localhost:11434)
- `OLLAMA_MODEL`: Model name to use (e.g., llama2, llama3, mistral)

### Optional Variables
- `MAX_TOKENS`: Maximum tokens in response (default: 2048)
- `TEMPERATURE`: Response creativity (0.0-1.0, default: 0.7)
- `DEFAULT_CREDITS`: Initial credits for new users (default: 1000)

## Credit System

The platform uses a credit-based system to manage LLM usage:

- **Input tokens**: 1 credit per 100 tokens
- **Output tokens**: 2 credits per 100 tokens
- Users start with 1000 credits by default
- Credits are deducted automatically when sending messages and receiving AI responses

## Testing the Integration

1. Start the backend server:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. Check Ollama service health:
   ```bash
   curl http://localhost:5000/api/chat/health
   ```

3. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open the application and try sending a message to test the integration.

## Deployment Guide

### Local Development
1. Install Ollama and pull a model
2. Start Ollama server: `ollama serve`
3. Configure environment variables
4. Start backend and frontend servers

### Production Deployment
1. **Server Requirements**:
   - Minimum 8GB RAM (16GB recommended)
   - CPU with good single-thread performance
   - SSD storage for faster model loading

2. **Docker Deployment** (Recommended):
   ```dockerfile
   # Add Ollama to your Dockerfile
   FROM ollama/ollama:latest
   
   # Install your app dependencies
   RUN apt-get update && apt-get install -y nodejs npm
   
   # Copy your application
   COPY . /app
   WORKDIR /app
   
   # Install dependencies
   RUN npm install
   
   # Start both Ollama and your app
   CMD ollama serve & npm start
   ```

3. **Environment Variables for Production**:
   ```env
   OLLAMA_BASE_URL=http://ollama:11434  # If using Docker
   OLLAMA_MODEL=llama3  # Use a better model for production
   NODE_ENV=production
   ```

## Troubleshooting

### Ollama Issues
- **Connection refused**: Make sure Ollama is running (`ollama serve`)
- **Model not found**: Install the model (`ollama pull llama2`)
- **Slow responses**: Try a smaller model or check your system resources
- **Out of memory**: Reduce model size or increase server RAM

### General Issues
- Check the backend logs for detailed error messages
- Verify environment variables are set correctly
- Ensure the database is running and accessible
- Check if Ollama service is accessible from your backend

## Model Recommendations

### For Development/Testing
- `llama2:7b` - Good balance of performance and resource usage (4GB RAM)
- `mistral:7b` - Fast and efficient (4GB RAM)

### For Production
- `llama3:8b` - Better quality responses (8GB RAM)
- `codellama:7b` - Excellent for coding tasks (4GB RAM)
- `llama3:70b` - Best quality (requires 40GB+ RAM)

## Performance Optimization

1. **Model Selection**: Choose models based on your hardware capabilities
2. **Resource Monitoring**: Monitor CPU and RAM usage
3. **Caching**: Implement response caching for frequently asked questions
4. **Load Balancing**: Use multiple Ollama instances for high traffic

## Security Notes

- Ollama runs locally, so no external API keys needed
- Use environment variables for configuration
- Consider rate limiting for production deployments
- Monitor credit usage to prevent abuse
- Keep Ollama and models updated for security patches
