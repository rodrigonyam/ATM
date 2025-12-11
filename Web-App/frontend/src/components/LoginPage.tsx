import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useATM } from '../context/ATMContext';
import { atmAPI } from '../services/api';

interface SampleCustomer {
  customerId: string;
  name: string;
  accounts: Array<{ type: string; balance: number }>;
}

const LoginPage: React.FC = () => {
  const [customerId, setCustomerId] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sampleCustomers, setSampleCustomers] = useState<SampleCustomer[]>([]);
  const { setSession } = useATM();
  const navigate = useNavigate();

  useEffect(() => {
    // Load sample customers info
    atmAPI.getSampleCustomers()
      .then(data => setSampleCustomers(data))
      .catch(err => console.error('Failed to load sample customers:', err));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await atmAPI.login(customerId, pin);
      
      if (response.success) {
        setSession(response.sessionId, response.customerName);
        navigate('/accounts');
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Customer Login</h2>
      
      {/* Sample Customers Info */}
      <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h4>Sample Customer Accounts:</h4>
        {sampleCustomers.map(customer => (
          <div key={customer.customerId} style={{ marginBottom: '10px' }}>
            <strong>Customer: {customer.customerId}, PIN: **** ({customer.name})</strong>
            <div style={{ marginLeft: '20px', fontSize: '14px', color: '#666' }}>
              {customer.accounts.map(account => (
                <div key={account.type}>
                  - {account.type}: ${account.balance.toFixed(2)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="customerId">Customer ID:</label>
          <input
            id="customerId"
            type="text"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            placeholder="Enter your customer ID"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="pin">PIN:</label>
          <input
            id="pin"
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter your PIN"
            required
          />
        </div>

        <button 
          type="submit" 
          className="btn" 
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Logging in...' : 'LOGIN'}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;