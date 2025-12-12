import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import AccountSelection from './components/AccountSelection';
import ATMDashboard from './components/ATMDashboard';
import { ATMProvider } from './context/ATMContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { HelpSystem } from './components/HelpSystem';
import { EmergencyContacts } from './components/EmergencyContacts';
import { VoiceInterface } from './components/VoiceInterface';
import './styles/senior-friendly.css';

function App() {
  return (
    <AccessibilityProvider>
      <ATMProvider>
        <Router>
          <div className="atm-container">
            <div className="atm-screen">
              <div className="atm-header">
                <h1>🏦 ATM SIMULATOR</h1>
                <p>Advanced Accessibility Banking System</p>
              </div>
              <div className="atm-content">
                <Routes>
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/accounts" element={<AccountSelection />} />
                  <Route path="/dashboard/:accountId" element={<ATMDashboard />} />
                </Routes>
              </div>
              
              {/* Phase 4 Accessibility Components - Always Available */}
              <HelpSystem />
              <EmergencyContacts />
              <VoiceInterface />
            </div>
          </div>
        </Router>
      </ATMProvider>
    </AccessibilityProvider>
  );
}

export default App;