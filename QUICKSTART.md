# Quick Start Guide - ATM Simulator

## How to Run the Application

### Option 1: Interactive Startup Menu
```bash
cd "c:\Users\rodog\WORKPLACE\ATM"
dotnet run
```

This will show you a startup menu with options to:
1. Start the ATM Application
2. Run System Tests  
3. Exit

### Option 2: Direct ATM Mode
```bash
cd "c:\Users\rodog\WORKPLACE\ATM"
dotnet run -- 1
```

### Option 3: Test Mode
```bash
cd "c:\Users\rodog\WORKPLACE\ATM"
dotnet run -- --test
```

## Sample User Accounts

| Account Number | PIN  | Name        | Balance   |
|----------------|------|-------------|-----------|
| 1234567890     | 1234 | John Doe    | $1,500.00 |
| 0987654321     | 5678 | Jane Smith  | $2,750.50 |
| 1111222233     | 9999 | Bob Johnson | $500.25   |

## Features Available

✅ **Login Authentication** - Secure PIN-based login  
✅ **Balance Inquiry** - Check current account balance  
✅ **Deposit Money** - Add funds to your account  
✅ **Withdraw Money** - Remove funds (with balance validation)  
✅ **Transaction History** - View recent transactions  
✅ **Quick Withdrawal** - Fast access to common amounts ($20, $50, $100, $200)  
✅ **Security Features** - Account lockout after 3 failed attempts  
✅ **Session Management** - Secure logout functionality  

## Example Usage Flow

1. **Start Application**: Run `dotnet run`
2. **Choose Option 1**: Start ATM Application
3. **Login**: Use account `1234567890` with PIN `1234`
4. **Check Balance**: Select option 1 to see current balance
5. **Make Deposit**: Select option 2 to add money
6. **Withdraw Cash**: Select option 3 for quick withdrawal
7. **View History**: Select option 4 to see transactions
8. **Logout**: Select option 5 to securely end session

## Testing the System

The application includes comprehensive tests that verify:
- User authentication (valid/invalid logins)
- Balance inquiries and updates
- Deposit and withdrawal operations
- Transaction history tracking
- Security measures (failed login attempts)
- Session management (login/logout)

Run tests with: `dotnet run -- --test`

## Security Features

- **PIN Masking**: PIN entry is hidden with asterisks
- **Login Attempts**: Maximum 3 attempts before lockout
- **Session Security**: Users must login for each session
- **Input Validation**: All inputs are validated for safety
- **Balance Protection**: Prevents overdrafts

## Architecture Highlights

- **Separation of Concerns**: UI, Service, and Model layers
- **Secure Design**: PIN verification and session management
- **Extensible Structure**: Easy to add new features
- **Clean Code**: Well-documented and maintainable
- **Error Handling**: Robust exception management