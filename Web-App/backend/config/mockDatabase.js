// Development/Mock Database for when MongoDB is not available
const crypto = require('crypto');

class MockDatabase {
  constructor() {
    this.customers = new Map();
    this.accounts = new Map();
    this.transactions = new Map();
    this.isConnected = false;
  }

  async connect() {
    console.log('📝 Using Mock Database (In-Memory) - For Development Only');
    this.isConnected = true;
    return true;
  }

  async disconnect() {
    console.log('📝 Mock Database disconnected');
    this.isConnected = false;
  }

  isHealthy() {
    return this.isConnected;
  }

  getConnectionState() {
    return {
      state: this.isConnected ? 'connected' : 'disconnected',
      isConnected: this.isConnected,
      host: 'localhost',
      port: 'mock',
      name: 'mock_atm_simulator'
    };
  }

  async createSampleData() {
    console.log('📝 Creating mock sample data...');
    
    // Mock customers (PINs are already hashed for demo)
    const customers = [
      {
        customerId: 'CUST001',
        name: 'John Smith',
        pin: '$2b$12$8H1.WjY4oO4Oir7E.1EGqOzJvA.Bf.Uj7gQ8F0M9Rr6B1zGqJ5mL.', // hash of '1234'
        email: 'john.smith@email.com',
        phone: '+1-555-0123',
        address: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          zipCode: '12345',
          country: 'USA'
        },
        isActive: true,
        loginAttempts: 0,
        lockoutUntil: null,
        lastLogin: null
      },
      {
        customerId: 'CUST002',
        name: 'Jane Doe',
        pin: '$2b$12$ZP.N6J4xF8RKF2Lc5tW/Y.rH1I.Hg3m2Kk8B.fE9vR7A.sL4oY6X2', // hash of '5678'
        email: 'jane.doe@email.com',
        phone: '+1-555-0456',
        address: {
          street: '456 Oak Ave',
          city: 'Springfield',
          state: 'IL',
          zipCode: '62701',
          country: 'USA'
        },
        isActive: true,
        loginAttempts: 0,
        lockoutUntil: null,
        lastLogin: null
      }
    ];

    customers.forEach(customer => {
      this.customers.set(customer.customerId, customer);
    });

    // Mock accounts
    const accounts = [
      {
        accountId: 'ACC001',
        customerId: 'CUST001',
        accountType: 'Checking',
        balance: 1500.00,
        dailyWithdrawalAmount: 0,
        lastWithdrawalDate: null,
        createdAt: new Date(),
        isActive: true
      },
      {
        accountId: 'ACC002',
        customerId: 'CUST001',
        accountType: 'Savings',
        balance: 5000.00,
        dailyWithdrawalAmount: 0,
        lastWithdrawalDate: null,
        createdAt: new Date(),
        isActive: true
      },
      {
        accountId: 'ACC003',
        customerId: 'CUST002',
        accountType: 'Checking',
        balance: 2500.00,
        dailyWithdrawalAmount: 0,
        lastWithdrawalDate: null,
        createdAt: new Date(),
        isActive: true
      },
      {
        accountId: 'ACC004',
        customerId: 'CUST002',
        accountType: 'EarlyAccess',
        balance: 800.00,
        dailyWithdrawalAmount: 0,
        lastWithdrawalDate: null,
        createdAt: new Date(),
        isActive: true
      }
    ];

    accounts.forEach(account => {
      this.accounts.set(account.accountId, account);
    });

    console.log(`✅ Created ${customers.length} mock customers and ${accounts.length} mock accounts`);
  }

  // Mock implementations for the models
  Customer = {
    findOne: async (query) => {
      for (const [id, customer] of this.customers) {
        if (query.customerId && customer.customerId === query.customerId && 
            (!query.isActive || customer.isActive === query.isActive)) {
          return {
            ...customer,
            verifyPin: async function(candidatePin) {
              // For demo purposes, accept '1234' for CUST001 and '5678' for CUST002
              if (this.customerId === 'CUST001' && candidatePin === '1234') return true;
              if (this.customerId === 'CUST002' && candidatePin === '5678') return true;
              return false;
            },
            save: async function() {
              mockDb.customers.set(this.customerId, this);
            }
          };
        }
      }
      return null;
    }
  };

  Account = {
    find: async (query) => {
      const results = [];
      for (const [id, account] of this.accounts) {
        if (query.customerId && account.customerId === query.customerId && 
            (!query.isActive || account.isActive === query.isActive)) {
          results.push(this.createAccountModel(account));
        }
      }
      return results;
    },

    findOne: async (query) => {
      for (const [id, account] of this.accounts) {
        if ((query.accountId && account.accountId === query.accountId) ||
            (query.customerId && account.customerId === query.customerId)) {
          if (!query.isActive || account.isActive === query.isActive) {
            return this.createAccountModel(account);
          }
        }
      }
      return null;
    },

    createAccountModel: (account) => {
      return {
        ...account,
        get dailyWithdrawalLimit() {
          switch (this.accountType) {
            case 'Checking': return 1000;
            case 'Savings': return 500;
            case 'EarlyAccess': return 300;
            default: return 0;
          }
        },
        canWithdraw: function(amount) {
          const today = new Date().toDateString();
          const lastWithdrawalDay = this.lastWithdrawalDate ? this.lastWithdrawalDate.toDateString() : null;
          const currentDailyAmount = (lastWithdrawalDay === today) ? this.dailyWithdrawalAmount : 0;
          return (currentDailyAmount + amount) <= this.dailyWithdrawalLimit && amount <= this.balance;
        },
        processWithdrawal: function(amount) {
          const today = new Date();
          const todayString = today.toDateString();
          const lastWithdrawalDay = this.lastWithdrawalDate ? this.lastWithdrawalDate.toDateString() : null;
          
          if (lastWithdrawalDay !== todayString) {
            this.dailyWithdrawalAmount = 0;
          }
          
          this.balance -= amount;
          this.dailyWithdrawalAmount += amount;
          this.lastWithdrawalDate = today;
        },
        save: async function() {
          mockDb.accounts.set(this.accountId, this);
        }
      };
    }
  };

  Transaction = function(data) {
    return {
      ...data,
      save: async function() {
        mockDb.transactions.set(this.transactionId, this);
      }
    };
  };

  TransactionModel = {
    find: async (query) => {
      const results = [];
      for (const [id, transaction] of this.transactions) {
        if (query.accountId && transaction.accountId === query.accountId) {
          results.push(transaction);
        }
      }
      // Sort by timestamp descending and limit
      return results.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);
    }
  };
}

// Create singleton instance
const mockDb = new MockDatabase();

// Export the mock database with the same interface as the real one
module.exports = {
  connect: () => mockDb.connect(),
  disconnect: () => mockDb.disconnect(),
  isHealthy: () => mockDb.isHealthy(),
  getConnectionState: () => mockDb.getConnectionState(),
  createSampleData: () => mockDb.createSampleData(),
  Customer: mockDb.Customer,
  Account: mockDb.Account,
  Transaction: mockDb.Transaction
};