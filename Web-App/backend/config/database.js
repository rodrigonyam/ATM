const mongoose = require('mongoose');
require('dotenv').config();

class Database {
  constructor() {
    this.connection = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      // Check if already connected
      if (this.isConnected && mongoose.connection.readyState === 1) {
        console.log('Database already connected');
        return this.connection;
      }

      // MongoDB connection options
      const options = {
        maxPoolSize: 10, // Maintain up to 10 socket connections
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        family: 4 // Use IPv4, skip trying IPv6
      };

      // Connect to MongoDB
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/atm_simulator';
      
      console.log('Connecting to MongoDB...');
      console.log('📍 Connection URI:', mongoUri);
      
      this.connection = await mongoose.connect(mongoUri, options);
      
      this.isConnected = true;
      console.log('✅ MongoDB connected successfully');
      
      // Handle connection events
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        console.log('⚠️  MongoDB disconnected');
        this.isConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        console.log('🔄 MongoDB reconnected');
        this.isConnected = true;
      });

      return this.connection;
      
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
      console.log('💡 Suggestion: Install MongoDB locally or use MongoDB Atlas cloud service');
      console.log('💡 For local MongoDB: https://www.mongodb.com/try/download/community');
      console.log('💡 For MongoDB Atlas: https://www.mongodb.com/cloud/atlas');
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.connection) {
        await mongoose.connection.close();
        this.isConnected = false;
        console.log('✅ MongoDB disconnected successfully');
      }
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error);
      throw error;
    }
  }

  isHealthy() {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  getConnectionState() {
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    return {
      state: states[mongoose.connection.readyState],
      isConnected: this.isConnected,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name
    };
  }

  async createSampleData() {
    try {
      const Customer = require('../models/Customer');
      const Account = require('../models/Account');
      const Transaction = require('../models/Transaction');

      // Check if data already exists
      const existingCustomer = await Customer.findOne({ customerId: 'CUST001' });
      if (existingCustomer) {
        console.log('Sample data already exists');
        return;
      }

      console.log('Creating sample data...');

      // Create sample customers
      const customers = [
        {
          customerId: 'CUST001',
          name: 'John Smith',
          pin: '1234',
          email: 'john.smith@email.com',
          phone: '+1-555-0123',
          address: {
            street: '123 Main St',
            city: 'Anytown',
            state: 'CA',
            zipCode: '12345',
            country: 'USA'
          }
        },
        {
          customerId: 'CUST002',
          name: 'Jane Doe',
          pin: '5678',
          email: 'jane.doe@email.com',
          phone: '+1-555-0456',
          address: {
            street: '456 Oak Ave',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62701',
            country: 'USA'
          }
        }
      ];

      // Save customers (PINs will be hashed automatically)
      const savedCustomers = await Customer.insertMany(customers);
      console.log(`✅ Created ${savedCustomers.length} sample customers`);

      // Create sample accounts
      const accounts = [
        {
          accountId: 'ACC001',
          customerId: 'CUST001',
          accountType: 'Checking',
          balance: 1500.00
        },
        {
          accountId: 'ACC002',
          customerId: 'CUST001',
          accountType: 'Savings',
          balance: 5000.00
        },
        {
          accountId: 'ACC003',
          customerId: 'CUST002',
          accountType: 'Checking',
          balance: 2500.00
        },
        {
          accountId: 'ACC004',
          customerId: 'CUST002',
          accountType: 'EarlyAccess',
          balance: 800.00
        }
      ];

      const savedAccounts = await Account.insertMany(accounts);
      console.log(`✅ Created ${savedAccounts.length} sample accounts`);

      // Create sample transactions
      const transactions = [
        {
          transactionId: 'TXN001',
          customerId: 'CUST001',
          accountId: 'ACC001',
          type: 'deposit',
          amount: 500.00,
          balance: 1500.00,
          description: 'Initial deposit'
        },
        {
          transactionId: 'TXN002',
          customerId: 'CUST002',
          accountId: 'ACC003',
          type: 'deposit',
          amount: 1000.00,
          balance: 2500.00,
          description: 'Salary deposit'
        }
      ];

      const savedTransactions = await Transaction.insertMany(transactions);
      console.log(`✅ Created ${savedTransactions.length} sample transactions`);

      console.log('✅ Sample data created successfully');

    } catch (error) {
      console.error('❌ Error creating sample data:', error);
      throw error;
    }
  }
}

// Create singleton instance
const database = new Database();

module.exports = database;