import React, { useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';

const WelcomeScreen = () => {
  const [inputValue, setInputValue] = useState('');
  const { createConversation, sendMessage } = useChat();

  const suggestionPrompts = [
    "Explain quantum computing in simple terms",
    "Write a Python function to sort a list",
    "What are the benefits of meditation?",
    "Help me plan a weekend trip to Paris"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    try {
      await createConversation(inputValue.trim());
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  const handleSuggestionClick = async (prompt) => {
    try {
      await createConversation(prompt);
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white">
      {/* Welcome */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6">
          <MessageCircle className="h-8 w-8 text-blue-600" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to AI Chat
        </h1>
        
        <p className="text-gray-600 max-w-lg mx-auto text-lg leading-relaxed">
          Start a conversation with our AI assistant. Ask questions, get help with tasks, or explore ideas together.
        </p>
      </div>

      {/* Suggestion Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-12 max-w-2xl w-full">
        {suggestionPrompts.map((prompt, index) => (
          <button
            key={index}
            onClick={() => handleSuggestionClick(prompt)}
            className="group p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 bg-white"
          >
            <div className="flex items-center space-x-3">
              <MessageCircle className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <p className="text-gray-700 text-sm font-medium">
                {prompt}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="w-full max-w-2xl">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base bg-white"
              maxLength={2000}
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
            <span>Press Enter to send, Shift+Enter for new line</span>
            <span>{inputValue.length}/2000</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WelcomeScreen;

