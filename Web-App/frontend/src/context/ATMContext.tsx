import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ATMContextType {
  sessionId: string | null;
  customerName: string | null;
  selectedAccountType: string | null;
  isLoggedIn: boolean;
  setSession: (sessionId: string, customerName: string) => void;
  setAccount: (accountType: string) => void;
  logout: () => void;
}

const ATMContext = createContext<ATMContextType | undefined>(undefined);

export const useATM = () => {
  const context = useContext(ATMContext);
  if (context === undefined) {
    throw new Error('useATM must be used within an ATMProvider');
  }
  return context;
};

interface ATMProviderProps {
  children: ReactNode;
}

export const ATMProvider: React.FC<ATMProviderProps> = ({ children }) => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const [selectedAccountType, setSelectedAccountType] = useState<string | null>(null);

  const setSession = (newSessionId: string, newCustomerName: string) => {
    setSessionId(newSessionId);
    setCustomerName(newCustomerName);
  };

  const setAccount = (accountType: string) => {
    setSelectedAccountType(accountType);
  };

  const logout = () => {
    setSessionId(null);
    setCustomerName(null);
    setSelectedAccountType(null);
  };

  const value: ATMContextType = {
    sessionId,
    customerName,
    selectedAccountType,
    isLoggedIn: !!sessionId,
    setSession,
    setAccount,
    logout,
  };

  return <ATMContext.Provider value={value}>{children}</ATMContext.Provider>;
};