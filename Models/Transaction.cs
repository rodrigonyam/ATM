namespace ATMSimulator.Models
{
    /// <summary>
    /// Represents different types of transactions
    /// </summary>
    public enum TransactionType
    {
        Deposit,
        Withdrawal,
        BalanceInquiry
    }

    /// <summary>
    /// Represents a banking transaction
    /// </summary>
    public class Transaction
    {
        public string TransactionId { get; set; } = string.Empty;
        public string AccountId { get; set; } = string.Empty;
        public TransactionType Type { get; set; }
        public decimal Amount { get; set; }
        public decimal Balance { get; set; } // Account balance after transaction
        public string Description { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }

        // Parameterless constructor for JSON serialization
        public Transaction()
        {
            TransactionId = Guid.NewGuid().ToString();
            Timestamp = DateTime.Now;
        }

        public Transaction(string transactionId, string accountId, TransactionType type, decimal amount, decimal balance, string description)
        {
            TransactionId = transactionId;
            AccountId = accountId;
            Type = type;
            Amount = amount;
            Balance = balance;
            Description = description;
            Timestamp = DateTime.Now;
        }

        // String-based constructor for repository
        public Transaction(string transactionId, string accountId, string type, decimal amount, decimal balance, string description)
        {
            TransactionId = transactionId;
            AccountId = accountId;
            Type = Enum.Parse<TransactionType>(type, true);
            Amount = amount;
            Balance = balance;
            Description = description;
            Timestamp = DateTime.Now;
        }

        // Overload for backward compatibility
        public Transaction(TransactionType type, decimal amount, string description, DateTime timestamp)
        {
            TransactionId = Guid.NewGuid().ToString();
            AccountId = string.Empty;
            Type = type;
            Amount = amount;
            Balance = 0; // Will need to be set separately
            Description = description;
            Timestamp = timestamp;
        }

        public override string ToString()
        {
            return $"{Timestamp:yyyy-MM-dd HH:mm:ss} - {Type}: {Description}";
        }
    }
}