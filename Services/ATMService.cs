using ATMSimulator.Models;

namespace ATMSimulator.Services
{
    /// <summary>
    /// Core ATM service that handles all banking operations
    /// </summary>
    public class ATMService
    {
        private readonly Dictionary<string, Customer> _customers;
        private Customer? _currentCustomer;
        private Account? _currentAccount;
        private int _loginAttempts;
        private const int MaxLoginAttempts = 3;

        public ATMService()
        {
            _customers = new Dictionary<string, Customer>();
            _loginAttempts = 0;
            InitializeSampleCustomers();
        }

        /// <summary>
        /// Initializes the ATM with sample customers and their accounts for testing
        /// </summary>
        private void InitializeSampleCustomers()
        {
            // Customer 1: John Doe with Checking and Savings
            var customer1 = new Customer("1234567890", "1234", "John Doe");
            customer1.AddAccount(new Account("1234567890-CHK", "1234", "John Doe", AccountType.Checking, 1500.00m));
            customer1.AddAccount(new Account("1234567890-SAV", "1234", "John Doe", AccountType.Savings, 3200.00m));
            _customers[customer1.CustomerId] = customer1;

            // Customer 2: Jane Smith with all account types
            var customer2 = new Customer("0987654321", "5678", "Jane Smith");
            customer2.AddAccount(new Account("0987654321-CHK", "5678", "Jane Smith", AccountType.Checking, 2750.50m));
            customer2.AddAccount(new Account("0987654321-SAV", "5678", "Jane Smith", AccountType.Savings, 5500.00m));
            customer2.AddAccount(new Account("0987654321-EA", "5678", "Jane Smith", AccountType.EarlyAccess, 150.25m));
            _customers[customer2.CustomerId] = customer2;

            // Customer 3: Bob Johnson with Checking only
            var customer3 = new Customer("1111222233", "9999", "Bob Johnson");
            customer3.AddAccount(new Account("1111222233-CHK", "9999", "Bob Johnson", AccountType.Checking, 500.25m));
            _customers[customer3.CustomerId] = customer3;
        }

        /// <summary>
        /// Authenticates user with customer ID and PIN
        /// </summary>
        public bool Login(string customerId, string pin)
        {
            if (_loginAttempts >= MaxLoginAttempts)
            {
                return false;
            }

            if (_customers.ContainsKey(customerId) && _customers[customerId].VerifyPIN(pin))
            {
                _currentCustomer = _customers[customerId];
                _currentAccount = null; // Will be set when user selects an account
                _loginAttempts = 0;
                return true;
            }

            _loginAttempts++;
            return false;
        }

        /// <summary>
        /// Logs out the current user
        /// </summary>
        public void Logout()
        {
            _currentCustomer = null;
            _currentAccount = null;
            _loginAttempts = 0;
        }

        /// <summary>
        /// Selects an account for the current customer
        /// </summary>
        public bool SelectAccount(AccountType accountType)
        {
            if (_currentCustomer == null)
                return false;

            var account = _currentCustomer.GetAccount(accountType);
            if (account != null)
            {
                _currentAccount = account;
                return true;
            }
            return false;
        }

        /// <summary>
        /// Gets all accounts for the current customer
        /// </summary>
        public List<Account> GetCustomerAccounts()
        {
            return _currentCustomer?.GetAllAccounts() ?? new List<Account>();
        }

        /// <summary>
        /// Gets the current account balance
        /// </summary>
        public decimal GetBalance()
        {
            if (_currentAccount == null)
                throw new InvalidOperationException("No user logged in");

            var transaction = new Transaction(TransactionType.BalanceInquiry, 0, "Balance inquiry", DateTime.Now);
            _currentAccount.TransactionHistory.Add(transaction);
            
            return _currentAccount.Balance;
        }

        /// <summary>
        /// Deposits money into the current account
        /// </summary>
        public bool Deposit(decimal amount)
        {
            if (_currentAccount == null)
                return false;

            return _currentAccount.Deposit(amount);
        }

        /// <summary>
        /// Withdraws money from the current account
        /// </summary>
        public bool Withdraw(decimal amount)
        {
            if (_currentAccount == null)
                return false;

            return _currentAccount.Withdraw(amount);
        }

        /// <summary>
        /// Gets recent transaction history
        /// </summary>
        public List<Transaction> GetTransactionHistory()
        {
            if (_currentAccount == null)
                return new List<Transaction>();

            return _currentAccount.GetRecentTransactions();
        }

        /// <summary>
        /// Gets the current customer's name
        /// </summary>
        public string GetAccountHolderName()
        {
            return _currentCustomer?.Name ?? "Unknown";
        }

        /// <summary>
        /// Gets the current account type display name
        /// </summary>
        public string GetCurrentAccountType()
        {
            return _currentAccount?.GetAccountTypeDisplay() ?? "No Account Selected";
        }

        /// <summary>
        /// Gets remaining withdrawal limit for current account
        /// </summary>
        public decimal GetRemainingWithdrawalLimit()
        {
            return _currentAccount?.GetRemainingWithdrawalLimit() ?? 0;
        }

        /// <summary>
        /// Checks if user is currently logged in
        /// </summary>
        public bool IsLoggedIn()
        {
            return _currentCustomer != null;
        }

        /// <summary>
        /// Checks if an account is currently selected
        /// </summary>
        public bool HasAccountSelected()
        {
            return _currentAccount != null;
        }

        /// <summary>
        /// Gets remaining login attempts
        /// </summary>
        public int GetRemainingAttempts()
        {
            return Math.Max(0, MaxLoginAttempts - _loginAttempts);
        }

        /// <summary>
        /// Checks if account is locked due to too many failed attempts
        /// </summary>
        public bool IsAccountLocked()
        {
            return _loginAttempts >= MaxLoginAttempts;
        }
    }
}