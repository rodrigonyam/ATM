const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import database configuration
let database;
let usingMockDatabase = false;

try {
  database = require('./config/database');
} catch (error) {
  console.log('⚠️  MongoDB not available, using mock database');
  database = require('./config/mockDatabase');
  usingMockDatabase = true;
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Import models and services
let Customer, Account, Transaction;
const ATMService = require('./services/atmService');

// Initialize ATM service (will set models after database connection)
const atmService = new ATMService();

// Routes

// Health check
app.get('/api/health', (req, res) => {
  const dbConnection = database.getConnectionState();
  res.json({ 
    status: 'OK', 
    message: 'ATM Simulator API is running',
    timestamp: new Date().toISOString(),
    database: {
      connected: database.isHealthy(),
      state: dbConnection.state,
      host: dbConnection.host,
      port: dbConnection.port,
      name: dbConnection.name
    }
  });
});

// Get sample customers info
app.get('/api/customers/samples', (req, res) => {
  const samples = [
    {
      customerId: '1234567890',
      name: 'John Doe',
      accounts: [
        { type: 'Checking', balance: 1500.00 },
        { type: 'Savings', balance: 3200.00 }
      ]
    },
    {
      customerId: '0987654321', 
      name: 'Jane Smith',
      accounts: [
        { type: 'Checking', balance: 2750.50 },
        { type: 'Savings', balance: 5500.00 },
        { type: 'EarlyAccess', balance: 150.25 }
      ]
    },
    {
      customerId: '1111222233',
      name: 'Bob Johnson', 
      accounts: [
        { type: 'Checking', balance: 500.25 }
      ]
    }
  ];
  res.json(samples);
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { customerId, pin } = req.body;
  
  if (!customerId || !pin) {
    return res.status(400).json({ 
      success: false, 
      message: 'Customer ID and PIN are required' 
    });
  }
  
  try {
    const loginResult = await atmService.login(customerId, pin);
    
    if (loginResult.success) {
      const customerName = atmService.getCustomerName(loginResult.sessionId);
      res.json({ 
        success: true, 
        sessionId: loginResult.sessionId,
        customerName,
        message: 'Login successful' 
      });
    } else {
      const remainingAttempts = await atmService.getRemainingAttempts(customerId);
      res.status(401).json({ 
        success: false, 
        message: remainingAttempts > 0 ? 
          `Invalid credentials! ${remainingAttempts} attempt(s) remaining.` :
          'Account locked due to too many failed attempts.',
        error: loginResult.error
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error during login' 
    });
  }
});

// Get customer accounts
app.get('/api/accounts/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  
  if (!atmService.isValidSession(sessionId)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session' 
    });
  }
  
  try {
    const accounts = await atmService.getCustomerAccounts(sessionId);
    res.json({ success: true, accounts });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching accounts' 
    });
  }
});

// Select account
app.post('/api/accounts/:sessionId/select', async (req, res) => {
  const { sessionId } = req.params;
  const { accountId } = req.body;
  
  if (!atmService.isValidSession(sessionId)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session' 
    });
  }
  
  try {
    const result = await atmService.selectAccount(sessionId, accountId);
    if (result.success) {
      res.json({ 
        success: true, 
        message: `${result.account.accountType} account selected successfully`,
        account: result.account
      });
    } else {
      res.status(400).json({ 
        success: false, 
        message: result.error || 'Failed to select account'
      });
    }
  } catch (error) {
    console.error('Error selecting account:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error selecting account' 
    });
  }
});

// Get balance
app.get('/api/balance/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  
  if (!atmService.isValidSession(sessionId)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session' 
    });
  }
  
  if (!atmService.hasAccountSelected(sessionId)) {
    return res.status(400).json({ 
      success: false, 
      message: 'No account selected' 
    });
  }
  
  try {
    const balance = await atmService.getBalance(sessionId);
    const accountType = await atmService.getCurrentAccountType(sessionId);
    const remainingLimit = await atmService.getRemainingWithdrawalLimit(sessionId);
    
    res.json({ 
      success: true, 
      balance,
      accountType,
      remainingWithdrawalLimit: remainingLimit
    });
  } catch (error) {
    console.error('Error getting balance:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Error getting balance' 
    });
  }
});

// Deposit
app.post('/api/deposit/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  const { amount } = req.body;
  
  if (!atmService.isValidSession(sessionId)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session' 
    });
  }
  
  if (!atmService.hasAccountSelected(sessionId)) {
    return res.status(400).json({ 
      success: false, 
      message: 'No account selected' 
    });
  }
  
  if (!amount || amount <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid deposit amount' 
    });
  }
  
  try {
    const result = await atmService.deposit(sessionId, parseFloat(amount));
    if (result.success) {
      res.json({ 
        success: true, 
        message: `Deposit of $${amount} successful`,
        balance: result.balance,
        transaction: result.transaction
      });
    } else {
      res.status(400).json({ 
        success: false, 
        message: result.error || 'Deposit failed' 
      });
    }
  } catch (error) {
    console.error('Error processing deposit:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error processing deposit' 
    });
  }
});

// Withdraw
app.post('/api/withdraw/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  const { amount } = req.body;
  
  if (!atmService.isValidSession(sessionId)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session' 
    });
  }
  
  if (!atmService.hasAccountSelected(sessionId)) {
    return res.status(400).json({ 
      success: false, 
      message: 'No account selected' 
    });
  }
  
  if (!amount || amount <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid withdrawal amount' 
    });
  }
  
  try {
    const result = await atmService.withdraw(sessionId, parseFloat(amount));
    if (result.success) {
      res.json({ 
        success: true, 
        message: `Withdrawal of $${amount} successful`,
        balance: result.balance,
        remainingLimit: result.remainingLimit,
        transaction: result.transaction
      });
    } else {
      res.status(400).json({ 
        success: false, 
        message: result.error || 'Withdrawal failed'
      });
    }
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error processing withdrawal' 
    });
  }
});

// Get transaction history
app.get('/api/transactions/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  
  if (!atmService.isValidSession(sessionId)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session' 
    });
  }
  
  if (!atmService.hasAccountSelected(sessionId)) {
    return res.status(400).json({ 
      success: false, 
      message: 'No account selected' 
    });
  }
  
  try {
    const transactions = await atmService.getTransactionHistory(sessionId);
    res.json({ success: true, transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching transaction history' 
    });
  }
});

// Logout
app.post('/api/auth/logout/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  
  atmService.logout(sessionId);
  res.json({ 
    success: true, 
    message: 'Logout successful' 
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Internal server error' 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Endpoint not found' 
  });
});

// Database connection and server startup
async function startServer() {
  try {
    // Connect to database (MongoDB or Mock)
    await database.connect();
    
    // Set up models based on database type
    if (usingMockDatabase) {
      Customer = database.Customer;
      Account = database.Account;
      Transaction = database.Transaction;
    } else {
      const models = require('./models');
      Customer = models.Customer;
      Account = models.Account;
      Transaction = models.Transaction;
    }
    
    // Set models in ATM service
    atmService.setModels(Customer, Account, Transaction);
    
    // Create sample data if database is empty
    await database.createSampleData();
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🏦 ATM Simulator API Server running on port ${PORT}`);
      console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
      const dbType = usingMockDatabase ? 'Mock DB (In-Memory)' : 'MongoDB';
      console.log(`🗄️  Database: ${database.isHealthy() ? '✅' : '❌'} ${dbType}`);
      
      if (usingMockDatabase) {
        console.log('💡 Demo Credentials:');
        console.log('   Customer ID: CUST001, PIN: 1234');
        console.log('   Customer ID: CUST002, PIN: 5678');
      }
    });
    
  } catch (error) {
    // If MongoDB fails, try to fallback to mock database
    if (!usingMockDatabase) {
      console.log('🔄 Falling back to mock database...');
      try {
        database = require('./config/mockDatabase');
        usingMockDatabase = true;
        
        await database.connect();
        
        // Set up mock models
        Customer = database.Customer;
        Account = database.Account;
        Transaction = database.Transaction;
        
        // Set models in ATM service
        atmService.setModels(Customer, Account, Transaction);
        
        await database.createSampleData();
        
        app.listen(PORT, () => {
          console.log(`🏦 ATM Simulator API Server running on port ${PORT}`);
          console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
          console.log(`🗄️  Database: ✅ Mock DB (In-Memory) - Fallback Mode`);
          console.log('💡 Demo Credentials:');
          console.log('   Customer ID: CUST001, PIN: 1234');
          console.log('   Customer ID: CUST002, PIN: 5678');
        });
        
      } catch (fallbackError) {
        console.error('❌ Failed to start server with fallback:', fallbackError);
        process.exit(1);
      }
    } else {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  }
}

// Graceful shutdown handling
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server gracefully...');
  try {
    await database.disconnect();
    console.log('✅ Server shutdown completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down...');
  try {
    await database.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

// Start the server
startServer();

module.exports = app;