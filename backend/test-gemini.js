// Simple test script for Gemini integration
require('dotenv').config();
const GeminiService = require('./services/geminiService');

async function testGemini() {
  try {
    console.log('Testing Gemini integration...');
    
    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY not found in environment variables');
      console.log('Please add your Gemini API key to the .env file');
      return;
    }
    
    console.log('✅ Gemini API key found');
    
    const geminiService = new GeminiService();
    console.log('✅ Gemini service initialized');
    
    const testMessage = "Hello, can you tell me a short joke?";
    console.log(`📤 Sending test message: "${testMessage}"`);
    
    const response = await geminiService.generateResponse(testMessage);
    console.log(`📥 Gemini response: "${response}"`);
    
    const creditInfo = await geminiService.calculateCredits(testMessage, response);
    console.log('💰 Credit calculation:', creditInfo);
    
    console.log('✅ Gemini integration test completed successfully!');
    
  } catch (error) {
    console.error('❌ Gemini integration test failed:', error.message);
    if (error.message.includes('GEMINI_API_KEY')) {
      console.log('Please check your Gemini API key in the .env file');
    }
  }
}

testGemini();
