namespace ATMSimulator.Models
{
    /// <summary>
    /// Represents different types of bank accounts
    /// </summary>
    public enum AccountType
    {
        Checking,
        Savings,
        EarlyAccess
    }

    /// <summary>
    /// Represents a bank account with basic banking operations
    /// </summary>
    public class Account
    {
        public string AccountId { get; set; }  // Changed from AccountNumber for consistency
        public string PIN { get; set; }
        public string AccountHolder { get; set; }
        public string CustomerId { get; set; }  // Added for data repository
        public AccountType Type { get; set; }
        public decimal Balance { get; set; }  // Made public setter for JSON serialization
        public List<Transaction> TransactionHistory { get; set; } = new List<Transaction>();
        public decimal WithdrawalLimit { get; set; }
        public decimal DailyWithdrawn { get; set; }  // Made public setter for JSON serialization
        public DateTime LastWithdrawalDate { get; set; }  // Made public setter for JSON serialization

        // Parameterless constructor for JSON serialization
        public Account()
        {
            AccountId = string.Empty;
            PIN = string.Empty;
            AccountHolder = string.Empty;
            CustomerId = string.Empty;
            Type = AccountType.Checking;
            Balance = 0;
            WithdrawalLimit = 0;
            DailyWithdrawn = 0;
            LastWithdrawalDate = DateTime.MinValue;
        }

        public Account(string accountId, string pin, string accountHolder, AccountType type, decimal initialBalance = 0)
        {
            AccountId = accountId;
            PIN = pin;
            AccountHolder = accountHolder;
            CustomerId = string.Empty; // Will be set by repository
            Type = type;
            Balance = initialBalance;
            WithdrawalLimit = GetWithdrawalLimit(type);
            DailyWithdrawn = 0;
            LastWithdrawalDate = DateTime.MinValue;
        }

        /// <summary>
        /// Gets the withdrawal limit based on account type
        /// </summary>
        private static decimal GetWithdrawalLimit(AccountType type)
        {
            return type switch
            {
                AccountType.Checking => 1000m,
                AccountType.Savings => 500m,
                AccountType.EarlyAccess => 200m,
                _ => 300m
            };
        }

        /// <summary>
        /// Verifies if the provided PIN matches the account PIN
        /// </summary>
        public bool VerifyPIN(string pin)
        {
            return PIN == pin;
        }

        /// <summary>
        /// Deposits money into the account
        /// </summary>
        public bool Deposit(decimal amount)
        {
            if (amount <= 0)
                return false;

            Balance += amount;
            AddTransaction(TransactionType.Deposit, amount, $"Deposit of ${amount:F2} to {Type} account");
            return true;
        }

        /// <summary>
        /// Withdraws money from the account if sufficient balance exists and within limits
        /// </summary>
        public bool Withdraw(decimal amount)
        {
            if (amount <= 0 || amount > Balance)
                return false;

            // Reset daily withdrawn amount if it's a new day
            if (LastWithdrawalDate < DateTime.Today)
            {
                DailyWithdrawn = 0;
                LastWithdrawalDate = DateTime.Today;
            }

            // Check daily withdrawal limit
            if (DailyWithdrawn + amount > WithdrawalLimit)
                return false;

            // Apply account type restrictions
            if (!CanWithdraw(amount))
                return false;

            Balance -= amount;
            DailyWithdrawn += amount;
            AddTransaction(TransactionType.Withdrawal, amount, $"Withdrawal of ${amount:F2} from {Type} account");
            return true;
        }

        /// <summary>
        /// Checks if withdrawal is allowed based on account type
        /// </summary>
        private bool CanWithdraw(decimal amount)
        {
            return Type switch
            {
                AccountType.Checking => true, // No additional restrictions
                AccountType.Savings => amount <= 300m, // Max $300 per transaction
                AccountType.EarlyAccess => amount <= 100m && Balance >= 50m, // Max $100, must keep $50 minimum
                _ => true
            };
        }

        /// <summary>
        /// Adds a transaction to the history
        /// </summary>
        private void AddTransaction(TransactionType type, decimal amount, string description)
        {
            var transaction = new Transaction(type, amount, description, DateTime.Now);
            TransactionHistory.Add(transaction);
        }

        /// <summary>
        /// Gets the last few transactions
        /// </summary>
        public List<Transaction> GetRecentTransactions(int count = 10)
        {
            return TransactionHistory
                .OrderByDescending(t => t.Timestamp)
                .Take(count)
                .ToList();
        }

        /// <summary>
        /// Gets remaining daily withdrawal limit
        /// </summary>
        public decimal GetRemainingWithdrawalLimit()
        {
            // Reset if it's a new day
            if (LastWithdrawalDate < DateTime.Today)
            {
                return WithdrawalLimit;
            }
            return WithdrawalLimit - DailyWithdrawn;
        }

        /// <summary>
        /// Gets account type display name
        /// </summary>
        public string GetAccountTypeDisplay()
        {
            return Type switch
            {
                AccountType.Checking => "Checking Account",
                AccountType.Savings => "Savings Account", 
                AccountType.EarlyAccess => "Early Access Account",
                _ => "Unknown Account"
            };
        }
    }
}