using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulator.Models
{
    /// <summary>
    /// Interface for data repository operations
    /// </summary>
    public interface IDataRepository
    {
        // Customer operations
        Task<Customer> GetCustomerAsync(string customerId);
        Task<List<Customer>> GetAllCustomersAsync();
        Task SaveCustomerAsync(Customer customer);
        Task DeleteCustomerAsync(string customerId);
        Task<bool> CustomerExistsAsync(string customerId);

        // Account operations
        Task<Account> GetAccountAsync(string accountId);
        Task<List<Account>> GetCustomerAccountsAsync(string customerId);
        Task<List<Account>> GetAllAccountsAsync();
        Task SaveAccountAsync(Account account);
        Task DeleteAccountAsync(string accountId);
        Task<bool> AccountExistsAsync(string accountId);

        // Transaction operations
        Task<Transaction> GetTransactionAsync(string transactionId);
        Task<List<Transaction>> GetAccountTransactionsAsync(string accountId, int limit = 10);
        Task<List<Transaction>> GetAllTransactionsAsync();
        Task SaveTransactionAsync(Transaction transaction);

        // Data management
        Task LoadDataAsync();
        Task SaveDataAsync();
        Task<bool> DataFileExistsAsync();
        Task InitializeDataAsync();
    }
}