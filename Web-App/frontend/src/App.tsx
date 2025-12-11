import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import AccountSelection from './components/AccountSelection';
import ATMDashboard from './components/ATMDashboard';
import { ATMProvider } from './context/ATMContext';

function App() {
  return (
    <ATMProvider>
      <Router>
        <div className="atm-container">
          <div className="atm-screen">
            <div className="atm-header">
              <h1>🏦 ATM SIMULATOR</h1>
              <p>Secure Banking System</p>
            </div>
            <div className="atm-content">
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/accounts" element={<AccountSelection />} />
                <Route path="/dashboard" element={<ATMDashboard />} />
              </Routes>
            </div>
          </div>
        </div>
      </Router>
    </ATMProvider>
  );
}

export default App;