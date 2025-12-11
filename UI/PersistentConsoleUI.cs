using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using ATMSimulator.Models;
using ATMSimulator.Services;

namespace ATMSimulator.UI
{
    /// <summary>
    /// Enhanced Console UI with data management capabilities
    /// </summary>
    public class PersistentConsoleUI
    {
        private readonly PersistentATMService _atmService;
        private string _currentSessionId = string.Empty;
        private Customer _currentCustomer = null;

        public PersistentConsoleUI(PersistentATMService atmService)
        {
            _atmService = atmService;
        }

        /// <summary>
        /// Start the ATM console application
        /// </summary>
        public async Task RunAsync()
        {
            await _atmService.InitializeAsync();
            
            Console.WriteLine("╔══════════════════════════════════════════╗");
            Console.WriteLine("║        Welcome to ATM Simulator          ║");
            Console.WriteLine("║        (with Persistent Storage)         ║");
            Console.WriteLine("╚══════════════════════════════════════════╝");
            
            while (true)
            {
                try
                {
                    if (string.IsNullOrEmpty(_currentSessionId))
                    {
                        await ShowMainMenuAsync();
                    }
                    else
                    {
                        await ShowATMMenuAsync();
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"An error occurred: {ex.Message}");
                    Console.WriteLine("Press any key to continue...");
                    Console.ReadKey();
                }
            }
        }

        /// <summary>
        /// Show main menu (login or admin functions)
        /// </summary>
        private async Task ShowMainMenuAsync()
        {
            Console.WriteLine("\n" + new string('=', 50));
            Console.WriteLine("ATM SIMULATOR - MAIN MENU");
            Console.WriteLine(new string('=', 50));
            Console.WriteLine("1. Customer Login");
            Console.WriteLine("2. Admin Functions");
            Console.WriteLine("3. Exit");
            Console.Write("\nSelect an option: ");

            var choice = Console.ReadLine();
            switch (choice)
            {
                case "1":
                    await LoginAsync();
                    break;
                case "2":
                    await ShowAdminMenuAsync();
                    break;
                case "3":
                    Console.WriteLine("Thank you for using ATM Simulator!");
                    Environment.Exit(0);
                    break;
                default:
                    Console.WriteLine("Invalid option. Please try again.");
                    break;
            }
        }

        /// <summary>
        /// Handle customer login
        /// </summary>
        private async Task LoginAsync()
        {
            Console.WriteLine("\n" + new string('-', 30));
            Console.WriteLine("CUSTOMER LOGIN");
            Console.WriteLine(new string('-', 30));
            
            Console.Write("Enter Customer ID: ");
            var customerId = Console.ReadLine();
            
            if (string.IsNullOrWhiteSpace(customerId))
            {
                Console.WriteLine("Customer ID cannot be empty.");
                return;
            }

            Console.Write("Enter PIN: ");
            var pin = ReadPassword();

            var (success, sessionId, customer) = await _atmService.LoginAsync(customerId, pin);
            
            if (success)
            {
                _currentSessionId = sessionId;
                _currentCustomer = customer;
                Console.WriteLine($"\nWelcome, {customer.Name}!");
                await ShowAccountSummaryAsync();
            }
            else
            {
                Console.WriteLine("\nInvalid credentials. Please try again.");
            }
        }

        /// <summary>
        /// Show ATM menu for logged-in customers
        /// </summary>
        private async Task ShowATMMenuAsync()
        {
            Console.WriteLine("\n" + new string('=', 50));
            Console.WriteLine($"ATM MENU - Welcome {_currentCustomer.Name}");
            Console.WriteLine(new string('=', 50));
            Console.WriteLine("1. Check Balance");
            Console.WriteLine("2. Deposit Money");
            Console.WriteLine("3. Withdraw Money");
            Console.WriteLine("4. Transaction History");
            Console.WriteLine("5. Account Summary");
            Console.WriteLine("6. Logout");
            Console.Write("\nSelect an option: ");

            var choice = Console.ReadLine();
            switch (choice)
            {
                case "1":
                    await CheckBalanceAsync();
                    break;
                case "2":
                    await DepositAsync();
                    break;
                case "3":
                    await WithdrawAsync();
                    break;
                case "4":
                    await ShowTransactionHistoryAsync();
                    break;
                case "5":
                    await ShowAccountSummaryAsync();
                    break;
                case "6":
                    LogoutCustomer();
                    break;
                default:
                    Console.WriteLine("Invalid option. Please try again.");
                    break;
            }
        }

        /// <summary>
        /// Show admin functions menu
        /// </summary>
        private async Task ShowAdminMenuAsync()
        {
            Console.WriteLine("\n" + new string('=', 50));
            Console.WriteLine("ADMIN FUNCTIONS");
            Console.WriteLine(new string('=', 50));
            Console.WriteLine("1. Create New Customer");
            Console.WriteLine("2. Create New Account");
            Console.WriteLine("3. View Customer Accounts");
            Console.WriteLine("4. Delete Account");
            Console.WriteLine("5. Delete Customer");
            Console.WriteLine("6. Back to Main Menu");
            Console.Write("\nSelect an option: ");

            var choice = Console.ReadLine();
            switch (choice)
            {
                case "1":
                    await CreateCustomerAsync();
                    break;
                case "2":
                    await CreateAccountAsync();
                    break;
                case "3":
                    await ViewCustomerAccountsAsync();
                    break;
                case "4":
                    await DeleteAccountAsync();
                    break;
                case "5":
                    await DeleteCustomerAsync();
                    break;
                case "6":
                    // Return to main menu
                    break;
                default:
                    Console.WriteLine("Invalid option. Please try again.");
                    break;
            }
        }

        /// <summary>
        /// Show account summary for current customer
        /// </summary>
        private async Task ShowAccountSummaryAsync()
        {
            var accounts = await _atmService.GetCustomerAccountsAsync(_currentCustomer.CustomerId);
            
            Console.WriteLine("\n" + new string('-', 60));
            Console.WriteLine("ACCOUNT SUMMARY");
            Console.WriteLine(new string('-', 60));
            
            if (accounts.Count == 0)
            {
                Console.WriteLine("No accounts found for this customer.");
                return;
            }

            decimal totalBalance = 0;
            foreach (var account in accounts)
            {
                var remainingLimit = await _atmService.GetRemainingWithdrawalLimitAsync(account.AccountId);
                Console.WriteLine($"Account: {account.AccountId}");
                Console.WriteLine($"  Type: {account.Type}");
                Console.WriteLine($"  Balance: ${account.Balance:F2}");
                Console.WriteLine($"  Daily Withdrawal Limit: ${account.WithdrawalLimit:F2}");
                Console.WriteLine($"  Remaining Today: ${remainingLimit:F2}");
                Console.WriteLine();
                totalBalance += account.Balance;
            }
            
            Console.WriteLine($"Total Balance Across All Accounts: ${totalBalance:F2}");
        }

        /// <summary>
        /// Check balance for a specific account
        /// </summary>
        private async Task CheckBalanceAsync()
        {
            var accountId = await SelectAccountAsync();
            if (string.IsNullOrEmpty(accountId)) return;

            var (success, balance, message) = await _atmService.GetBalanceAsync(accountId);
            
            if (success)
            {
                Console.WriteLine($"\nCurrent Balance: ${balance:F2}");
            }
            else
            {
                Console.WriteLine($"\nError: {message}");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Deposit money to an account
        /// </summary>
        private async Task DepositAsync()
        {
            var accountId = await SelectAccountAsync();
            if (string.IsNullOrEmpty(accountId)) return;

            Console.Write("\nEnter deposit amount: $");
            if (decimal.TryParse(Console.ReadLine(), out decimal amount))
            {
                var (success, newBalance, message) = await _atmService.DepositAsync(accountId, amount);
                
                Console.WriteLine($"\n{message}");
                if (success)
                {
                    Console.WriteLine($"New Balance: ${newBalance:F2}");
                }
            }
            else
            {
                Console.WriteLine("Invalid amount entered.");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Withdraw money from an account
        /// </summary>
        private async Task WithdrawAsync()
        {
            var accountId = await SelectAccountAsync();
            if (string.IsNullOrEmpty(accountId)) return;

            var remainingLimit = await _atmService.GetRemainingWithdrawalLimitAsync(accountId);
            Console.WriteLine($"\nRemaining daily withdrawal limit: ${remainingLimit:F2}");
            
            Console.Write("Enter withdrawal amount: $");
            if (decimal.TryParse(Console.ReadLine(), out decimal amount))
            {
                var (success, newBalance, message) = await _atmService.WithdrawAsync(accountId, amount);
                
                Console.WriteLine($"\n{message}");
                if (success)
                {
                    Console.WriteLine($"New Balance: ${newBalance:F2}");
                }
            }
            else
            {
                Console.WriteLine("Invalid amount entered.");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Show transaction history for an account
        /// </summary>
        private async Task ShowTransactionHistoryAsync()
        {
            var accountId = await SelectAccountAsync();
            if (string.IsNullOrEmpty(accountId)) return;

            var transactions = await _atmService.GetTransactionHistoryAsync(accountId, 20);
            
            Console.WriteLine("\n" + new string('-', 80));
            Console.WriteLine("TRANSACTION HISTORY");
            Console.WriteLine(new string('-', 80));
            Console.WriteLine($"{"Date",-20} {"Type",-15} {"Amount",-12} {"Balance",-12} {"Description",-19}");
            Console.WriteLine(new string('-', 80));
            
            if (transactions.Count == 0)
            {
                Console.WriteLine("No transactions found.");
            }
            else
            {
                foreach (var transaction in transactions)
                {
                    Console.WriteLine($"{transaction.Timestamp:yyyy-MM-dd HH:mm:ss,-20} " +
                                    $"{transaction.Type,-15} " +
                                    $"${transaction.Amount,-11:F2} " +
                                    $"${transaction.Balance,-11:F2} " +
                                    $"{transaction.Description,-19}");
                }
            }
            
            Console.WriteLine("\nPress any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Select an account from the customer's accounts
        /// </summary>
        private async Task<string> SelectAccountAsync()
        {
            var accounts = await _atmService.GetCustomerAccountsAsync(_currentCustomer.CustomerId);
            
            if (accounts.Count == 0)
            {
                Console.WriteLine("No accounts found for this customer.");
                return string.Empty;
            }
            
            if (accounts.Count == 1)
            {
                return accounts[0].AccountId;
            }
            
            Console.WriteLine("\nSelect an account:");
            for (int i = 0; i < accounts.Count; i++)
            {
                Console.WriteLine($"{i + 1}. {accounts[i].AccountId} ({accounts[i].Type}) - ${accounts[i].Balance:F2}");
            }
            
            Console.Write("Enter account number: ");
            if (int.TryParse(Console.ReadLine(), out int choice) && 
                choice >= 1 && choice <= accounts.Count)
            {
                return accounts[choice - 1].AccountId;
            }
            
            Console.WriteLine("Invalid selection.");
            return string.Empty;
        }

        /// <summary>
        /// Create a new customer
        /// </summary>
        private async Task CreateCustomerAsync()
        {
            Console.WriteLine("\n" + new string('-', 30));
            Console.WriteLine("CREATE NEW CUSTOMER");
            Console.WriteLine(new string('-', 30));
            
            Console.Write("Enter Customer ID: ");
            var customerId = Console.ReadLine();
            
            Console.Write("Enter Customer Name: ");
            var name = Console.ReadLine();
            
            Console.Write("Enter PIN (4 digits): ");
            var pin = ReadPassword();
            
            if (string.IsNullOrWhiteSpace(customerId) || string.IsNullOrWhiteSpace(name) || 
                string.IsNullOrWhiteSpace(pin) || pin.Length != 4)
            {
                Console.WriteLine("Invalid input. Please ensure all fields are filled and PIN is 4 digits.");
                return;
            }
            
            var success = await _atmService.CreateCustomerAsync(customerId, pin, name);
            
            if (success)
            {
                Console.WriteLine($"Customer {name} created successfully!");
            }
            else
            {
                Console.WriteLine("Failed to create customer. Customer ID may already exist.");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Create a new account for a customer
        /// </summary>
        private async Task CreateAccountAsync()
        {
            Console.WriteLine("\n" + new string('-', 30));
            Console.WriteLine("CREATE NEW ACCOUNT");
            Console.WriteLine(new string('-', 30));
            
            Console.Write("Enter Customer ID: ");
            var customerId = Console.ReadLine();
            
            Console.Write("Enter Account ID: ");
            var accountId = Console.ReadLine();
            
            Console.WriteLine("\nSelect Account Type:");
            Console.WriteLine("1. Checking");
            Console.WriteLine("2. Savings");
            Console.WriteLine("3. Early Access");
            Console.Write("Enter choice: ");
            
            AccountType accountType = AccountType.Checking;
            var typeChoice = Console.ReadLine();
            switch (typeChoice)
            {
                case "1": accountType = AccountType.Checking; break;
                case "2": accountType = AccountType.Savings; break;
                case "3": accountType = AccountType.EarlyAccess; break;
                default:
                    Console.WriteLine("Invalid choice, defaulting to Checking.");
                    break;
            }
            
            Console.Write("Enter initial balance (optional, default 0): $");
            decimal initialBalance = 0;
            var balanceInput = Console.ReadLine();
            if (!string.IsNullOrWhiteSpace(balanceInput))
            {
                decimal.TryParse(balanceInput, out initialBalance);
            }
            
            if (string.IsNullOrWhiteSpace(customerId) || string.IsNullOrWhiteSpace(accountId))
            {
                Console.WriteLine("Customer ID and Account ID are required.");
                return;
            }
            
            var success = await _atmService.CreateAccountAsync(customerId, accountId, accountType, initialBalance);
            
            if (success)
            {
                Console.WriteLine($"Account {accountId} created successfully!");
            }
            else
            {
                Console.WriteLine("Failed to create account. Customer may not exist or Account ID may already be taken.");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// View accounts for a specific customer
        /// </summary>
        private async Task ViewCustomerAccountsAsync()
        {
            Console.WriteLine("\n" + new string('-', 30));
            Console.WriteLine("VIEW CUSTOMER ACCOUNTS");
            Console.WriteLine(new string('-', 30));
            
            Console.Write("Enter Customer ID: ");
            var customerId = Console.ReadLine();
            
            if (string.IsNullOrWhiteSpace(customerId))
            {
                Console.WriteLine("Customer ID is required.");
                return;
            }
            
            var accounts = await _atmService.GetCustomerAccountsAsync(customerId);
            
            if (accounts.Count == 0)
            {
                Console.WriteLine("No accounts found for this customer.");
            }
            else
            {
                Console.WriteLine($"\nAccounts for Customer {customerId}:");
                Console.WriteLine(new string('-', 60));
                
                foreach (var account in accounts)
                {
                    Console.WriteLine($"Account ID: {account.AccountId}");
                    Console.WriteLine($"  Type: {account.Type}");
                    Console.WriteLine($"  Balance: ${account.Balance:F2}");
                    // Creation date not tracked
                    Console.WriteLine();
                }
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Delete an account
        /// </summary>
        private async Task DeleteAccountAsync()
        {
            Console.WriteLine("\n" + new string('-', 30));
            Console.WriteLine("DELETE ACCOUNT");
            Console.WriteLine(new string('-', 30));
            Console.WriteLine("WARNING: This will permanently delete the account and all its transactions!");
            
            Console.Write("Enter Account ID to delete: ");
            var accountId = Console.ReadLine();
            
            if (string.IsNullOrWhiteSpace(accountId))
            {
                Console.WriteLine("Account ID is required.");
                return;
            }
            
            Console.Write("Are you sure? Type 'DELETE' to confirm: ");
            var confirmation = Console.ReadLine();
            
            if (confirmation == "DELETE")
            {
                var success = await _atmService.DeleteAccountAsync(accountId);
                
                if (success)
                {
                    Console.WriteLine("Account deleted successfully!");
                }
                else
                {
                    Console.WriteLine("Failed to delete account. Account may not exist.");
                }
            }
            else
            {
                Console.WriteLine("Operation cancelled.");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Delete a customer
        /// </summary>
        private async Task DeleteCustomerAsync()
        {
            Console.WriteLine("\n" + new string('-', 30));
            Console.WriteLine("DELETE CUSTOMER");
            Console.WriteLine(new string('-', 30));
            Console.WriteLine("WARNING: This will permanently delete the customer and ALL their accounts and transactions!");
            
            Console.Write("Enter Customer ID to delete: ");
            var customerId = Console.ReadLine();
            
            if (string.IsNullOrWhiteSpace(customerId))
            {
                Console.WriteLine("Customer ID is required.");
                return;
            }
            
            Console.Write("Are you sure? Type 'DELETE' to confirm: ");
            var confirmation = Console.ReadLine();
            
            if (confirmation == "DELETE")
            {
                var success = await _atmService.DeleteCustomerAsync(customerId);
                
                if (success)
                {
                    Console.WriteLine("Customer and all associated data deleted successfully!");
                }
                else
                {
                    Console.WriteLine("Failed to delete customer. Customer may not exist.");
                }
            }
            else
            {
                Console.WriteLine("Operation cancelled.");
            }
            
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Logout current customer
        /// </summary>
        private void LogoutCustomer()
        {
            if (!string.IsNullOrEmpty(_currentSessionId))
            {
                _atmService.Logout(_currentSessionId);
                _currentSessionId = string.Empty;
                _currentCustomer = null!;
                Console.WriteLine("Logged out successfully.");
            }
        }

        /// <summary>
        /// Read password input (hidden from console)
        /// </summary>
        private string ReadPassword()
        {
            var password = "";
            ConsoleKeyInfo key;
            
            do
            {
                key = Console.ReadKey(true);
                
                if (key.Key != ConsoleKey.Backspace && key.Key != ConsoleKey.Enter)
                {
                    password += key.KeyChar;
                    Console.Write("*");
                }
                else if (key.Key == ConsoleKey.Backspace && password.Length > 0)
                {
                    password = password[0..^1];
                    Console.Write("\b \b");
                }
            } while (key.Key != ConsoleKey.Enter);
            
            Console.WriteLine();
            return password;
        }
    }
}