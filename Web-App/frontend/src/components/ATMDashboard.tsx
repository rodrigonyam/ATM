import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useATM } from '../context/ATMContext';
import { atmAPI } from '../services/api';
import '../styles/senior-friendly.css';

interface Account {
  accountId: string;
  type: string;
  balance: number;
  withdrawalLimit: number;
  dailyWithdrawn: number;
}

interface Transaction {
  transactionId: string;
  type: string;
  amount: number;
  balance: number;
  description: string;
  timestamp: string;
}

const ATMDashboard: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [currentView, setCurrentView] = useState<'menu' | 'deposit' | 'withdraw' | 'balance' | 'history'>('menu');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { session, clearSession } = useATM();
  const navigate = useNavigate();
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!session.sessionId) {
      navigate('/login');
      return;
    }
    loadAccounts();
  }, [session.sessionId, navigate]);

  useEffect(() => {
    if (currentView === 'deposit' || currentView === 'withdraw') {
      amountRef.current?.focus();
    }
  }, [currentView]);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const response = await atmAPI.getAccounts(session.sessionId);
      if (response.success) {
        setAccounts(response.accounts);
        if (response.accounts.length === 1) {
          setSelectedAccount(response.accounts[0]);
        }
      }
    } catch (err: any) {
      setError('Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async () => {
    if (!selectedAccount || !amount) return;

    const depositAmount = parseFloat(amount);
    if (depositAmount <= 0) {
      setError('Please enter a valid amount greater than $0');
      amountRef.current?.focus();
      return;
    }

    if (depositAmount > 10000) {
      setError('Maximum deposit amount is $10,000');
      amountRef.current?.focus();
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await atmAPI.deposit(session.sessionId, selectedAccount.accountId, depositAmount);
      
      if (response.success) {
        setSuccess(`✅ Successfully deposited $${depositAmount.toFixed(2)}!`);
        setSelectedAccount({ ...selectedAccount, balance: response.newBalance });
        setAmount('');
        setCurrentView('menu');
        
        // Show success for a bit longer
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.message || 'Deposit failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!selectedAccount || !amount) return;

    const withdrawAmount = parseFloat(amount);
    if (withdrawAmount <= 0) {
      setError('Please enter a valid amount greater than $0');
      amountRef.current?.focus();
      return;
    }

    if (withdrawAmount > selectedAccount.balance) {
      setError(`Insufficient funds. Your balance is $${selectedAccount.balance.toFixed(2)}`);
      amountRef.current?.focus();
      return;
    }

    const remainingLimit = selectedAccount.withdrawalLimit - selectedAccount.dailyWithdrawn;
    if (withdrawAmount > remainingLimit) {
      setError(`Daily withdrawal limit exceeded. Remaining today: $${remainingLimit.toFixed(2)}`);
      amountRef.current?.focus();
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await atmAPI.withdraw(session.sessionId, selectedAccount.accountId, withdrawAmount);
      
      if (response.success) {
        setSuccess(`✅ Successfully withdrew $${withdrawAmount.toFixed(2)}!`);
        setSelectedAccount({ 
          ...selectedAccount, 
          balance: response.newBalance,
          dailyWithdrawn: selectedAccount.dailyWithdrawn + withdrawAmount
        });
        setAmount('');
        setCurrentView('menu');
        
        // Show success for a bit longer
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.message || 'Withdrawal failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Withdrawal failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBalanceInquiry = async () => {
    if (!selectedAccount) return;

    try {
      setLoading(true);
      setError('');
      const response = await atmAPI.getBalance(session.sessionId, selectedAccount.accountId);
      
      if (response.success) {
        setSelectedAccount({ ...selectedAccount, balance: response.balance });
        setSuccess(`💰 Current balance: $${response.balance.toFixed(2)}`);
        setCurrentView('balance');
      } else {
        setError(response.message || 'Failed to get balance');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to get balance');
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionHistory = async () => {
    if (!selectedAccount) return;

    try {
      setLoading(true);
      setError('');
      const response = await atmAPI.getTransactionHistory(session.sessionId, selectedAccount.accountId, 20);
      
      if (response.success) {
        setTransactions(response.transactions);
        setCurrentView('history');
      } else {
        setError(response.message || 'Failed to load transaction history');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load transaction history');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Quick amount buttons for common amounts
  const QuickAmountButtons: React.FC<{ onSelect: (amt: string) => void }> = ({ onSelect }) => (
    <div className="action-grid" style={{ marginTop: '20px', marginBottom: '20px' }}>
      <h4 style={{ gridColumn: '1 / -1', textAlign: 'center', margin: '0 0 15px 0' }}>💡 Quick Amounts:</h4>
      {['20', '40', '60', '80', '100', '200'].map(amt => (
        <button
          key={amt}
          type="button"
          className="btn btn-secondary"
          onClick={() => onSelect(amt)}
          style={{ padding: '12px', fontSize: '1.1em' }}
        >
          ${amt}
        </button>
      ))}
    </div>
  );

  if (loading && accounts.length === 0) {
    return (
      <div className="form-container">
        <div className="loading">
          <div className="spinner"></div>
          Loading your accounts...
        </div>
      </div>
    );
  }

  if (!selectedAccount && accounts.length > 1) {
    return (
      <div className="form-container">
        <h2 className="page-title">🏦 Select Account</h2>
        <div style={{ display: 'grid', gap: '15px' }}>
          {accounts.map(account => (
            <div 
              key={account.accountId}
              className="account-card"
              onClick={() => setSelectedAccount(account)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setSelectedAccount(account);
                }
              }}
            >
              <div className="account-type">{account.type} Account</div>
              <div className="account-balance">{formatCurrency(account.balance)}</div>
              <div className="account-details">
                Account: {account.accountId}<br/>
                Daily Limit: {formatCurrency(account.withdrawalLimit)}<br/>
                Used Today: {formatCurrency(account.dailyWithdrawn)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      {/* Header with account info */}
      <div style={{ background: '#f7fafc', padding: '20px', borderRadius: '15px', marginBottom: '30px', textAlign: 'center' }}>
        <h2 className="page-title" style={{ marginBottom: '15px' }}>
          👋 Welcome, {session.customerName}!
        </h2>
        {selectedAccount && (
          <div>
            <div style={{ fontSize: '1.3em', color: '#2b6cb0', fontWeight: 'bold' }}>
              {selectedAccount.type} Account
            </div>
            <div style={{ fontSize: '2em', color: '#38a169', fontWeight: 'bold', margin: '10px 0' }}>
              {formatCurrency(selectedAccount.balance)}
            </div>
            <div style={{ fontSize: '1.1em', color: '#4a5568' }}>
              Daily Withdrawal Limit: {formatCurrency(selectedAccount.withdrawalLimit - selectedAccount.dailyWithdrawn)} remaining
            </div>
          </div>
        )}
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="alert alert-success" role="alert" aria-live="polite">
          {success}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" aria-live="assertive">
          ❌ {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="alert alert-info" role="status" aria-live="polite">
          <div className="loading">
            <div className="spinner"></div>
            Processing...
          </div>
        </div>
      )}

      {/* Main Menu */}
      {currentView === 'menu' && (
        <div>
          <h3 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '1.8em', color: '#2d3748' }}>
            🏧 What would you like to do?
          </h3>
          <div className="action-grid">
            <button 
              className="btn btn-primary btn-large"
              onClick={() => setCurrentView('deposit')}
            >
              💰 DEPOSIT MONEY
            </button>
            
            <button 
              className="btn btn-primary btn-large"
              onClick={() => setCurrentView('withdraw')}
            >
              💸 WITHDRAW MONEY
            </button>
            
            <button 
              className="btn btn-secondary btn-large"
              onClick={handleBalanceInquiry}
            >
              📊 CHECK BALANCE
            </button>
            
            <button 
              className="btn btn-secondary btn-large"
              onClick={handleTransactionHistory}
            >
              📋 TRANSACTION HISTORY
            </button>

            {accounts.length > 1 && (
              <button 
                className="btn btn-secondary btn-large"
                onClick={() => setSelectedAccount(null)}
              >
                🔄 SWITCH ACCOUNT
              </button>
            )}
            
            <button 
              className="btn btn-danger btn-large"
              onClick={handleLogout}
            >
              🚪 LOGOUT
            </button>
          </div>
        </div>
      )}

      {/* Deposit Form */}
      {currentView === 'deposit' && (
        <div>
          <h3 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '1.8em', color: '#2d3748' }}>
            💰 Deposit Money
          </h3>
          
          <div className="form-group">
            <label htmlFor="deposit-amount" className="form-label">
              💵 Enter Amount to Deposit:
            </label>
            <input
              ref={amountRef}
              id="deposit-amount"
              type="number"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0.01"
              max="10000"
              step="0.01"
            />
          </div>

          <QuickAmountButtons onSelect={setAmount} />

          <div className="action-grid">
            <button 
              className="btn btn-secondary btn-large"
              onClick={handleDeposit}
              disabled={!amount || loading}
            >
              ✅ CONFIRM DEPOSIT
            </button>
            
            <button 
              className="btn btn-danger btn-large"
              onClick={() => {
                setCurrentView('menu');
                setAmount('');
                setError('');
              }}
            >
              ❌ CANCEL
            </button>
          </div>
        </div>
      )}

      {/* Withdraw Form */}
      {currentView === 'withdraw' && (
        <div>
          <h3 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '1.8em', color: '#2d3748' }}>
            💸 Withdraw Money
          </h3>
          
          <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
            ⚠️ Maximum withdrawal: {formatCurrency(Math.min(
              selectedAccount?.balance || 0,
              (selectedAccount?.withdrawalLimit || 0) - (selectedAccount?.dailyWithdrawn || 0)
            ))}
          </div>

          <div className="form-group">
            <label htmlFor="withdraw-amount" className="form-label">
              💵 Enter Amount to Withdraw:
            </label>
            <input
              ref={amountRef}
              id="withdraw-amount"
              type="number"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0.01"
              step="0.01"
            />
          </div>

          <QuickAmountButtons onSelect={setAmount} />

          <div className="action-grid">
            <button 
              className="btn btn-secondary btn-large"
              onClick={handleWithdraw}
              disabled={!amount || loading}
            >
              ✅ CONFIRM WITHDRAWAL
            </button>
            
            <button 
              className="btn btn-danger btn-large"
              onClick={() => {
                setCurrentView('menu');
                setAmount('');
                setError('');
              }}
            >
              ❌ CANCEL
            </button>
          </div>
        </div>
      )}

      {/* Balance Display */}
      {currentView === 'balance' && (
        <div>
          <h3 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '1.8em', color: '#2d3748' }}>
            📊 Account Balance
          </h3>
          
          <div className="transaction-result">
            <div style={{ fontSize: '1.4em', marginBottom: '15px' }}>
              {selectedAccount?.type} Account
            </div>
            <div className="transaction-amount positive">
              {selectedAccount ? formatCurrency(selectedAccount.balance) : '$0.00'}
            </div>
            <div style={{ fontSize: '1.2em', color: '#4a5568', marginTop: '15px' }}>
              Balance as of {new Date().toLocaleString()}
            </div>
          </div>

          <div className="action-grid">
            <button 
              className="btn btn-primary btn-large"
              onClick={() => setCurrentView('menu')}
            >
              ← BACK TO MENU
            </button>
          </div>
        </div>
      )}

      {/* Transaction History */}
      {currentView === 'history' && (
        <div>
          <h3 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '1.8em', color: '#2d3748' }}>
            📋 Recent Transactions
          </h3>
          
          <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
            {transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#4a5568' }}>
                No transactions found
              </div>
            ) : (
              transactions.map((transaction, index) => (
                <div 
                  key={transaction.transactionId || index}
                  style={{ 
                    background: '#f7fafc', 
                    border: '2px solid #cbd5e0', 
                    borderRadius: '10px', 
                    padding: '15px', 
                    marginBottom: '15px' 
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ fontSize: '1.2em', fontWeight: 'bold' }}>
                      {transaction.type === 'Deposit' ? '💰' : transaction.type === 'Withdrawal' ? '💸' : '📊'} {transaction.type}
                    </div>
                    <div style={{ fontSize: '1.3em', fontWeight: 'bold', color: transaction.type === 'Deposit' ? '#38a169' : '#e53e3e' }}>
                      {transaction.type === 'Deposit' ? '+' : transaction.type === 'Withdrawal' ? '-' : ''}{formatCurrency(transaction.amount)}
                    </div>
                  </div>
                  <div style={{ fontSize: '1em', color: '#4a5568' }}>
                    Balance: {formatCurrency(transaction.balance)}
                  </div>
                  <div style={{ fontSize: '0.9em', color: '#718096' }}>
                    {formatDate(transaction.timestamp)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="action-grid">
            <button 
              className="btn btn-primary btn-large"
              onClick={() => setCurrentView('menu')}
            >
              ← BACK TO MENU
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ATMDashboard;