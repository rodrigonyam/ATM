const { v4: uuidv4 } = require('uuid');

class ATMService {
  constructor(models = null) {
    this.sessions = new Map();
    this.maxLoginAttempts = 3;
    this.models = models;
  }

  setModels(Customer, Account, Transaction) {
    this.models = { Customer, Account, Transaction };
  }

  async login(customerId, pin) {
    try {
      const customer = await this.models.Customer.findOne({ customerId: customerId, isActive: true });
      
      if (!customer) {
        return { success: false, error: 'Customer not found' };
      }

      const isValidPin = await customer.verifyPin(pin);
      
      if (isValidPin) {
        const sessionId = uuidv4();
        this.sessions.set(sessionId, {
          customerId: customer.customerId,
          customerName: customer.name,
          currentAccountId: null,
          loginTime: new Date()
        });
        
        return { success: true, sessionId: sessionId };
      } else {
        return { success: false, error: 'Invalid PIN or account locked' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  }

  logout(sessionId) {
    this.sessions.delete(sessionId);
  }

  isValidSession(sessionId) {
    return this.sessions.has(sessionId);
  }

  getCustomerName(sessionId) {
    const session = this.sessions.get(sessionId);
    return session?.customerName || 'Unknown';
  }

  async getCustomerAccounts(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return [];
    
    try {
      const accounts = await this.models.Account.find({ 
        customerId: session.customerId, 
        isActive: true 
      });
      
      return accounts.map(account => ({
        accountId: account.accountId,
        type: account.accountType,
        balance: account.balance,
        withdrawalLimit: account.dailyWithdrawalLimit,
        displayName: `${account.accountType} Account`
      }));
    } catch (error) {
      console.error('Error fetching accounts:', error);
      return [];
    }
  }

  async selectAccount(sessionId, accountId) {
    const session = this.sessions.get(sessionId);
    if (!session) return { success: false, error: 'Invalid session' };
    
    try {
      const account = await Account.findOne({ 
        accountId: accountId,
        customerId: session.customerId,
        isActive: true 
      });
      
      if (account) {
        session.currentAccountId = account.accountId;
        return { success: true, account: account };
      }
      return { success: false, error: 'Account not found' };
    } catch (error) {
      console.error('Error selecting account:', error);
      return { success: false, error: error.message };
    }
  }

  hasAccountSelected(sessionId) {
    const session = this.sessions.get(sessionId);
    return session?.currentAccountId != null;
  }

  async getCurrentAccountType(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session?.currentAccountId) return 'No Account Selected';
    
    try {
      const account = await Account.findOne({ accountId: session.currentAccountId });
      return account ? `${account.accountType} Account` : 'No Account Selected';
    } catch (error) {
      console.error('Error getting current account:', error);
      return 'Error Loading Account';
    }
  }

  async getBalance(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session || !session.currentAccountId) {
      throw new Error('No account selected');
    }
    
    try {
      const account = await Account.findOne({ accountId: session.currentAccountId });
      if (!account) {
        throw new Error('Account not found');
      }
      
      // Add balance inquiry transaction
      const transaction = new Transaction({
        transactionId: uuidv4(),
        customerId: session.customerId,
        accountId: account.accountId,
        type: 'balance_inquiry',
        balance: account.balance,
        description: 'Balance inquiry'
      });
      await transaction.save();
      
      return account.balance;
    } catch (error) {
      console.error('Error getting balance:', error);
      throw error;
    }
  }

  async deposit(sessionId, amount) {
    const session = this.sessions.get(sessionId);
    if (!session || !session.currentAccountId) {
      return { success: false, error: 'No account selected' };
    }
    
    if (amount <= 0) {
      return { success: false, error: 'Amount must be positive' };
    }
    
    try {
      const account = await Account.findOne({ accountId: session.currentAccountId });
      if (!account) {
        return { success: false, error: 'Account not found' };
      }
      
      // Update balance
      account.balance += amount;
      await account.save();
      
      // Record transaction
      const transaction = new Transaction({
        transactionId: uuidv4(),
        customerId: session.customerId,
        accountId: account.accountId,
        type: 'deposit',
        amount: amount,
        balance: account.balance,
        description: `Deposit of $${amount.toFixed(2)}`
      });
      await transaction.save();
      
      return { 
        success: true, 
        balance: account.balance,
        transaction: transaction
      };
    } catch (error) {
      console.error('Error processing deposit:', error);
      return { success: false, error: error.message };
    }
  }

  async withdraw(sessionId, amount) {
    const session = this.sessions.get(sessionId);
    if (!session || !session.currentAccountId) {
      return { success: false, error: 'No account selected' };
    }
    
    if (amount <= 0) {
      return { success: false, error: 'Amount must be positive' };
    }
    
    try {
      const account = await Account.findOne({ accountId: session.currentAccountId });
      if (!account) {
        return { success: false, error: 'Account not found' };
      }
      
      // Check if withdrawal is allowed
      if (!account.canWithdraw(amount)) {
        const remainingDaily = account.dailyWithdrawalLimit - account.dailyWithdrawalAmount;
        const today = new Date().toDateString();
        const lastWithdrawalDay = account.lastWithdrawalDate ? account.lastWithdrawalDate.toDateString() : null;
        
        if (lastWithdrawalDay !== today) {
          remainingDaily = account.dailyWithdrawalLimit;
        }
        
        if (amount > account.balance) {
          return { success: false, error: 'Insufficient funds' };
        } else {
          return { 
            success: false, 
            error: `Daily withdrawal limit exceeded. Remaining: $${remainingDaily.toFixed(2)}` 
          };
        }
      }
      
      // Process withdrawal
      account.processWithdrawal(amount);
      await account.save();
      
      // Record transaction
      const transaction = new Transaction({
        transactionId: uuidv4(),
        customerId: session.customerId,
        accountId: account.accountId,
        type: 'withdrawal',
        amount: amount,
        balance: account.balance,
        description: `Withdrawal of $${amount.toFixed(2)}`
      });
      await transaction.save();
      
      return { 
        success: true, 
        balance: account.balance,
        remainingLimit: account.dailyWithdrawalLimit - account.dailyWithdrawalAmount,
        transaction: transaction
      };
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      return { success: false, error: error.message };
    }
  }

  async getTransactionHistory(sessionId, limit = 10) {
    const session = this.sessions.get(sessionId);
    if (!session || !session.currentAccountId) return [];
    
    try {
      const transactions = await this.models.Transaction.find({ 
        accountId: session.currentAccountId 
      })
      .sort({ timestamp: -1 })
      .limit(limit);
      
      return transactions.map(transaction => ({
        transactionId: transaction.transactionId,
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        timestamp: transaction.timestamp,
        balance: transaction.balance
      }));
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      return [];
    }
  }

  async getRemainingWithdrawalLimit(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session?.currentAccountId) return 0;
    
    try {
      const account = await Account.findOne({ accountId: session.currentAccountId });
      if (!account) return 0;
      
      const today = new Date().toDateString();
      const lastWithdrawalDay = account.lastWithdrawalDate ? account.lastWithdrawalDate.toDateString() : null;
      
      // Reset daily amount if it's a new day
      const currentDailyAmount = (lastWithdrawalDay === today) ? account.dailyWithdrawalAmount : 0;
      
      return account.dailyWithdrawalLimit - currentDailyAmount;
    } catch (error) {
      console.error('Error getting withdrawal limit:', error);
      return 0;
    }
  }

  async getRemainingAttempts(customerId) {
    try {
      const customer = await this.models.Customer.findOne({ customerId: customerId });
      if (!customer) return 0;
      
      return Math.max(0, this.maxLoginAttempts - customer.loginAttempts);
    } catch (error) {
      console.error('Error getting remaining attempts:', error);
      return 0;
    }
  }
}

module.exports = ATMService;