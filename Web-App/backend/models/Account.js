const mongoose = require('mongoose');

const AccountSchema = new mongoose.Schema({
  accountId: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: String,
    required: true,
    ref: 'Customer'
  },
  accountType: {
    type: String,
    required: true,
    enum: ['Checking', 'Savings', 'EarlyAccess'],
    default: 'Checking'
  },
  balance: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  dailyWithdrawalAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  lastWithdrawalDate: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  collection: 'accounts'
});

// Virtual for withdrawal limits based on account type
AccountSchema.virtual('dailyWithdrawalLimit').get(function() {
  switch (this.accountType) {
    case 'Checking':
      return 1000;
    case 'Savings':
      return 500;
    case 'EarlyAccess':
      return 300;
    default:
      return 0;
  }
});

// Method to check if withdrawal is allowed
AccountSchema.methods.canWithdraw = function(amount) {
  const today = new Date().toDateString();
  const lastWithdrawalDay = this.lastWithdrawalDate ? this.lastWithdrawalDate.toDateString() : null;
  
  // Reset daily amount if it's a new day
  const currentDailyAmount = (lastWithdrawalDay === today) ? this.dailyWithdrawalAmount : 0;
  
  return (currentDailyAmount + amount) <= this.dailyWithdrawalLimit && amount <= this.balance;
};

// Method to process withdrawal
AccountSchema.methods.processWithdrawal = function(amount) {
  const today = new Date();
  const todayString = today.toDateString();
  const lastWithdrawalDay = this.lastWithdrawalDate ? this.lastWithdrawalDate.toDateString() : null;
  
  // Reset daily amount if it's a new day
  if (lastWithdrawalDay !== todayString) {
    this.dailyWithdrawalAmount = 0;
  }
  
  this.balance -= amount;
  this.dailyWithdrawalAmount += amount;
  this.lastWithdrawalDate = today;
};

// Index for efficient queries
AccountSchema.index({ customerId: 1 });
AccountSchema.index({ accountId: 1 });

module.exports = mongoose.model('Account', AccountSchema);