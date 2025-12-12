import React, { useState, useEffect } from 'react';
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

const AccountSelection: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { session, clearSession } = useATM();
  const navigate = useNavigate();

  useEffect(() => {
    if (!session.sessionId) {
      navigate('/login');
      return;
    }
    loadAccounts();
  }, [session.sessionId, navigate]);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const response = await atmAPI.getAccounts(session.sessionId);
      
      if (response.success) {
        setAccounts(response.accounts);
        
        // If only one account, skip selection and go directly to dashboard
        if (response.accounts.length === 1) {
          navigate('/dashboard');
        }
      } else {
        setError('Failed to load your accounts');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  const selectAccount = (account: Account) => {
    // Store selected account in session context if needed
    navigate('/dashboard');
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

  const getAccountIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'checking': return '💳';
      case 'savings': return '🏦';
      case 'earlyaccess': return '⚡';
      default: return '💰';
    }
  };

  if (loading) {
    return (
      <div className="form-container">
        <div className="loading">
          <div className="spinner"></div>
          Loading your accounts...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="form-container">
        <h2 className="page-title">❌ Error</h2>
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <div className="action-grid">
          <button 
            className="btn btn-primary btn-large"
            onClick={loadAccounts}
          >
            🔄 TRY AGAIN
          </button>
          <button 
            className="btn btn-danger btn-large"
            onClick={handleLogout}
          >
            🚪 LOGOUT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <h2 className="page-title">
        👋 Welcome, {session.customerName}!
      </h2>
      
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h3 style={{ fontSize: '1.6em', color: '#2d3748', marginBottom: '15px' }}>
          🏦 Please select an account to access:
        </h3>
        <p style={{ fontSize: '1.2em', color: '#4a5568' }}>
          Choose the account you'd like to use for transactions
        </p>
      </div>

      {accounts.length === 0 ? (
        <div className="alert alert-warning">
          <h4>No accounts found</h4>
          <p>Please contact your bank to set up an account.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px', marginBottom: '30px' }}>
          {accounts.map((account) => {
            const remainingLimit = account.withdrawalLimit - account.dailyWithdrawn;
            
            return (
              <div 
                key={account.accountId}
                className="account-card"
                onClick={() => selectAccount(account)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    selectAccount(account);
                  }
                }}
                aria-label={`Select ${account.type} account with balance ${formatCurrency(account.balance)}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <div>
                    <div className="account-type">
                      {getAccountIcon(account.type)} {account.type} Account
                    </div>
                    <div style={{ fontSize: '1.1em', color: '#4a5568', marginTop: '5px' }}>
                      Account: {account.accountId}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="account-balance">
                      {formatCurrency(account.balance)}
                    </div>
                  </div>
                </div>
                
                <div className="account-details">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '1em' }}>
                    <div>
                      <strong>Daily Limit:</strong><br/>
                      {formatCurrency(account.withdrawalLimit)}
                    </div>
                    <div>
                      <strong>Available Today:</strong><br/>
                      <span style={{ color: remainingLimit > 0 ? '#38a169' : '#e53e3e' }}>
                        {formatCurrency(remainingLimit)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Visual indicator for account status */}
                <div style={{ 
                  marginTop: '15px', 
                  padding: '8px 12px', 
                  borderRadius: '20px', 
                  textAlign: 'center',
                  backgroundColor: account.balance > 0 ? '#f0fff4' : '#fed7d7',
                  color: account.balance > 0 ? '#22543d' : '#742a2a',
                  fontWeight: 'bold',
                  fontSize: '0.9em'
                }}>
                  {account.balance > 0 ? '✅ Account Active' : '⚠️ Low Balance'}
                </div>

                {/* Hover hint */}
                <div style={{ 
                  marginTop: '10px', 
                  textAlign: 'center', 
                  fontSize: '0.9em', 
                  color: '#718096',
                  fontStyle: 'italic'
                }}>
                  Click to access this account →
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-grid">
        <button 
          className="btn btn-secondary btn-large"
          onClick={loadAccounts}
          disabled={loading}
        >
          🔄 REFRESH ACCOUNTS
        </button>
        
        <button 
          className="btn btn-danger btn-large"
          onClick={handleLogout}
        >
          🚪 LOGOUT
        </button>
      </div>

      {/* Help Information */}
      <div className="alert alert-info" style={{ marginTop: '30px' }}>
        <h4 style={{ marginBottom: '10px' }}>💡 Account Types:</h4>
        <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
          <li><strong>💳 Checking:</strong> For daily transactions and bill payments</li>
          <li><strong>🏦 Savings:</strong> For long-term savings with higher interest</li>
          <li><strong>⚡ Early Access:</strong> For quick access to funds with higher limits</li>
        </ul>
      </div>
    </div>
  );
};

export default AccountSelection;