using ATMSimulator.Services;
using ATMSimulator.Models;

namespace ATMSimulator.UI
{
    /// <summary>
    /// Console-based user interface for the ATM system
    /// </summary>
    public class ConsoleUI
    {
        private readonly ATMService _atmService;

        public ConsoleUI()
        {
            _atmService = new ATMService();
        }

        /// <summary>
        /// Starts the ATM application
        /// </summary>
        public void Start()
        {
            DisplayWelcomeMessage();
            
            while (true)
            {
                if (!_atmService.IsLoggedIn())
                {
                    if (_atmService.IsAccountLocked())
                    {
                        DisplayAccountLockedMessage();
                        break;
                    }

                    if (!HandleLogin())
                    {
                        continue;
                    }
                }

                if (!_atmService.HasAccountSelected())
                {
                    if (!HandleAccountSelection())
                    {
                        continue;
                    }
                }

                DisplayMainMenu();
                var choice = GetUserChoice();

                if (!ProcessMenuChoice(choice))
                {
                    break;
                }
            }

            DisplayGoodbyeMessage();
        }

        /// <summary>
        /// Displays welcome message and sample account information
        /// </summary>
        private void DisplayWelcomeMessage()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("    WELCOME TO SIMPLE ATM SIMULATOR    ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();
            Console.WriteLine("Sample Customer Accounts for Testing:");
            Console.WriteLine("Customer: 1234567890, PIN: 1234 (John Doe)");
            Console.WriteLine("  - Checking: $1,500.00  - Savings: $3,200.00");
            Console.WriteLine("Customer: 0987654321, PIN: 5678 (Jane Smith)");
            Console.WriteLine("  - Checking: $2,750.50  - Savings: $5,500.00  - Early Access: $150.25");
            Console.WriteLine("Customer: 1111222233, PIN: 9999 (Bob Johnson)");
            Console.WriteLine("  - Checking: $500.25");
            Console.WriteLine();
        }

        /// <summary>
        /// Handles user login process
        /// </summary>
        private bool HandleLogin()
        {
            Console.WriteLine("Please enter your credentials:");
            Console.Write("Customer ID: ");
            var accountNumber = Console.ReadLine() ?? "";

            Console.Write("PIN: ");
            var pin = ReadPasswordFromConsole();

            if (_atmService.Login(accountNumber, pin))
            {
                Console.WriteLine($"\nWelcome, {_atmService.GetAccountHolderName()}!");
                return HandleAccountSelection();
            }
            else
            {
                var remainingAttempts = _atmService.GetRemainingAttempts();
                if (remainingAttempts > 0)
                {
                    Console.WriteLine($"\nInvalid credentials! {remainingAttempts} attempt(s) remaining.");
                }
                else
                {
                    Console.WriteLine("\nAccount locked due to too many failed attempts.");
                }
                Console.WriteLine("Press any key to continue...");
                Console.ReadKey();
                return false;
            }
        }

        /// <summary>
        /// Handles account selection for customers with multiple accounts
        /// </summary>
        private bool HandleAccountSelection()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("         SELECT ACCOUNT TYPE           ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();

            var accounts = _atmService.GetCustomerAccounts();
            
            if (accounts.Count == 0)
            {
                Console.WriteLine("No accounts found for this customer.");
                Console.WriteLine("Press any key to logout...");
                Console.ReadKey();
                _atmService.Logout();
                return false;
            }

            Console.WriteLine("Available Accounts:");
            for (int i = 0; i < accounts.Count; i++)
            {
                var account = accounts[i];
                Console.WriteLine($"{i + 1}. {account.GetAccountTypeDisplay()} - Balance: ${account.Balance:F2}");
                
                // Show account-specific information
                switch (account.Type)
                {
                    case Models.AccountType.Checking:
                        Console.WriteLine($"   Daily Withdrawal Limit: ${account.WithdrawalLimit:F2}");
                        break;
                    case Models.AccountType.Savings:
                        Console.WriteLine($"   Daily Withdrawal Limit: ${account.WithdrawalLimit:F2} (Max $300 per transaction)");
                        break;
                    case Models.AccountType.EarlyAccess:
                        Console.WriteLine($"   Daily Withdrawal Limit: ${account.WithdrawalLimit:F2} (Max $100 per transaction, $50 minimum balance)");
                        break;
                }
                Console.WriteLine();
            }

            Console.WriteLine($"{accounts.Count + 1}. Back to Login");
            Console.WriteLine();
            Console.Write($"Select account (1-{accounts.Count + 1}): ");

            if (int.TryParse(Console.ReadLine(), out int choice))
            {
                if (choice >= 1 && choice <= accounts.Count)
                {
                    var selectedAccount = accounts[choice - 1];
                    if (_atmService.SelectAccount(selectedAccount.Type))
                    {
                        Console.WriteLine($"\nSelected: {selectedAccount.GetAccountTypeDisplay()}");
                        Console.WriteLine("Press any key to continue...");
                        Console.ReadKey();
                        return true;
                    }
                }
                else if (choice == accounts.Count + 1)
                {
                    _atmService.Logout();
                    return false;
                }
            }

            Console.WriteLine("\nInvalid selection! Please try again.");
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
            return false;
        }

        /// <summary>
        /// Reads password input with masked characters
        /// </summary>
        private string ReadPasswordFromConsole()
        {
            var password = "";
            ConsoleKeyInfo keyInfo;

            do
            {
                keyInfo = Console.ReadKey(true);
                
                if (keyInfo.Key == ConsoleKey.Backspace && password.Length > 0)
                {
                    password = password[..^1];
                    Console.Write("\b \b");
                }
                else if (keyInfo.Key != ConsoleKey.Enter && keyInfo.Key != ConsoleKey.Backspace)
                {
                    password += keyInfo.KeyChar;
                    Console.Write("*");
                }
            }
            while (keyInfo.Key != ConsoleKey.Enter);

            Console.WriteLine();
            return password;
        }

        /// <summary>
        /// Displays the main menu options
        /// </summary>
        private void DisplayMainMenu()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine($"    ATM - {_atmService.GetAccountHolderName()}    ");
            Console.WriteLine($"    Current: {_atmService.GetCurrentAccountType()}    ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();
            Console.WriteLine("Please select an option:");
            Console.WriteLine("1. Check Balance");
            Console.WriteLine("2. Deposit Money");
            Console.WriteLine("3. Withdraw Money");
            Console.WriteLine("4. Transaction History");
            Console.WriteLine("5. Switch Account");
            Console.WriteLine("6. Logout");
            Console.WriteLine("7. Exit");
            Console.WriteLine();
            Console.Write("Enter your choice (1-7): ");
        }

        /// <summary>
        /// Gets and validates user menu choice
        /// </summary>
        private int GetUserChoice()
        {
            if (int.TryParse(Console.ReadLine(), out int choice) && choice >= 1 && choice <= 7)
            {
                return choice;
            }
            return 0; // Invalid choice
        }

        /// <summary>
        /// Processes the user's menu choice
        /// </summary>
        private bool ProcessMenuChoice(int choice)
        {
            switch (choice)
            {
                case 1:
                    HandleBalanceInquiry();
                    break;
                case 2:
                    HandleDeposit();
                    break;
                case 3:
                    HandleWithdrawal();
                    break;
                case 4:
                    HandleTransactionHistory();
                    break;
                case 5:
                    HandleAccountSelection();
                    break;
                case 6:
                    HandleLogout();
                    break;
                case 7:
                    return false; // Exit application
                default:
                    Console.WriteLine("Invalid choice! Please select a valid option.");
                    Console.WriteLine("Press any key to continue...");
                    Console.ReadKey();
                    break;
            }
            return true;
        }

        /// <summary>
        /// Handles balance inquiry
        /// </summary>
        private void HandleBalanceInquiry()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("           BALANCE INQUIRY             ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();

            var balance = _atmService.GetBalance();
            Console.WriteLine($"Your current balance is: ${balance:F2}");
            Console.WriteLine();
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Handles money deposit
        /// </summary>
        private void HandleDeposit()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("             DEPOSIT MONEY             ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();

            Console.Write("Enter deposit amount: $");
            if (decimal.TryParse(Console.ReadLine(), out decimal amount) && amount > 0)
            {
                if (_atmService.Deposit(amount))
                {
                    Console.WriteLine($"\nDeposit successful!");
                    Console.WriteLine($"Amount deposited: ${amount:F2}");
                    Console.WriteLine($"New balance: ${_atmService.GetBalance():F2}");
                }
                else
                {
                    Console.WriteLine("\nDeposit failed! Please try again.");
                }
            }
            else
            {
                Console.WriteLine("\nInvalid amount! Please enter a positive number.");
            }

            Console.WriteLine("\nPress any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Handles money withdrawal
        /// </summary>
        private void HandleWithdrawal()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("            WITHDRAW MONEY             ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();

            var currentBalance = _atmService.GetBalance();
            var remainingLimit = _atmService.GetRemainingWithdrawalLimit();
            Console.WriteLine($"Account: {_atmService.GetCurrentAccountType()}");
            Console.WriteLine($"Current Balance: ${currentBalance:F2}");
            Console.WriteLine($"Remaining Daily Limit: ${remainingLimit:F2}");
            Console.WriteLine();

            // Display quick withdrawal options
            Console.WriteLine("Quick Withdrawal Options:");
            Console.WriteLine("1. $20    2. $50    3. $100   4. $200");
            Console.WriteLine("5. Other Amount");
            Console.WriteLine();
            Console.Write("Select option (1-5): ");

            var choice = Console.ReadLine();
            decimal amount = 0;

            switch (choice)
            {
                case "1":
                    amount = 20;
                    break;
                case "2":
                    amount = 50;
                    break;
                case "3":
                    amount = 100;
                    break;
                case "4":
                    amount = 200;
                    break;
                case "5":
                    Console.Write("Enter withdrawal amount: $");
                    decimal.TryParse(Console.ReadLine(), out amount);
                    break;
                default:
                    Console.WriteLine("Invalid selection!");
                    Console.WriteLine("Press any key to continue...");
                    Console.ReadKey();
                    return;
            }

            if (amount > 0)
            {
                if (_atmService.Withdraw(amount))
                {
                    Console.WriteLine($"\nWithdrawal successful!");
                    Console.WriteLine($"Amount withdrawn: ${amount:F2}");
                    Console.WriteLine($"New balance: ${_atmService.GetBalance():F2}");
                }
                else
                {
                    Console.WriteLine($"\nWithdrawal failed!");
                    if (amount > currentBalance)
                    {
                        Console.WriteLine("Insufficient funds!");
                    }
                    else
                    {
                        Console.WriteLine("Invalid amount!");
                    }
                }
            }

            Console.WriteLine("\nPress any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Handles transaction history display
        /// </summary>
        private void HandleTransactionHistory()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("          TRANSACTION HISTORY          ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();

            var transactions = _atmService.GetTransactionHistory();
            
            if (transactions.Count == 0)
            {
                Console.WriteLine("No transactions found.");
            }
            else
            {
                Console.WriteLine("Recent Transactions (Most Recent First):");
                Console.WriteLine("─────────────────────────────────────────────────────────────────");
                
                foreach (var transaction in transactions)
                {
                    Console.WriteLine(transaction.ToString());
                }
            }

            Console.WriteLine();
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Handles user logout
        /// </summary>
        private void HandleLogout()
        {
            _atmService.Logout();
            Console.WriteLine("\nYou have been logged out successfully.");
            Console.WriteLine("Press any key to continue...");
            Console.ReadKey();
        }

        /// <summary>
        /// Displays account locked message
        /// </summary>
        private void DisplayAccountLockedMessage()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("           ACCOUNT LOCKED              ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();
            Console.WriteLine("Your account has been locked due to");
            Console.WriteLine("too many failed login attempts.");
            Console.WriteLine();
            Console.WriteLine("Please contact customer service.");
            Console.WriteLine();
        }

        /// <summary>
        /// Displays goodbye message
        /// </summary>
        private void DisplayGoodbyeMessage()
        {
            Console.Clear();
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine("    THANK YOU FOR USING OUR ATM       ");
            Console.WriteLine("═══════════════════════════════════════");
            Console.WriteLine();
            Console.WriteLine("Have a great day!");
            Console.WriteLine();
        }
    }
}