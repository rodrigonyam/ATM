using ATMSimulator.UI;
using ATMSimulator.Tests;

namespace ATMSimulator
{
    /// <summary>
    /// Enhanced program entry point with testing capabilities
    /// </summary>
    internal class Program
    {
        /// <summary>
        /// Application entry point
        /// </summary>
        /// <param name="args">Command line arguments</param>
        static void Main(string[] args)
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

                // Show startup options
                ShowStartupMenu();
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
        private static void ShowStartupMenu()
        {
            while (true)
            {
                Console.Clear();
                Console.WriteLine("═══════════════════════════════════════");
                Console.WriteLine("    ATM SIMULATOR - STARTUP MENU       ");
                Console.WriteLine("═══════════════════════════════════════");
                Console.WriteLine();
                Console.WriteLine("Please select an option:");
                Console.WriteLine("1. Start ATM Application");
                Console.WriteLine("2. Run System Tests");
                Console.WriteLine("3. Exit");
                Console.WriteLine();
                Console.Write("Enter your choice (1-3): ");

                var choice = Console.ReadLine();

                switch (choice)
                {
                    case "1":
                        StartATMApplication();
                        return;
                    case "2":
                        RunSystemTests();
                        break;
                    case "3":
                        return;
                    default:
                        Console.WriteLine("Invalid choice! Please select 1, 2, or 3.");
                        Console.WriteLine("Press any key to continue...");
                        Console.ReadKey();
                        break;
                }
            }
        }

        /// <summary>
        /// Starts the main ATM application
        /// </summary>
        private static void StartATMApplication()
        {
            var atmUI = new ConsoleUI();
            atmUI.Start();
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