using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using ATMSimulator.Models;

namespace ATMSimulator.Data
{
    /// <summary>
    /// JSON file-based data repository for persistent storage
    /// </summary>
    public class JsonFileRepository : IDataRepository
    {
        private readonly string _dataFilePath;
        private readonly JsonSerializerOptions _jsonOptions;
        private ATMData _data;
        private readonly object _fileLock = new object();

        public JsonFileRepository(string dataFilePath = "atm_data.json")
        {
            _dataFilePath = dataFilePath;
            _jsonOptions = new JsonSerializerOptions
            {
                WriteIndented = true,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };
            _data = new ATMData();
        }

        #region Customer Operations
        
        public async Task<Customer> GetCustomerAsync(string customerId)
        {
            await LoadDataAsync();
            return _data.Customers.Find(c => c.CustomerId == customerId);
        }

        public async Task<List<Customer>> GetAllCustomersAsync()
        {
            await LoadDataAsync();
            return new List<Customer>(_data.Customers);
        }

        public async Task SaveCustomerAsync(Customer customer)
        {
            await LoadDataAsync();
            
            var existingIndex = _data.Customers.FindIndex(c => c.CustomerId == customer.CustomerId);
            if (existingIndex >= 0)
            {
                _data.Customers[existingIndex] = customer;
            }
            else
            {
                _data.Customers.Add(customer);
            }
            
            await SaveDataAsync();
        }

        public async Task DeleteCustomerAsync(string customerId)
        {
            await LoadDataAsync();
            
            _data.Customers.RemoveAll(c => c.CustomerId == customerId);
            // Also remove all accounts for this customer
            _data.Accounts.RemoveAll(a => a.CustomerId == customerId);
            
            await SaveDataAsync();
        }

        public async Task<bool> CustomerExistsAsync(string customerId)
        {
            await LoadDataAsync();
            return _data.Customers.Exists(c => c.CustomerId == customerId);
        }

        #endregion

        #region Account Operations

        public async Task<Account> GetAccountAsync(string accountId)
        {
            await LoadDataAsync();
            return _data.Accounts.Find(a => a.AccountId == accountId);
        }

        public async Task<List<Account>> GetCustomerAccountsAsync(string customerId)
        {
            await LoadDataAsync();
            return _data.Accounts.FindAll(a => a.CustomerId == customerId);
        }

        public async Task<List<Account>> GetAllAccountsAsync()
        {
            await LoadDataAsync();
            return new List<Account>(_data.Accounts);
        }

        public async Task SaveAccountAsync(Account account)
        {
            await LoadDataAsync();
            
            var existingIndex = _data.Accounts.FindIndex(a => a.AccountId == account.AccountId);
            if (existingIndex >= 0)
            {
                _data.Accounts[existingIndex] = account;
            }
            else
            {
                _data.Accounts.Add(account);
            }
            
            await SaveDataAsync();
        }

        public async Task DeleteAccountAsync(string accountId)
        {
            await LoadDataAsync();
            
            _data.Accounts.RemoveAll(a => a.AccountId == accountId);
            // Also remove all transactions for this account
            _data.Transactions.RemoveAll(t => t.AccountId == accountId);
            
            await SaveDataAsync();
        }

        public async Task<bool> AccountExistsAsync(string accountId)
        {
            await LoadDataAsync();
            return _data.Accounts.Exists(a => a.AccountId == accountId);
        }

        #endregion

        #region Transaction Operations

        public async Task<Transaction> GetTransactionAsync(string transactionId)
        {
            await LoadDataAsync();
            return _data.Transactions.Find(t => t.TransactionId == transactionId);
        }

        public async Task<List<Transaction>> GetAccountTransactionsAsync(string accountId, int limit = 10)
        {
            await LoadDataAsync();
            
            var accountTransactions = _data.Transactions
                .FindAll(t => t.AccountId == accountId)
                .OrderByDescending(t => t.Timestamp)
                .Take(limit)
                .ToList();
                
            return accountTransactions;
        }

        public async Task<List<Transaction>> GetAllTransactionsAsync()
        {
            await LoadDataAsync();
            return new List<Transaction>(_data.Transactions);
        }

        public async Task SaveTransactionAsync(Transaction transaction)
        {
            await LoadDataAsync();
            
            var existingIndex = _data.Transactions.FindIndex(t => t.TransactionId == transaction.TransactionId);
            if (existingIndex >= 0)
            {
                _data.Transactions[existingIndex] = transaction;
            }
            else
            {
                _data.Transactions.Add(transaction);
            }
            
            await SaveDataAsync();
        }

        #endregion

        #region Data Management

        public async Task LoadDataAsync()
        {
            if (!File.Exists(_dataFilePath))
            {
                _data = new ATMData();
                return;
            }

            try
            {
                lock (_fileLock)
                {
                    var jsonString = File.ReadAllText(_dataFilePath);
                    if (!string.IsNullOrEmpty(jsonString))
                    {
                        _data = JsonSerializer.Deserialize<ATMData>(jsonString, _jsonOptions) ?? new ATMData();
                    }
                    else
                    {
                        _data = new ATMData();
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error loading data from file: {ex.Message}");
                _data = new ATMData();
            }

            await Task.CompletedTask;
        }

        public async Task SaveDataAsync()
        {
            try
            {
                var jsonString = JsonSerializer.Serialize(_data, _jsonOptions);
                
                lock (_fileLock)
                {
                    // Create backup of existing file
                    if (File.Exists(_dataFilePath))
                    {
                        var backupPath = _dataFilePath + ".backup";
                        File.Copy(_dataFilePath, backupPath, true);
                    }
                    
                    File.WriteAllText(_dataFilePath, jsonString);
                }
                
                Console.WriteLine($"Data saved to {_dataFilePath}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error saving data to file: {ex.Message}");
                throw;
            }

            await Task.CompletedTask;
        }

        public async Task<bool> DataFileExistsAsync()
        {
            return await Task.FromResult(File.Exists(_dataFilePath));
        }

        public async Task InitializeDataAsync()
        {
            if (await DataFileExistsAsync())
            {
                await LoadDataAsync();
                Console.WriteLine("Loaded existing data from file.");
            }
            else
            {
                // Initialize with sample data
                await CreateSampleDataAsync();
                Console.WriteLine("Created new data file with sample data.");
            }
        }

        #endregion

        #region Private Methods

        private async Task CreateSampleDataAsync()
        {
            _data = new ATMData();

            // Create sample customers
            var customer1 = new Customer("1234567890", "1234", "John Doe");
            var customer2 = new Customer("0987654321", "5678", "Jane Smith");
            var customer3 = new Customer("1111222233", "9999", "Bob Johnson");

            // Create sample accounts
            var account1 = new Account("1234567890-CHK", "1234", "John Doe", AccountType.CHECKING, 1500.00m);
            var account2 = new Account("1234567890-SAV", "1234", "John Doe", AccountType.SAVINGS, 3200.00m);
            var account3 = new Account("0987654321-CHK", "5678", "Jane Smith", AccountType.CHECKING, 2750.50m);
            var account4 = new Account("0987654321-SAV", "5678", "Jane Smith", AccountType.SAVINGS, 5500.00m);
            var account5 = new Account("0987654321-EA", "5678", "Jane Smith", AccountType.EARLY_ACCESS, 150.25m);
            var account6 = new Account("1111222233-CHK", "9999", "Bob Johnson", AccountType.CHECKING, 500.25m);

            // Add accounts to customers
            customer1.AddAccount(account1);
            customer1.AddAccount(account2);
            customer2.AddAccount(account3);
            customer2.AddAccount(account4);
            customer2.AddAccount(account5);
            customer3.AddAccount(account6);

            // Set customer IDs in accounts
            account1.CustomerId = customer1.CustomerId;
            account2.CustomerId = customer1.CustomerId;
            account3.CustomerId = customer2.CustomerId;
            account4.CustomerId = customer2.CustomerId;
            account5.CustomerId = customer2.CustomerId;
            account6.CustomerId = customer3.CustomerId;

            // Save to data structure
            _data.Customers.AddRange(new[] { customer1, customer2, customer3 });
            _data.Accounts.AddRange(new[] { account1, account2, account3, account4, account5, account6 });

            // Create some initial transactions
            var transaction1 = new Transaction("TXN001", account1.AccountId, "Deposit", 1000.00m, 1500.00m, "Initial deposit");
            var transaction2 = new Transaction("TXN002", account3.AccountId, "Deposit", 2000.00m, 2750.50m, "Salary deposit");

            _data.Transactions.AddRange(new[] { transaction1, transaction2 });

            await SaveDataAsync();
        }

        #endregion
    }

    /// <summary>
    /// Data container class for JSON serialization
    /// </summary>
    public class ATMData
    {
        public List<Customer> Customers { get; set; } = new List<Customer>();
        public List<Account> Accounts { get; set; } = new List<Account>();
        public List<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}