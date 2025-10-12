const mongoose = require('mongoose');

const creditTransactionSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  organization_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: false
  },
  amount: {
    type: Number,
    required: true
  },
  transaction_type: {
    type: String,
    enum: ['credit', 'debit', 'refund', 'bonus', 'chat_message', 'ai_response'],
    required: true
  },
  description: {
    type: String,
    required: false
  },
  reference_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  }
}, {
  timestamps: true
});

// Index for better performance
creditTransactionSchema.index({ user_id: 1 });

module.exports = mongoose.model('CreditTransaction', creditTransactionSchema);
