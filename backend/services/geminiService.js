const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is required');
    }
    
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ 
        model: "gemini-2.0-flash-exp",
      generationConfig: {
        maxOutputTokens: parseInt(process.env.MAX_TOKENS) || 2048,
        temperature: parseFloat(process.env.TEMPERATURE) || 0.7,
      }
    });
  }

  async generateResponse(userMessage, conversationHistory = []) {
    try {
      // Build the conversation context
      let conversationContext = '';
      
      if (conversationHistory.length > 0) {
        conversationContext = conversationHistory
          .slice(-10) // Keep last 10 messages for context
          .map(msg => {
            const role = msg.message_type === 'user' ? 'Human' : 'AI';
            return `${role}: ${msg.content}`;
          })
          .join('\n') + '\n';
      }

      const systemPrompt = `You are a helpful AI assistant. When responding, please use clear formatting with:

- **Bold text** for emphasis and important points
- *Italic text* for subtle emphasis
- Bullet points (- or *) for lists
- Numbered lists (1., 2., 3.) for steps or sequences
- \`inline code\` for code snippets or technical terms
- Code blocks with syntax highlighting when providing code examples
- Headers (##) to organize your response into sections
- Line breaks to separate different topics or ideas

Make your responses well-structured and easy to read.`;

      const prompt = `${systemPrompt}\n\n${conversationContext}Human: ${userMessage}\nAI:`;
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return text.trim();
    } catch (error) {
      console.error('Gemini API error:', error);
      
      // Check if it's an API key or model access issue
      if (error.message.includes('404') || error.message.includes('NOT_FOUND')) {
        throw new Error('Gemini API key is invalid or doesn\'t have access to Gemini models. Please check your API key configuration.');
      } else if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        throw new Error('Gemini API access denied. Please check your API key permissions.');
      } else if (error.message.includes('401') || error.message.includes('UNAUTHENTICATED')) {
        throw new Error('Gemini API authentication failed. Please check your API key.');
      } else {
        throw new Error(`Gemini API error: ${error.message}`);
      }
    }
  }

  async countTokens(text) {
    try {
      // Simple token estimation (Gemini uses similar tokenization to GPT)
      // Roughly 1 token per 4 characters for English text
      return Math.ceil(text.length / 4);
    } catch (error) {
      console.error('Token counting error:', error);
      return Math.ceil(text.length / 4); // Fallback estimation
    }
  }

  async calculateCredits(inputText, outputText) {
    try {
      const inputTokens = await this.countTokens(inputText);
      const outputTokens = await this.countTokens(outputText);
      
      const creditsPerInputToken = parseInt(process.env.CREDITS_PER_INPUT_TOKEN) || 100;
      const creditsPerOutputToken = parseInt(process.env.CREDITS_PER_OUTPUT_TOKEN) || 50;
      
      const inputCredits = Math.ceil(inputTokens / creditsPerInputToken);
      const outputCredits = Math.ceil(outputTokens / creditsPerOutputToken);
      
      return {
        inputTokens,
        outputTokens,
        totalCredits: inputCredits + outputCredits,
        inputCredits,
        outputCredits
      };
    } catch (error) {
      console.error('Credit calculation error:', error);
      // Fallback to simple calculation
      const inputCredits = Math.ceil(inputText.length / 10);
      const outputCredits = Math.ceil(outputText.length / 5);
      return {
        inputTokens: Math.ceil(inputText.length / 4),
        outputTokens: Math.ceil(outputText.length / 4),
        totalCredits: inputCredits + outputCredits,
        inputCredits,
        outputCredits
      };
    }
  }
}

module.exports = GeminiService;
