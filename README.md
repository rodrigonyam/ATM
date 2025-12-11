# Simple ATM Software Simulation

A console-based ATM (Automated Teller Machine) simulation built with C# that provides basic banking operations.

## Features

### Core Banking Operations
- **User Authentication**: Secure login with customer ID and PIN
- **Multiple Account Types**: Support for Checking, Savings, and Early Access accounts
- **Account Selection**: Choose between available accounts during session
- **Balance Inquiry**: Check current account balance with account-specific limits
- **Cash Deposit**: Add money to selected account
- **Cash Withdrawal**: Withdraw money with account-specific validation and limits
- **Transaction History**: View recent transaction records with account details
- **Security**: Account lockout after failed login attempts

### Account Types & Features

#### Checking Account
- **Daily Withdrawal Limit**: $1,000
- **Transaction Limit**: No per-transaction limit
- **Special Features**: Full access to all ATM functions

#### Savings Account  
- **Daily Withdrawal Limit**: $500
- **Transaction Limit**: Maximum $300 per withdrawal
- **Special Features**: Higher interest earning potential

#### Early Access Account
- **Daily Withdrawal Limit**: $200  
- **Transaction Limit**: Maximum $100 per withdrawal
- **Minimum Balance**: Must maintain $50 minimum balance
- **Special Features**: Limited access for controlled spending

### Security Features
- PIN-based authentication
- Maximum 3 login attempts before account lockout
- Masked PIN entry for security
- Session management with logout functionality

### User Interface
- Clean console-based interface
- Intuitive menu navigation
- Quick withdrawal options ($20, $50, $100, $200)
- Real-time balance updates
- Transaction confirmations

## Project Structure

```
ATMSimulator/
├── Models/
│   ├── Account.cs          # Account data model
│   └── Transaction.cs      # Transaction data model and enums
├── Services/
│   └── ATMService.cs       # Core ATM business logic
├── UI/
│   └── ConsoleUI.cs        # User interface implementation
├── Program.cs              # Application entry point
├── ATMSimulator.csproj     # Project configuration
└── README.md              # This documentation
```

## Sample Test Customers & Accounts

The application comes with pre-configured test customers with multiple account types:

### Customer 1: John Doe (ID: 1234567890, PIN: 1234)
| Account Type | Balance |
|-------------|---------|
| Checking    | $1,500.00 |
| Savings     | $3,200.00 |

### Customer 2: Jane Smith (ID: 0987654321, PIN: 5678)
| Account Type | Balance |
|-------------|---------|
| Checking    | $2,750.50 |
| Savings     | $5,500.00 |
| Early Access | $150.25 |

### Customer 3: Bob Johnson (ID: 1111222233, PIN: 9999)
| Account Type | Balance |
|-------------|---------|
| Checking    | $500.25 |

## How to Run

### Prerequisites
- .NET 6.0 or later
- Windows, macOS, or Linux

### Build and Run
1. Clone or download the project
2. Open terminal/command prompt in the project directory
3. Build the project:
   ```bash
   dotnet build
   ```
4. Run the application:
   ```bash
   dotnet run
   ```

### Usage Instructions

1. **Login**: Enter your account number and PIN when prompted
2. **Main Menu**: Select from available options (1-6)
3. **Operations**: Follow on-screen instructions for each operation
4. **Logout**: Always logout when finished for security

## Application Flow

1. **Welcome Screen**: Shows available test accounts
2. **Authentication**: User enters credentials (max 3 attempts)
3. **Main Menu**: Access to banking operations
4. **Operations**: Perform banking transactions
5. **Logout/Exit**: Secure session termination

## Class Descriptions

### Account Class
- Manages individual bank accounts
- Handles deposits, withdrawals, and balance tracking
- Maintains transaction history
- Provides PIN verification

### Transaction Class
- Records all banking operations
- Includes timestamp, amount, and description
- Supports different transaction types

### ATMService Class
- Core business logic for ATM operations
- Manages user sessions and authentication
- Coordinates between UI and data models
- Implements security measures

### ConsoleUI Class
- Handles all user interactions
- Provides intuitive menu system
- Manages input validation and error handling
- Formats output for readability

## Security Considerations

- PIN masking during input
- Account lockout mechanism
- Session-based authentication
- Input validation and error handling

## Future Enhancements

Potential improvements for this simulation:
- Database integration for persistent data
- Multiple account types (Checking, Savings)
- Transfer between accounts
- Mini-statement printing
- Administrative functions
- Enhanced security features
- Network connectivity simulation
- Receipt generation

## Technical Details

- **Framework**: .NET 6.0
- **Language**: C# 10
- **Architecture**: Layered architecture with separation of concerns
- **Design Patterns**: Service layer pattern, Model-View separation
- **Error Handling**: Try-catch blocks and input validation

## Testing

The application includes sample data for immediate testing. You can:
1. Test login with provided accounts
2. Perform various banking operations
3. Verify transaction history
4. Test security features (failed login attempts)
5. Test input validation with invalid data

## License

This is a simple educational project for learning C# and basic software architecture principles.