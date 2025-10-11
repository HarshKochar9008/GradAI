import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, MessageCircle, Coins } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

const ChatInterface = () => {
  const { selectedConversation, messages, sendMessage, sendingMessage } = useChat();
  const user = useSelector((state) => state.auth.user);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Check if user has sufficient credits
  const hasInsufficientCredits = user?.credits < 1; // Minimum 1 credit needed

  const suggestionPrompts = [
    "Explain quantum computing in simple terms",
    "Write a Python function to sort a list", 
    "What are the benefits of meditation?",
    "Help me plan a weekend trip to Paris"
  ];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Show typing indicator when sending message
  useEffect(() => {
    if (sendingMessage) {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [sendingMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || sendingMessage) return;

    if (hasInsufficientCredits) {
      toast.error('Insufficient credits. Please add more credits to continue chatting.');
      return;
    }

    const message = inputValue.trim();
    setInputValue('');

    try {
      await sendMessage(message);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInput = (e) => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  const handleSuggestionClick = async (prompt) => {
    if (hasInsufficientCredits) {
      toast.error('Insufficient credits. Please add more credits to continue chatting.');
      return;
    }
    
    setInputValue(prompt);
    try {
      await sendMessage(prompt);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="chat-container">
      {/* Messages Area */}
      <div className="messages-area">
        {messages.length === 0 ? (
          <div className="welcome-screen">
            {/* Header */}
            <div className="welcome-header">
                <img src="/GradAI.png" alt="AI Chat" width={84} height={84} />
              <h1 className="welcome-title">Welcome to GradAI Chat</h1>
              <p className="welcome-subtitle">
                Start a conversation with our AI assistant. Ask questions, get help with tasks, or explore ideas together.
              </p>
            </div>

            {/* Credit Warning */}
            {hasInsufficientCredits && (
              <div className="credit-warning">
                <Coins className="warning-icon" />
                <div className="warning-content">
                  <h3>Insufficient Credits</h3>
                  <p>You need at least 1 credit to send messages. Please add more credits to continue chatting.</p>
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="suggestions-grid">
              {suggestionPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(prompt)}
                  className={`suggestion-button ${hasInsufficientCredits ? 'disabled' : ''}`}
                  disabled={hasInsufficientCredits}
                >
                  <MessageCircle className="suggestion-icon" />
                  <span className="suggestion-text">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message-wrapper ${
                  message.message_type === 'user' ? 'user-message' : 'ai-message'
                }`}
              >
                {message.message_type === 'ai' && (
                  <div className="avatar">
                    <Bot className="avatar-icon" />
                  </div>
                )}
                
                <div className={`message-bubble ${message.message_type}`}>
                  <p className="message-content">{message.content}</p>
                </div>

                {message.message_type === 'user' && (
                  <div className="avatar">
                    <User className="avatar-icon" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="message-wrapper ai-message">
                <div className="avatar">
                  <Bot className="avatar-icon" />
                </div>
                <div className="message-bubble ai">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="input-area">
        <form onSubmit={handleSubmit} className="input-form">
          <div className="input-container">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              placeholder={hasInsufficientCredits ? "Insufficient credits to send messages..." : "Ask me anything..."}
              className="message-input"
              rows={1}
              maxLength={2000}
              disabled={sendingMessage || hasInsufficientCredits}
              style={{ minHeight: 48, maxHeight: 120 }}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || sendingMessage || hasInsufficientCredits}
              className="send-button"
            >
              {sendingMessage ? (
                <div className="spinner"></div>
              ) : (
                <Send className="send-icon" />
              )}
            </button>
          </div>
          <div className="input-footer">
            <span className="input-help">Press Enter to send, Shift+Enter for new line</span>
            <span className="char-count">{inputValue.length}/2000</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;

