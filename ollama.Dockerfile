FROM ollama/ollama:latest

# Set environment variables
ENV OLLAMA_HOST=0.0.0.0

# Expose port
EXPOSE 11434

# Start Ollama server and pull a model
CMD ["sh", "-c", "ollama serve & sleep 10 && ollama pull llama2 && wait"]
