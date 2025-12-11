// Account Types
const AccountType = {
  CHECKING: 'Checking',
  SAVINGS: 'Savings', 
  EARLY_ACCESS: 'EarlyAccess'
};

// Transaction Types
const TransactionType = {
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  BALANCE_INQUIRY: 'BalanceInquiry'
};

// Transaction Class
class Transaction {
  constructor(type, amount, description) {
    this.type = type;
    this.amount = amount;
    this.description = description;
    this.timestamp = new Date();
  }

  toString() {
    return `${this.timestamp.toISOString().slice(0, 19).replace('T', ' ')} - ${this.type}: ${this.description}`;
  }
}

// Account Class
class Account {
  constructor(accountNumber, pin, accountHolder, type, initialBalance = 0) {
    this.accountNumber = accountNumber;
    this.pin = pin;
    this.accountHolder = accountHolder;
    this.type = type;
    this.balance = initialBalance;
    this.transactionHistory = [];
    this.withdrawalLimit = this.getWithdrawalLimit(type);
    this.dailyWithdrawn = 0;
    this.lastWithdrawalDate = new Date();
    this.lastWithdrawalDate.setDate(this.lastWithdrawalDate.getDate() - 1);
  }

  getWithdrawalLimit(type) {
    switch (type) {
      case AccountType.CHECKING:
        return 1000;
      case AccountType.SAVINGS:
        return 500;
      case AccountType.EARLY_ACCESS:
        return 200;
      default:
        return 300;
    }
  }

  verifyPIN(pin) {
    return this.pin === pin;
  }

  deposit(amount) {
    if (amount <= 0) return false;
    
    this.balance += amount;
    this.addTransaction(TransactionType.DEPOSIT, amount, `Deposit of $${amount.toFixed(2)} to ${this.type} account`);
    return true;
  }

  withdraw(amount) {
    if (amount <= 0 || amount > this.balance) return false;
    
    // Reset daily withdrawn if new day
    if (this.lastWithdrawalDate < new Date().toDateString()) {
      this.dailyWithdrawn = 0;
      this.lastWithdrawalDate = new Date().toDateString();
    }
    
    // Check daily withdrawal limit
    if (this.dailyWithdrawn + amount > this.withdrawalLimit) return false;
    
    // Check account type restrictions
    if (!this.canWithdraw(amount)) return false;
    
    this.balance -= amount;
    this.dailyWithdrawn += amount;
    this.addTransaction(TransactionType.WITHDRAWAL, amount, `Withdrawal of $${amount.toFixed(2)} from ${this.type} account`);
    return true;
  }

  canWithdraw(amount) {
    switch (this.type) {
      case AccountType.CHECKING:
        return true;
      case AccountType.SAVINGS:
        return amount <= 300;
      case AccountType.EARLY_ACCESS:
        return amount <= 100 && this.balance >= 50;
      default:
        return true;
    }
  }

  addTransaction(type, amount, description) {
    const transaction = new Transaction(type, amount, description);
    this.transactionHistory.push(transaction);
  }

  getRecentTransactions(count = 10) {
    return this.transactionHistory
      .slice(-count)
      .reverse();
  }

  getRemainingWithdrawalLimit() {
    if (this.lastWithdrawalDate < new Date().toDateString()) {
      return this.withdrawalLimit;
    }
    return this.withdrawalLimit - this.dailyWithdrawn;
  }

  getAccountTypeDisplay() {
    switch (this.type) {
      case AccountType.CHECKING:
        return 'Checking Account';
      case AccountType.SAVINGS:
        return 'Savings Account';
      case AccountType.EARLY_ACCESS:
        return 'Early Access Account';
      default:
        return 'Unknown Account';
    }
  }
}

// Customer Class
class Customer {
  constructor(customerId, pin, name) {
    this.customerId = customerId;
    this.pin = pin;
    this.name = name;
    this.accounts = [];
  }

  verifyPIN(pin) {
    return this.pin === pin;
  }

  addAccount(account) {
    this.accounts.push(account);
  }

  getAccount(type) {
    return this.accounts.find(a => a.type === type);
  }

  getAllAccounts() {
    return this.accounts.sort((a, b) => a.type.localeCompare(b.type));
  }

  getTotalBalance() {
    return this.accounts.reduce((sum, account) => sum + account.balance, 0);
  }
}

module.exports = {
  AccountType,
  TransactionType,
  Transaction,
  Account,
  Customer
};