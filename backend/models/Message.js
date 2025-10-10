const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  message_type: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    default: 'user'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  credits_used: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better performance
messageSchema.index({ conversation_id: 1 });
messageSchema.index({ user_id: 1 });

module.exports = mongoose.model('Message', messageSchema);
