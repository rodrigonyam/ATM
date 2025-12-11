using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using ATMSimulator.Models;

namespace ATMSimulator.Services
{
    /// <summary>
    /// Enhanced ATM Service with persistent data storage
    /// </summary>
    public class PersistentATMService
    {
        private readonly IDataRepository _dataRepository;
        private readonly Dictionary<string, Customer> _sessions;

        public PersistentATMService(IDataRepository dataRepository)
        {
            _dataRepository = dataRepository;
            _sessions = new Dictionary<string, Customer>();
        }

        /// <summary>
        /// Initialize the service and load existing data
        /// </summary>
        public async Task InitializeAsync()
        {
            await _dataRepository.InitializeDataAsync();
        }

        /// <summary>
        /// Authenticate customer with customer ID and PIN
        /// </summary>
        public async Task<(bool success, string sessionId, Customer customer)> LoginAsync(string customerId, string pin)
        {
            try
            {
                var customer = await _dataRepository.GetCustomerAsync(customerId);
                if (customer == null || !customer.VerifyPIN(pin))
                {
                    return (false, string.Empty, null);
                }

                // Load customer's accounts
                var accounts = await _dataRepository.GetCustomerAccountsAsync(customerId);
                customer.Accounts.Clear();
                customer.Accounts.AddRange(accounts);

                var sessionId = Guid.NewGuid().ToString();
                _sessions[sessionId] = customer;

                return (true, sessionId, customer);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Login error: {ex.Message}");
                return (false, string.Empty, null);
            }
        }

        /// <summary>
        /// Get customer by session ID
        /// </summary>
        public Customer GetCustomer(string sessionId)
        {
            return _sessions.TryGetValue(sessionId, out var customer) ? customer : null;
        }

        /// <summary>
        /// Logout customer and clear session
        /// </summary>
        public void Logout(string sessionId)
        {
            _sessions.Remove(sessionId);
        }

        /// <summary>
        /// Create a new customer account
        /// </summary>
        public async Task<bool> CreateCustomerAsync(string customerId, string pin, string name)
        {
            try
            {
                if (await _dataRepository.CustomerExistsAsync(customerId))
                {
                    return false; // Customer already exists
                }

                var customer = new Customer(customerId, pin, name);
                await _dataRepository.SaveCustomerAsync(customer);
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating customer: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Create a new bank account for a customer
        /// </summary>
        public async Task<bool> CreateAccountAsync(string customerId, string accountId, AccountType accountType, decimal initialBalance = 0)
        {
            try
            {
                if (await _dataRepository.AccountExistsAsync(accountId))
                {
                    return false; // Account already exists
                }

                var customer = await _dataRepository.GetCustomerAsync(customerId);
                if (customer == null)
                {
                    return false; // Customer doesn't exist
                }

                var account = new Account(accountId, customer.PIN, customer.Name, accountType, initialBalance);
                account.CustomerId = customerId;
                
                await _dataRepository.SaveAccountAsync(account);

                // Create initial transaction if there's a balance
                if (initialBalance > 0)
                {
                    var transaction = new Transaction(
                        Guid.NewGuid().ToString(),
                        accountId,
                        TransactionType.Deposit,
                        initialBalance,
                        initialBalance,
                        "Initial account deposit"
                    );
                    await _dataRepository.SaveTransactionAsync(transaction);
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating account: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Deposit money to an account
        /// </summary>
        public async Task<(bool success, decimal newBalance, string message)> DepositAsync(string accountId, decimal amount)
        {
            try
            {
                if (amount <= 0)
                {
                    return (false, 0, "Amount must be positive");
                }

                var account = await _dataRepository.GetAccountAsync(accountId);
                if (account == null)
                {
                    return (false, 0, "Account not found");
                }

                account.Balance += amount;
                await _dataRepository.SaveAccountAsync(account);

                // Record transaction
                var transaction = new Transaction(
                    Guid.NewGuid().ToString(),
                    accountId,
                    TransactionType.Deposit,
                    amount,
                    account.Balance,
                    $"Deposit of ${amount:F2}"
                );
                await _dataRepository.SaveTransactionAsync(transaction);

                return (true, account.Balance, $"Successfully deposited ${amount:F2}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Deposit error: {ex.Message}");
                return (false, 0, "Error processing deposit");
            }
        }

        /// <summary>
        /// Withdraw money from an account
        /// </summary>
        public async Task<(bool success, decimal newBalance, string message)> WithdrawAsync(string accountId, decimal amount)
        {
            try
            {
                if (amount <= 0)
                {
                    return (false, 0, "Amount must be positive");
                }

                var account = await _dataRepository.GetAccountAsync(accountId);
                if (account == null)
                {
                    return (false, 0, "Account not found");
                }

                // Check daily withdrawal limit
                if (account.LastWithdrawalDate.Date != DateTime.Today)
                {
                    account.DailyWithdrawn = 0;
                }

                if (account.DailyWithdrawn + amount > account.WithdrawalLimit)
                {
                    var remainingLimit = account.WithdrawalLimit - account.DailyWithdrawn;
                    return (false, account.Balance, $"Daily limit exceeded. Remaining: ${remainingLimit:F2}");
                }

                if (amount > account.Balance)
                {
                    return (false, account.Balance, "Insufficient funds");
                }

                account.Balance -= amount;
                account.DailyWithdrawn += amount;
                account.LastWithdrawalDate = DateTime.Now;
                await _dataRepository.SaveAccountAsync(account);

                // Record transaction
                var transaction = new Transaction(
                    Guid.NewGuid().ToString(),
                    accountId,
                    TransactionType.Withdrawal,
                    amount,
                    account.Balance,
                    $"Withdrawal of ${amount:F2}"
                );
                await _dataRepository.SaveTransactionAsync(transaction);

                return (true, account.Balance, $"Successfully withdrew ${amount:F2}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Withdrawal error: {ex.Message}");
                return (false, 0, "Error processing withdrawal");
            }
        }

        /// <summary>
        /// Get account balance
        /// </summary>
        public async Task<(bool success, decimal balance, string message)> GetBalanceAsync(string accountId)
        {
            try
            {
                var account = await _dataRepository.GetAccountAsync(accountId);
                if (account == null)
                {
                    return (false, 0, "Account not found");
                }

                // Record balance inquiry transaction
                var transaction = new Transaction(
                    Guid.NewGuid().ToString(),
                    accountId,
                    TransactionType.BalanceInquiry,
                    0,
                    account.Balance,
                    "Balance inquiry"
                );
                await _dataRepository.SaveTransactionAsync(transaction);

                return (true, account.Balance, "Balance retrieved successfully");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Balance inquiry error: {ex.Message}");
                return (false, 0, "Error retrieving balance");
            }
        }

        /// <summary>
        /// Get transaction history for an account
        /// </summary>
        public async Task<List<Transaction>> GetTransactionHistoryAsync(string accountId, int limit = 10)
        {
            try
            {
                return await _dataRepository.GetAccountTransactionsAsync(accountId, limit);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Transaction history error: {ex.Message}");
                return new List<Transaction>();
            }
        }

        /// <summary>
        /// Get all accounts for a customer
        /// </summary>
        public async Task<List<Account>> GetCustomerAccountsAsync(string customerId)
        {
            try
            {
                return await _dataRepository.GetCustomerAccountsAsync(customerId);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error fetching customer accounts: {ex.Message}");
                return new List<Account>();
            }
        }

        /// <summary>
        /// Delete an account (and its transactions)
        /// </summary>
        public async Task<bool> DeleteAccountAsync(string accountId)
        {
            try
            {
                await _dataRepository.DeleteAccountAsync(accountId);
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting account: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Delete a customer (and all their accounts and transactions)
        /// </summary>
        public async Task<bool> DeleteCustomerAsync(string customerId)
        {
            try
            {
                await _dataRepository.DeleteCustomerAsync(customerId);
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting customer: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Get remaining daily withdrawal limit for an account
        /// </summary>
        public async Task<decimal> GetRemainingWithdrawalLimitAsync(string accountId)
        {
            try
            {
                var account = await _dataRepository.GetAccountAsync(accountId);
                if (account == null) return 0;

                if (account.LastWithdrawalDate.Date != DateTime.Today)
                {
                    return account.WithdrawalLimit;
                }

                return account.WithdrawalLimit - account.DailyWithdrawn;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error getting withdrawal limit: {ex.Message}");
                return 0;
            }
        }
    }
}