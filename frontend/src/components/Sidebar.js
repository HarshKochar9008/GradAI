import React from 'react';
import { MessageCircle, Plus, ChevronLeft } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';

const Sidebar = () => {
  const { conversations, createConversation, selectConversation, selectedConversation } = useChat();

  const handleNewChat = () => {
    createConversation();
  };

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        {/* Conversations Title */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-gray-700">Conversations</h2>
          <ChevronLeft className="h-4 w-4 text-gray-400" />
        </div>
        
        {/* New Chat Button */}
        <button
          onClick={handleNewChat}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <MessageCircle className="h-8 w-8 text-gray-300 mb-2" />
            <p className="text-gray-500 text-sm text-center">No conversations yet</p>
          </div>
        ) : (
          <div className="p-3">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => selectConversation(conversation.id)}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 mb-1 group ${
                  selectedConversation?.id === conversation.id
                    ? 'bg-blue-50 text-blue-900'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <MessageCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                    selectedConversation?.id === conversation.id
                      ? 'text-blue-600'
                      : 'text-gray-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {conversation.title || 'New Conversation'}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;

