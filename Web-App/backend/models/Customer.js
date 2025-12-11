const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const CustomerSchema = new mongoose.Schema({
  customerId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  pin: {
    type: String,
    required: true,
    minlength: 4,
    maxlength: 6
  },
  email: {
    type: String,
    required: false,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: false,
    trim: true
  },
  address: {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true, default: 'USA' }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  loginAttempts: {
    type: Number,
    default: 0,
    max: 3
  },
  lockoutUntil: {
    type: Date,
    default: null
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  collection: 'customers'
});

// Virtual for checking if account is locked
CustomerSchema.virtual('isLocked').get(function() {
  return !!(this.lockoutUntil && this.lockoutUntil > Date.now());
});

// Hash PIN before saving
CustomerSchema.pre('save', async function(next) {
  // Only hash the PIN if it has been modified (or is new)
  if (!this.isModified('pin')) return next();
  
  try {
    // Hash PIN with bcrypt
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    this.pin = await bcrypt.hash(this.pin, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to verify PIN
CustomerSchema.methods.verifyPin = async function(candidatePin) {
  if (this.isLocked) {
    throw new Error('Account is locked due to too many failed attempts');
  }
  
  try {
    const isMatch = await bcrypt.compare(candidatePin, this.pin);
    
    if (isMatch) {
      // Reset login attempts on successful login
      this.loginAttempts = 0;
      this.lockoutUntil = null;
      this.lastLogin = new Date();
      await this.save();
      return true;
    } else {
      // Increment login attempts
      this.loginAttempts += 1;
      
      // Lock account after max attempts
      const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 3;
      if (this.loginAttempts >= maxAttempts) {
        // Lock for 15 minutes
        this.lockoutUntil = Date.now() + 15 * 60 * 1000;
      }
      
      await this.save();
      return false;
    }
  } catch (error) {
    throw new Error('Error verifying PIN: ' + error.message);
  }
};

// Method to unlock account (admin function)
CustomerSchema.methods.unlock = function() {
  this.loginAttempts = 0;
  this.lockoutUntil = null;
};

// Index for efficient queries
CustomerSchema.index({ customerId: 1 });
CustomerSchema.index({ email: 1 });

module.exports = mongoose.model('Customer', CustomerSchema);