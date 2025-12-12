import React, { useRef } from 'react';

interface Transaction {
  transactionId: string;
  type: string;
  amount: number;
  balance: number;
  description: string;
  timestamp: string;
}

interface Account {
  accountId: string;
  type: string;
  balance: number;
}

interface Customer {
  customerId: string;
  name: string;
}

interface ReceiptData {
  customer: Customer;
  account: Account;
  transaction: Transaction;
  location: string;
  atmId: string;
}

interface PrintReceiptProps {
  receiptData: ReceiptData;
  onClose: () => void;
}

export const PrintReceipt: React.FC<PrintReceiptProps> = ({ receiptData, onClose }) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (receiptRef.current) {
      // Create a new window for printing
      const printWindow = window.open('', '_blank', 'width=400,height=600');
      
      if (printWindow) {
        // Get the receipt content
        const receiptContent = receiptRef.current.innerHTML;
        
        // Create the print document
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>ATM Receipt</title>
              <style>
                body {
                  font-family: 'Courier New', monospace;
                  margin: 0;
                  padding: 20px;
                  background: white;
                  color: black;
                  font-size: 14px;
                  line-height: 1.4;
                }
                .receipt {
                  max-width: 300px;
                  margin: 0 auto;
                  border: 2px dashed #333;
                  padding: 20px;
                }
                .receipt-header {
                  text-align: center;
                  border-bottom: 1px solid #333;
                  padding-bottom: 15px;
                  margin-bottom: 15px;
                }
                .receipt-title {
                  font-size: 18px;
                  font-weight: bold;
                  margin-bottom: 10px;
                }
                .receipt-subtitle {
                  font-size: 12px;
                  margin-bottom: 5px;
                }
                .receipt-section {
                  margin-bottom: 15px;
                  padding-bottom: 10px;
                  border-bottom: 1px dotted #666;
                }
                .receipt-section:last-child {
                  border-bottom: none;
                }
                .receipt-row {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 5px;
                }
                .receipt-label {
                  font-weight: bold;
                }
                .receipt-value {
                  text-align: right;
                }
                .transaction-amount {
                  font-size: 16px;
                  font-weight: bold;
                }
                .receipt-footer {
                  text-align: center;
                  font-size: 11px;
                  margin-top: 20px;
                  border-top: 1px solid #333;
                  padding-top: 15px;
                }
                @media print {
                  body { padding: 0; }
                  .no-print { display: none !important; }
                }
              </style>
            </head>
            <body>
              ${receiptContent}
            </body>
          </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        
        // Print after a short delay to ensure content is loaded
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      })
    };
  };

  const getTransactionSymbol = (type: string) => {
    switch (type.toLowerCase()) {
      case 'deposit': return '+';
      case 'withdrawal': return '-';
      default: return '';
    }
  };

  const { date, time } = formatDate(receiptData.transaction.timestamp);
  const currentDateTime = formatDate(new Date().toISOString());

  return (
    <div className="receipt-overlay">
      <div className="receipt-container">
        <div className="receipt-preview">
          <h2>🧾 Transaction Receipt</h2>
          <p>Review your receipt before printing</p>
          
          {/* Receipt Content */}
          <div ref={receiptRef} className="receipt">
            <div className="receipt-header">
              <div className="receipt-title">🏦 ATM SIMULATOR</div>
              <div className="receipt-subtitle">TRANSACTION RECEIPT</div>
              <div className="receipt-subtitle">━━━━━━━━━━━━━━━━━━━━━━━━━━━━</div>
            </div>

            <div className="receipt-section">
              <div className="receipt-row">
                <span className="receipt-label">DATE:</span>
                <span className="receipt-value">{date}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">TIME:</span>
                <span className="receipt-value">{time}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">ATM ID:</span>
                <span className="receipt-value">{receiptData.atmId}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">LOCATION:</span>
                <span className="receipt-value">{receiptData.location}</span>
              </div>
            </div>

            <div className="receipt-section">
              <div className="receipt-row">
                <span className="receipt-label">CUSTOMER:</span>
                <span className="receipt-value">{receiptData.customer.name}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">CUSTOMER ID:</span>
                <span className="receipt-value">{receiptData.customer.customerId}</span>
              </div>
            </div>

            <div className="receipt-section">
              <div className="receipt-row">
                <span className="receipt-label">ACCOUNT:</span>
                <span className="receipt-value">{receiptData.account.accountId}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">ACCOUNT TYPE:</span>
                <span className="receipt-value">{receiptData.account.type}</span>
              </div>
            </div>

            <div className="receipt-section">
              <div className="receipt-row">
                <span className="receipt-label">TRANSACTION:</span>
                <span className="receipt-value">{receiptData.transaction.type.toUpperCase()}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">TRANSACTION ID:</span>
                <span className="receipt-value">{receiptData.transaction.transactionId}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">AMOUNT:</span>
                <span className="receipt-value transaction-amount">
                  {getTransactionSymbol(receiptData.transaction.type)}{formatCurrency(receiptData.transaction.amount)}
                </span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">NEW BALANCE:</span>
                <span className="receipt-value transaction-amount">
                  {formatCurrency(receiptData.transaction.balance)}
                </span>
              </div>
            </div>

            <div className="receipt-section">
              <div className="receipt-row">
                <span className="receipt-label">DESCRIPTION:</span>
              </div>
              <div style={{ textAlign: 'center', fontStyle: 'italic', marginTop: '5px' }}>
                {receiptData.transaction.description}
              </div>
            </div>

            <div className="receipt-footer">
              <div>Thank you for using ATM Simulator!</div>
              <div>━━━━━━━━━━━━━━━━━━━━━━━━━━━━</div>
              <div>Keep this receipt for your records</div>
              <div style={{ marginTop: '10px' }}>
                Receipt printed: {currentDateTime.date} {currentDateTime.time}
              </div>
              <div style={{ marginTop: '15px', fontSize: '10px' }}>
                ⚠️ IMPORTANT SECURITY NOTICE ⚠️<br/>
                Destroy this receipt properly to protect<br/>
                your account information
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="receipt-actions no-print">
          <button 
            className="btn btn-primary btn-large"
            onClick={handlePrint}
          >
            🖨️ PRINT RECEIPT
          </button>
          
          <button 
            className="btn btn-secondary btn-large"
            onClick={() => {
              // Save receipt as text file
              const receiptText = generateReceiptText();
              const blob = new Blob([receiptText], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `ATM_Receipt_${receiptData.transaction.transactionId}.txt`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
          >
            💾 SAVE AS FILE
          </button>
          
          <button 
            className="btn btn-secondary btn-large"
            onClick={() => {
              // Email receipt (simulate)
              const subject = `ATM Receipt - ${receiptData.transaction.type} ${formatCurrency(receiptData.transaction.amount)}`;
              const body = generateReceiptText();
              const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              window.open(mailtoUrl);
            }}
          >
            📧 EMAIL RECEIPT
          </button>
          
          <button 
            className="btn btn-danger btn-large"
            onClick={onClose}
          >
            ✕ CLOSE
          </button>
        </div>

        {/* Help Information */}
        <div className="receipt-help no-print">
          <h4>💡 Receipt Options:</h4>
          <ul>
            <li><strong>🖨️ Print:</strong> Send to your printer for a physical copy</li>
            <li><strong>💾 Save:</strong> Download as a text file to your computer</li>
            <li><strong>📧 Email:</strong> Send receipt via your email application</li>
            <li><strong>🔒 Security:</strong> Always destroy printed receipts properly</li>
          </ul>
        </div>
      </div>
    </div>
  );

  function generateReceiptText(): string {
    return `
ATM SIMULATOR - TRANSACTION RECEIPT
═══════════════════════════════════════

DATE: ${date}                    TIME: ${time}
ATM ID: ${receiptData.atmId}
LOCATION: ${receiptData.location}

CUSTOMER INFORMATION
────────────────────
NAME: ${receiptData.customer.name}
CUSTOMER ID: ${receiptData.customer.customerId}

ACCOUNT INFORMATION
───────────────────
ACCOUNT: ${receiptData.account.accountId}
TYPE: ${receiptData.account.type}

TRANSACTION DETAILS
───────────────────
TYPE: ${receiptData.transaction.type.toUpperCase()}
TRANSACTION ID: ${receiptData.transaction.transactionId}
AMOUNT: ${getTransactionSymbol(receiptData.transaction.type)}${formatCurrency(receiptData.transaction.amount)}
NEW BALANCE: ${formatCurrency(receiptData.transaction.balance)}

DESCRIPTION: ${receiptData.transaction.description}

═══════════════════════════════════════
Thank you for using ATM Simulator!
Keep this receipt for your records.

Receipt generated: ${currentDateTime.date} ${currentDateTime.time}

⚠️ IMPORTANT SECURITY NOTICE ⚠️
Destroy this receipt properly to protect
your account information.
═══════════════════════════════════════
    `.trim();
  }
};