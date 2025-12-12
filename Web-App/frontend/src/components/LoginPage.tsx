import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useATM } from '../context/ATMContext';
import { atmAPI } from '../services/api';
import '../styles/senior-friendly.css';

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
  const [success, setSuccess] = useState('');
  const [sampleCustomers, setSampleCustomers] = useState<SampleCustomer[]>([]);
  const [showSampleData, setShowSampleData] = useState(true);
  const { setSession } = useATM();
  const navigate = useNavigate();
  const customerIdRef = useRef<HTMLInputElement>(null);
  const pinRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load sample customers info
    atmAPI.getSampleCustomers()
      .then(data => setSampleCustomers(data))
      .catch(err => console.error('Failed to load sample customers:', err));
    
    // Focus on customer ID input for better accessibility
    customerIdRef.current?.focus();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous messages
    setError('');
    setSuccess('');
    
    // Validate inputs
    if (!customerId.trim()) {
      setError('Please enter your Customer ID');
      customerIdRef.current?.focus();
      return;
    }
    
    if (!pin.trim()) {
      setError('Please enter your PIN');
      pinRef.current?.focus();
      return;
    }
    
    if (pin.length !== 4) {
      setError('PIN must be exactly 4 digits');
      pinRef.current?.focus();
      return;
    }

    setLoading(true);

    try {
      const response = await atmAPI.login(customerId.trim(), pin);
      
      if (response.success) {
        setSuccess(`Welcome ${response.customerName}! Redirecting to your accounts...`);
        setSession(response.sessionId, response.customerName);
        
        // Small delay for user to see success message
        setTimeout(() => {
          navigate('/accounts');
        }, 1500);
      } else {
        setError(response.message || 'Invalid customer ID or PIN. Please try again.');
        pinRef.current?.focus();
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Login failed. Please check your internet connection and try again.';
      setError(errorMsg);
      pinRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  // Helper function to fill in sample customer data
  const fillSampleData = (customer: SampleCustomer) => {
    setCustomerId(customer.customerId);
    setPin('1234'); // All sample customers use 1234 as PIN
    customerIdRef.current?.focus();
  };

  return (
    <div className="form-container">
      <h2 className="page-title">🔐 Customer Login</h2>
      
      {/* Sample Customers Info */}
      {showSampleData && sampleCustomers.length > 0 && (
        <div className="sample-info">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h4>💡 Demo Accounts (Click to Use):</h4>
            <button
              type="button"
              onClick={() => setShowSampleData(false)}
              className="btn btn-secondary"
              style={{ padding: '5px 10px', fontSize: '0.9em', minWidth: 'auto' }}
              aria-label="Hide demo accounts"
            >
              Hide ✕
            </button>
          </div>
          {sampleCustomers.map((customer: SampleCustomer) => (
            <div key={customer.customerId} className="sample-customer">
              <div 
                className="sample-customer-name"
                style={{ cursor: 'pointer' }}
                onClick={() => fillSampleData(customer)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    fillSampleData(customer);
                  }
                }}
                aria-label={`Use demo account for ${customer.name}`}
              >
                👤 Customer: <strong>{customer.customerId}</strong> | PIN: <strong>1234</strong> | Name: <strong>{customer.name}</strong>
              </div>
              <div className="sample-accounts">
                {customer.accounts.map((account: any) => (
                  <div key={account.type} className="sample-account">
                    💳 {account.type}: <strong>${account.balance.toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div style={{ fontSize: '0.9em', color: '#666', fontStyle: 'italic', marginTop: '10px' }}>
            Click on any customer above to auto-fill the login form
          </div>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="alert alert-success" role="alert" aria-live="polite">
          ✅ {success}
        </div>
      )}

      {/* Error Message */}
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
            Logging you in...
          </div>
        </div>
      )}

      <form onSubmit={handleLogin} noValidate>
        <div className="form-group">
          <label htmlFor="customerId" className="form-label">
            👤 Customer ID:
            <span className="sr-only">Enter your unique customer identification</span>
          </label>
          <input
            ref={customerIdRef}
            id="customerId"
            name="customerId"
            type="text"
            className="form-input"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value.toUpperCase())}
            placeholder="Enter your Customer ID (e.g., CUST001)"
            required
            autoComplete="username"
            aria-describedby="customerId-help"
            maxLength={10}
          />
          <div id="customerId-help" className="sr-only">
            Your customer ID was provided when you opened your account
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="pin" className="form-label">
            🔒 4-Digit PIN:
            <span className="sr-only">Enter your personal identification number</span>
          </label>
          <input
            ref={pinRef}
            id="pin"
            name="pin"
            type="password"
            className="form-input pin-input"
            value={pin}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, ''); // Only digits
              if (value.length <= 4) {
                setPin(value);
              }
            }}
            placeholder="••••"
            required
            autoComplete="current-password"
            aria-describedby="pin-help"
            maxLength={4}
            pattern="[0-9]{4}"
          />
          <div id="pin-help" className="sr-only">
            Enter your 4-digit personal identification number
          </div>
        </div>

        <div className="action-grid">
          <button 
            type="submit" 
            className="btn btn-primary btn-large" 
            disabled={loading || !customerId.trim() || pin.length !== 4}
            aria-describedby="login-button-help"
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '20px', height: '20px', marginRight: '10px', display: 'inline-block' }}></div>
                Logging In...
              </>
            ) : (
              <>🔓 LOGIN TO ATM</>
            )}
          </button>
          <div id="login-button-help" className="sr-only">
            Click to log into your ATM account with the provided credentials
          </div>
        </div>

        {/* Accessibility and Help Information */}
        <div className="alert alert-info" style={{ marginTop: '30px', fontSize: '1.1em' }}>
          <h4 style={{ marginBottom: '10px' }}>🛡️ Security Tips:</h4>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            <li>Never share your PIN with anyone</li>
            <li>Always log out when finished</li>
            <li>Contact your bank if you suspect unauthorized access</li>
          </ul>
        </div>
      </form>
    </div>
  );
};

export default LoginPage;