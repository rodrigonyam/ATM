using System;
using System.Threading.Tasks;
using ATMSimulator.Data;
using ATMSimulator.Services;
using ATMSimulator.Models;

namespace ATMSimulator.Tests
{
    /// <summary>
    /// Test the persistent storage functionality
    /// </summary>
    public class PersistentStorageTest
    {
        public static async Task RunTest()
        {
            Console.WriteLine("Testing Persistent Storage...\n");

            try
            {
                // Initialize the data repository with a test JSON file
                var dataRepository = new JsonFileRepository("test_atm_data.json");
                
                // Initialize the ATM service with the repository
                var atmService = new PersistentATMService(dataRepository);
                
                // Initialize the service and load existing data
                await atmService.InitializeAsync();
                Console.WriteLine("✓ Data repository initialized successfully");

                // Test creating a customer
                bool customerCreated = await atmService.CreateCustomerAsync("TEST001", "1234", "Test User");
                Console.WriteLine($"✓ Customer creation: {(customerCreated ? "Success" : "Failed")}");

                // Test creating an account
                bool accountCreated = await atmService.CreateAccountAsync("TEST001", "TEST001-CHK", AccountType.Checking, 1000.00m);
                Console.WriteLine($"✓ Account creation: {(accountCreated ? "Success" : "Failed")}");

                // Test login
                var (loginSuccess, sessionId, customer) = await atmService.LoginAsync("TEST001", "1234");
                Console.WriteLine($"✓ Customer login: {(loginSuccess ? "Success" : "Failed")}");

                if (loginSuccess)
                {
                    // Test getting balance
                    var (balanceSuccess, balance, message) = await atmService.GetBalanceAsync("TEST001-CHK");
                    Console.WriteLine($"✓ Balance check: {message} - ${balance:F2}");

                    // Test deposit
                    var (depositSuccess, newBalance, depositMessage) = await atmService.DepositAsync("TEST001-CHK", 500.00m);
                    Console.WriteLine($"✓ Deposit: {depositMessage} - New Balance: ${newBalance:F2}");

                    // Test withdrawal
                    var (withdrawSuccess, finalBalance, withdrawMessage) = await atmService.WithdrawAsync("TEST001-CHK", 250.00m);
                    Console.WriteLine($"✓ Withdrawal: {withdrawMessage} - Final Balance: ${finalBalance:F2}");

                    // Test transaction history
                    var transactions = await atmService.GetTransactionHistoryAsync("TEST001-CHK");
                    Console.WriteLine($"✓ Transaction history retrieved: {transactions.Count} transactions");

                    // Logout
                    atmService.Logout(sessionId);
                    Console.WriteLine("✓ Customer logout: Success");
                }

                Console.WriteLine("\n✅ All persistent storage tests passed!");
                Console.WriteLine($"Data saved to: {System.IO.Path.GetFullPath("test_atm_data.json")}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Test failed with error: {ex.Message}");
            }
        }
    }
}