import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API response interfaces
interface LoginResponse {
  success: boolean;
  sessionId: string;
  customerName: string;
  message: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}

interface Account {
  type: string;
  balance: number;
  withdrawalLimit: number;
  displayName: string;
}

interface Transaction {
  type: string;
  amount: number;
  description: string;
  timestamp: string;
}

export const atmAPI = {
  // Authentication
  async login(customerId: string, pin: string): Promise<LoginResponse> {
    const response = await api.post('/auth/login', { customerId, pin });
    return response.data;
  },

  async logout(sessionId: string): Promise<ApiResponse> {
    const response = await api.post(`/auth/logout/${sessionId}`);
    return response.data;
  },

  // Sample data
  async getSampleCustomers(): Promise<any[]> {
    const response = await api.get('/customers/samples');
    return response.data;
  },

  // Account operations
  async getAccounts(sessionId: string): Promise<Account[]> {
    const response = await api.get(`/accounts/${sessionId}`);
    return response.data.accounts;
  },

  async selectAccount(sessionId: string, accountType: string): Promise<ApiResponse> {
    const response = await api.post(`/accounts/${sessionId}/select`, { accountType });
    return response.data;
  },

  async getBalance(sessionId: string): Promise<any> {
    const response = await api.get(`/balance/${sessionId}`);
    return response.data;
  },

  // Transactions
  async deposit(sessionId: string, amount: number): Promise<ApiResponse> {
    const response = await api.post(`/deposit/${sessionId}`, { amount });
    return response.data;
  },

  async withdraw(sessionId: string, amount: number): Promise<ApiResponse> {
    const response = await api.post(`/withdraw/${sessionId}`, { amount });
    return response.data;
  },

  async getTransactionHistory(sessionId: string): Promise<Transaction[]> {
    const response = await api.get(`/transactions/${sessionId}`);
    return response.data.transactions;
  },

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    const response = await api.get('/health');
    return response.data;
  }
};

// Add request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.error('Unauthorized access - redirecting to login');
    }
    return Promise.reject(error);
  }
);

export default atmAPI;