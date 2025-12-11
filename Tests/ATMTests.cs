using ATMSimulator.Models;
using ATMSimulator.Services;

namespace ATMSimulator.Tests
{
    /// <summary>
    /// Simple test class to verify ATM functionality
    /// </summary>
    public static class ATMTests
    {
        public static void RunTests()
        {
            Console.WriteLine("Running ATM System Tests...\n");
            
            var atmService = new ATMService();
            bool allTestsPassed = true;

            // Test 1: Valid Login and Account Selection
            Console.WriteLine("Test 1: Valid Login and Account Selection");
            bool loginResult = atmService.Login("1234567890", "1234");
            if (loginResult && atmService.IsLoggedIn())
            {
                // Select checking account
                bool accountSelected = atmService.SelectAccount(Models.AccountType.Checking);
                if (accountSelected && atmService.HasAccountSelected())
                {
                    Console.WriteLine("✓ PASSED: Valid login and account selection successful");
                }
                else
                {
                    Console.WriteLine("✗ FAILED: Account selection failed");
                    allTestsPassed = false;
                }
            }
            else
            {
                Console.WriteLine("✗ FAILED: Valid login failed");
                allTestsPassed = false;
            }

            // Test 2: Balance Inquiry (Checking Account)
            Console.WriteLine("\nTest 2: Balance Inquiry (Checking Account)");
            try
            {
                decimal balance = atmService.GetBalance();
                if (balance == 1500.00m)
                {
                    Console.WriteLine($"✓ PASSED: Checking account balance correct: ${balance:F2}");
                }
                else
                {
                    Console.WriteLine($"✗ FAILED: Expected $1500.00, got ${balance:F2}");
                    allTestsPassed = false;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"✗ FAILED: Balance inquiry threw exception: {ex.Message}");
                allTestsPassed = false;
            }

            // Test 3: Deposit to Checking Account
            Console.WriteLine("\nTest 3: Deposit to Checking Account");
            bool depositResult = atmService.Deposit(100.00m);
            if (depositResult)
            {
                decimal newBalance = atmService.GetBalance();
                if (newBalance == 1600.00m)
                {
                    Console.WriteLine($"✓ PASSED: Deposit successful. New balance: ${newBalance:F2}");
                }
                else
                {
                    Console.WriteLine($"✗ FAILED: Expected $1600.00 after deposit, got ${newBalance:F2}");
                    allTestsPassed = false;
                }
            }
            else
            {
                Console.WriteLine("✗ FAILED: Deposit operation failed");
                allTestsPassed = false;
            }

            // Test 4: Withdrawal
            Console.WriteLine("\nTest 4: Withdrawal");
            bool withdrawResult = atmService.Withdraw(50.00m);
            if (withdrawResult)
            {
                decimal newBalance = atmService.GetBalance();
                if (newBalance == 1550.00m)
                {
                    Console.WriteLine($"✓ PASSED: Withdrawal successful. New balance: ${newBalance:F2}");
                }
                else
                {
                    Console.WriteLine($"✗ FAILED: Expected $1550.00 after withdrawal, got ${newBalance:F2}");
                    allTestsPassed = false;
                }
            }
            else
            {
                Console.WriteLine("✗ FAILED: Withdrawal operation failed");
                allTestsPassed = false;
            }

            // Test 5: Invalid Withdrawal (Insufficient Funds)
            Console.WriteLine("\nTest 5: Invalid Withdrawal (Insufficient Funds)");
            bool invalidWithdrawResult = atmService.Withdraw(2000.00m);
            if (!invalidWithdrawResult)
            {
                Console.WriteLine("✓ PASSED: Insufficient funds withdrawal correctly rejected");
            }
            else
            {
                Console.WriteLine("✗ FAILED: Insufficient funds withdrawal was incorrectly allowed");
                allTestsPassed = false;
            }

            // Test 6: Transaction History
            Console.WriteLine("\nTest 6: Transaction History");
            var transactions = atmService.GetTransactionHistory();
            if (transactions.Count >= 4) // Balance inquiry, deposit, withdrawal, and the recent balance inquiry
            {
                Console.WriteLine($"✓ PASSED: Transaction history contains {transactions.Count} transactions");
                foreach (var transaction in transactions.Take(3))
                {
                    Console.WriteLine($"   - {transaction}");
                }
            }
            else
            {
                Console.WriteLine($"✗ FAILED: Expected at least 4 transactions, found {transactions.Count}");
                allTestsPassed = false;
            }

            // Test 7: Logout
            Console.WriteLine("\nTest 7: Logout");
            atmService.Logout();
            if (!atmService.IsLoggedIn())
            {
                Console.WriteLine("✓ PASSED: Logout successful");
            }
            else
            {
                Console.WriteLine("✗ FAILED: User still logged in after logout");
                allTestsPassed = false;
            }

            // Test 8: Multiple Account Types
            Console.WriteLine("\nTest 8: Multiple Account Types");
            atmService.Login("0987654321", "5678"); // Jane Smith has all account types
            var customerAccounts = atmService.GetCustomerAccounts();
            if (customerAccounts.Count == 3)
            {
                Console.WriteLine($"✓ PASSED: Customer has {customerAccounts.Count} accounts (Checking, Savings, Early Access)");
                foreach (var acc in customerAccounts)
                {
                    Console.WriteLine($"   - {acc.GetAccountTypeDisplay()}: ${acc.Balance:F2}");
                }
            }
            else
            {
                Console.WriteLine($"✗ FAILED: Expected 3 accounts, found {customerAccounts.Count}");
                allTestsPassed = false;
            }
            atmService.Logout();

            // Test 9: Invalid Login
            Console.WriteLine("\nTest 9: Invalid Login");
            bool invalidLoginResult = atmService.Login("1234567890", "0000");
            if (!invalidLoginResult && !atmService.IsLoggedIn())
            {
                Console.WriteLine("✓ PASSED: Invalid login correctly rejected");
            }
            else
            {
                Console.WriteLine("✗ FAILED: Invalid login was incorrectly accepted");
                allTestsPassed = false;
            }

            // Summary
            Console.WriteLine("\n" + new string('=', 50));
            if (allTestsPassed)
            {
                Console.WriteLine("🎉 ALL TESTS PASSED! The ATM system is working correctly.");
            }
            else
            {
                Console.WriteLine("❌ SOME TESTS FAILED! Please check the implementation.");
            }
            Console.WriteLine(new string('=', 50));
        }
    }
}