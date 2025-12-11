namespace ATMSimulator.Models
{
    /// <summary>
    /// Represents a bank customer who can have multiple accounts
    /// </summary>
    public class Customer
    {
        public string CustomerId { get; set; } = string.Empty;
        public string PIN { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public List<Account> Accounts { get; set; } = new List<Account>();

        // Parameterless constructor for JSON serialization
        public Customer()
        {
        }

        public Customer(string customerId, string pin, string name)
        {
            CustomerId = customerId;
            PIN = pin;
            Name = name;
            Accounts = new List<Account>();
        }

        /// <summary>
        /// Verifies if the provided PIN matches the customer PIN
        /// </summary>
        public bool VerifyPIN(string pin)
        {
            return PIN == pin;
        }

        /// <summary>
        /// Adds an account to the customer
        /// </summary>
        public void AddAccount(Account account)
        {
            Accounts.Add(account);
        }

        /// <summary>
        /// Gets an account by type
        /// </summary>
        public Account? GetAccount(AccountType type)
        {
            return Accounts.FirstOrDefault(a => a.Type == type);
        }

        /// <summary>
        /// Gets all accounts for display
        /// </summary>
        public List<Account> GetAllAccounts()
        {
            return Accounts.OrderBy(a => a.Type).ToList();
        }

        /// <summary>
        /// Gets total balance across all accounts
        /// </summary>
        public decimal GetTotalBalance()
        {
            return Accounts.Sum(a => a.Balance);
        }
    }
}