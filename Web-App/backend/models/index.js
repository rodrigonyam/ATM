// Export all MongoDB models for easy importing
const Customer = require('./Customer');
const Account = require('./Account');
const Transaction = require('./Transaction');

module.exports = {
  Customer,
  Account,
  Transaction
};