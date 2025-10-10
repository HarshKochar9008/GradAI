const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: false
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Additional indexes for better performance (unique index on slug is created automatically)
organizationSchema.index({ created_by: 1 });

module.exports = mongoose.model('Organization', organizationSchema);
