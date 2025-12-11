# ATM Simulator - Architecture Options

This project demonstrates **three different architectural approaches** for the ATM Simulator, each with distinct advantages and use cases:

## 🖥️ 1. Console Application (Current Implementation)

**Location**: Root directory  
**Technology Stack**: C# .NET Core

**Features:**
- ✅ Pure C# console application with immediate execution
- ✅ Direct terminal interaction with masked PIN entry
- ✅ Cross-platform compatibility (Windows/macOS/Linux)
- ✅ Lightweight with minimal dependencies
- ✅ Perfect for learning and testing core logic

**Best For:** Development, testing, educational purposes, server environments

```bash
# Quick Start
dotnet run
# Test Mode
dotnet run -- --test
```

---

## 🪟 2. Windows Desktop GUI (WPF)

**Location**: `WPF-GUI/` directory  
**Technology Stack**: C# WPF, XAML

**Features:**
- ✅ Rich Windows Presentation Foundation interface
- ✅ Visual account selection with account cards
- ✅ Button-based navigation and form inputs  
- ✅ Native Windows application experience
- ✅ Offline operation with no server required

**Best For:** Desktop deployment, Windows environments, standalone kiosks

```bash
# Quick Start
cd WPF-GUI
dotnet run
```

---

## 🌐 3. Web Application (React + Node.js)

**Location**: `Web-App/` directory  
**Technology Stack**: React TypeScript + Node.js Express

### Backend API (`Web-App/backend/`)
- ✅ **RESTful API** with Express.js server
- ✅ **Session Management** with UUID-based authentication
- ✅ **Rate Limiting** and security middleware
- ✅ **JSON responses** for all banking operations
- ✅ **CORS enabled** for cross-origin requests

### Frontend SPA (`Web-App/frontend/`)
- ✅ **React TypeScript** with modern hooks
- ✅ **React Router** for navigation
- ✅ **Context API** for state management
- ✅ **Responsive design** with CSS styling
- ✅ **Real-time updates** via API calls

**Best For:** Web deployment, multi-user access, mobile compatibility, cloud hosting

```bash
# Backend Server
cd Web-App/backend
npm install && npm start    # Port 5000

# Frontend Client  
cd Web-App/frontend
npm install && npm start    # Port 3000
```

---

## 📊 Architecture Comparison

| Feature | Console App | WPF Desktop | Web Application |
|---------|-------------|-------------|-----------------|
| **Platform Support** | Cross-platform | Windows only | Universal (browser) |
| **User Interface** | Text-based CLI | Rich native GUI | Modern responsive web |
| **Deployment** | Single executable | Windows installer | Web server + SPA |
| **User Experience** | Terminal commands | Desktop forms/buttons | Browser interface |
| **Concurrent Users** | Single user | Single user | Multi-user sessions |
| **Network Required** | No | No | Yes (API calls) |
| **Maintenance** | Simple | Moderate | Complex |
| **Development Time** | Fast | Moderate | Longer |
| **Scalability** | Limited | Limited | High |
| **Security** | Local only | Local only | API authentication |

---

## 🎯 Use Case Recommendations

### Choose **Console Application** when:
- Learning C# programming concepts
- Testing core banking logic
- Server-side automation scripts
- Minimal resource requirements

### Choose **WPF Desktop** when:
- Windows-only deployment
- Rich desktop user experience needed
- Offline operation required
- Traditional desktop application feel

### Choose **Web Application** when:
- Multi-user access required
- Cross-platform compatibility needed
- Modern web interface desired
- Cloud deployment planned
- Mobile device access important

---

## 🚀 Quick Architecture Setup

Each architecture maintains the **same core banking features**:
- ✅ Multiple account types (Checking, Savings, Early Access)
- ✅ User authentication with PIN security
- ✅ Deposit and withdrawal operations
- ✅ Transaction history tracking
- ✅ Account-specific withdrawal limits
- ✅ Session management and security

**Start with the Console version** to understand the core logic, then explore the GUI or Web versions based on your deployment needs!