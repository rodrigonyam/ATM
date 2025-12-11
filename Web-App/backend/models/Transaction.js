const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: String,
    required: true,
    ref: 'Customer'
  },
  accountId: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['deposit', 'withdrawal', 'balance_inquiry']
  },
  amount: {
    type: Number,
    required: function() {
      return this.type !== 'balance_inquiry';
    },
    min: 0
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  },
  balance: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  collection: 'transactions'
});

// Index for efficient queries
TransactionSchema.index({ customerId: 1, timestamp: -1 });
TransactionSchema.index({ accountId: 1, timestamp: -1 });
TransactionSchema.index({ transactionId: 1 });

module.exports = mongoose.model('Transaction', TransactionSchema);