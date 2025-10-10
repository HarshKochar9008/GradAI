const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password_hash: {
    type: String,
    required: false // Not required for Google OAuth users
  },
  first_name: {
    type: String,
    required: false,
    trim: true,
    maxlength: 100
  },
  last_name: {
    type: String,
    required: false,
    trim: true,
    maxlength: 100
  },
  avatar_url: {
    type: String,
    required: false
  },
  google_id: {
    type: String,
    required: false,
    unique: true,
    sparse: true // Allows multiple null values
  },
  credits: {
    type: Number,
    default: 1000
  },
  is_active: {
    type: Boolean,
    default: true
  },
  last_login: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Additional indexes for better performance (unique indexes are created automatically)
userSchema.index({ is_active: 1 });

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password_hash) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password_hash);
};

// Static method to hash password
userSchema.statics.hashPassword = async function(password) {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

// Virtual for full name
userSchema.virtual('full_name').get(function() {
  return `${this.first_name || ''} ${this.last_name || ''}`.trim();
});

module.exports = mongoose.model('User', userSchema);
