using System;
using System.Threading.Tasks;
using ATMSimulator.UI;
using ATMSimulator.Tests;
using ATMSimulator.Data;
using ATMSimulator.Services;

namespace ATMSimulator
{
    /// <summary>
    /// Enhanced program entry point with testing capabilities and persistent storage
    /// </summary>
    internal class Program
    {
        /// <summary>
        /// Application entry point with async support for file operations
        /// </summary>
        /// <param name="args">Command line arguments</param>
        static async Task Main(string[] args)
        {
            try
            {
                // Check for test mode
                if (args.Length > 0 && args[0].ToLower() == "--test")
                {
                    ATMTests.RunTests();
                    Console.WriteLine("\nPress any key to exit...");
                    Console.ReadKey();
                    return;
                }

                // Check for persistent storage mode
                if (args.Length > 0 && args[0].ToLower() == "--persistent")
                {
                    await RunPersistentModeAsync();
                    return;
                }

                // Show startup options
                await ShowStartupMenuAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"An error occurred: {ex.Message}");
                Console.WriteLine("Press any key to exit...");
                Console.ReadKey();
            }
        }

        /// <summary>
        /// Displays startup menu with options
        /// </summary>
        private static async Task ShowStartupMenuAsync()
        {
            while (true)
            {
                Console.Clear();
                Console.WriteLine("═══════════════════════════════════════");
                Console.WriteLine("    ATM SIMULATOR - STARTUP MENU       ");
                Console.WriteLine("═══════════════════════════════════════");
                Console.WriteLine();
                Console.WriteLine("Please select an option:");
                Console.WriteLine("1. Start ATM Application (In-Memory)");
                Console.WriteLine("2. Start ATM Application (Persistent Storage)");
                Console.WriteLine("3. Run System Tests");
                Console.WriteLine("4. Test Persistent Storage");
                Console.WriteLine("5. Exit");
                Console.WriteLine();
                Console.Write("Enter your choice (1-5): ");

                var choice = Console.ReadLine();

                switch (choice)
                {
                    case "1":
                        StartATMApplication();
                        return;
                    case "2":
                        await RunPersistentModeAsync();
                        return;
                    case "3":
                        RunSystemTests();
                        break;
                    case "4":
                        await PersistentStorageTest.RunTest();
                        Console.WriteLine("\nPress any key to continue...");
                        Console.ReadKey();
                        break;
                    case "5":
                        return;
                    default:
                        Console.WriteLine("Invalid choice! Please select 1, 2, 3, 4, or 5.");
                        Console.WriteLine("Press any key to continue...");
                        Console.ReadKey();
                        break;
                }
            }
        }

        /// <summary>
        /// Starts the main ATM application with in-memory storage
        /// </summary>
        private static void StartATMApplication()
        {
            var atmUI = new ConsoleUI();
            atmUI.Start();
        }

        /// <summary>
        /// Starts the ATM application with persistent file storage
        /// </summary>
        private static async Task RunPersistentModeAsync()
        {
            try
            {
                Console.WriteLine("Initializing ATM Simulator with persistent storage...");
                
                // Initialize the data repository with JSON file storage
                var dataRepository = new JsonFileRepository("atm_data.json");
                
                // Initialize the ATM service with the repository
                var atmService = new PersistentATMService(dataRepository);
                
                // Initialize the console UI
                var consoleUI = new PersistentConsoleUI(atmService);
                
                Console.WriteLine($"Data will be stored in: {System.IO.Path.GetFullPath("atm_data.json")}");
                
                // Start the application
                await consoleUI.RunAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error starting persistent mode: {ex.Message}");
                Console.WriteLine("Press any key to return to menu...");
                Console.ReadKey();
            }
        }

        /// <summary>
        /// Runs the system tests
        /// </summary>
        private static void RunSystemTests()
        {
            Console.Clear();
            ATMTests.RunTests();
            Console.WriteLine("\nPress any key to return to main menu...");
            Console.ReadKey();
        }
    }
}