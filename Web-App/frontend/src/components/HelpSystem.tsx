import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

interface HelpTopic {
  id: string;
  title: string;
  icon: string;
  description: string;
  steps: string[];
  tips?: string[];
  videoUrl?: string;
}

interface HelpSystemProps {
  currentPage?: string;
  context?: string;
}

export const HelpSystem: React.FC<HelpSystemProps> = ({ 
  currentPage = 'main', 
  context 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickTips, setShowQuickTips] = useState(true);
  const { settings, speak } = useAccessibility();

  // Comprehensive help topics for seniors
  const helpTopics: HelpTopic[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: '🏁',
      description: 'Learn the basics of using the ATM system safely and easily.',
      steps: [
        'Insert your bank card into the card slot (usually on the right side)',
        'Wait for the screen to prompt you for your PIN',
        'Enter your 4-digit PIN using the number keypad',
        'Press the green "ENTER" or "OK" button to confirm',
        'Choose your transaction type from the main menu',
        'Follow the on-screen instructions for your specific transaction'
      ],
      tips: [
        'Shield your PIN entry with your hand for security',
        'Take your time - there\'s no rush',
        'If you make a mistake, look for a "CLEAR" or "CANCEL" button',
        'Always take your card and receipt when finished'
      ]
    },
    {
      id: 'check-balance',
      title: 'Check Account Balance',
      icon: '💰',
      description: 'View how much money is in your account quickly and securely.',
      steps: [
        'After entering your PIN, select "Balance Inquiry"',
        'Choose which account to check (Checking or Savings)',
        'Your balance will appear on the screen',
        'Choose to print a receipt or view on screen only',
        'Press "Continue" for another transaction or "Exit"'
      ],
      tips: [
        'Balance inquiries are usually free',
        'Your balance shows available funds, not pending transactions',
        'Consider printing a receipt for your records'
      ]
    },
    {
      id: 'withdraw-money',
      title: 'Withdraw Cash',
      icon: '💸',
      description: 'Get cash from your account safely using the ATM.',
      steps: [
        'Select "Withdrawal" from the main menu',
        'Choose your account type (Checking or Savings)',
        'Enter the amount you want to withdraw',
        'Confirm the amount is correct',
        'Wait for the machine to process your request',
        'Take your cash, card, and receipt'
      ],
      tips: [
        'Most ATMs dispense $20 bills, so withdraw in multiples of $20',
        'Be aware of daily withdrawal limits (usually $300-$500)',
        'Count your money before leaving the ATM',
        'Keep your transaction receipt for records'
      ]
    },
    {
      id: 'deposit-money',
      title: 'Make a Deposit',
      icon: '💳',
      description: 'Put money or checks into your account using the ATM.',
      steps: [
        'Select "Deposit" from the main menu',
        'Choose which account to deposit into',
        'Insert cash and/or checks into the deposit slot',
        'Review the amount the machine counted',
        'Confirm if the amount is correct',
        'Get your receipt showing the deposit'
      ],
      tips: [
        'Endorse checks by signing the back before depositing',
        'Remove clips and staples from cash',
        'Deposits may take 1-2 business days to be available',
        'Keep your deposit receipt until funds are available'
      ]
    },
    {
      id: 'change-pin',
      title: 'Change Your PIN',
      icon: '🔒',
      description: 'Update your Personal Identification Number for security.',
      steps: [
        'Select "PIN Change" or "More Services" from the menu',
        'Enter your current PIN when prompted',
        'Enter your new 4-digit PIN (avoid birthdays or obvious numbers)',
        'Confirm your new PIN by entering it again',
        'Wait for confirmation that your PIN has been changed'
      ],
      tips: [
        'Choose a PIN that\'s easy for you to remember but hard to guess',
        'Don\'t use consecutive numbers (1234) or repeated digits (1111)',
        'Don\'t share your PIN with anyone',
        'Change your PIN if you think it may be compromised'
      ]
    },
    {
      id: 'accessibility-features',
      title: 'Accessibility Features',
      icon: '♿',
      description: 'Learn about features that make banking easier for everyone.',
      steps: [
        'Look for the accessibility button (♿) on the main screen',
        'Choose from large text, high contrast, or voice guidance',
        'Adjust font size using the "Text Size" controls',
        'Enable audio descriptions for screen reading',
        'Use voice commands by saying "Help" or "Balance"'
      ],
      tips: [
        'Audio headphones may be available at some ATMs',
        'Braille instructions are on the side of most ATMs',
        'You can use voice commands for most transactions',
        'High contrast mode makes text easier to read'
      ]
    },
    {
      id: 'safety-security',
      title: 'Safety & Security',
      icon: '🛡️',
      description: 'Important tips to keep your money and information safe.',
      steps: [
        'Always cover your PIN when entering it',
        'Be aware of people around you while at the ATM',
        'Use ATMs in well-lit, busy areas when possible',
        'Never accept help from strangers with your transaction',
        'Report suspicious activity to bank security immediately'
      ],
      tips: [
        'If something seems wrong, cancel your transaction and leave',
        'Check for anything unusual attached to the card slot',
        'Don\'t count large amounts of cash while at the ATM',
        'Use ATMs inside banks when possible for extra security'
      ]
    },
    {
      id: 'troubleshooting',
      title: 'Common Problems',
      icon: '🔧',
      description: 'Solutions for typical ATM issues you might encounter.',
      steps: [
        'Card won\'t read: Try inserting it the other way',
        'Forgot PIN: Use the "Forgot PIN" option or call your bank',
        'Machine ate your card: Contact bank immediately',
        'Wrong amount dispensed: Keep receipt and report to bank',
        'Receipt won\'t print: Note transaction details and contact bank'
      ],
      tips: [
        'Keep your bank\'s customer service number handy',
        'Most ATM problems can be resolved with a phone call',
        'Don\'t try to force cards or cash into slots',
        'Take a photo of error messages to show bank staff'
      ]
    }
  ];

  // Context-sensitive help based on current page
  const getContextualHelp = () => {
    const contextMap: { [key: string]: string[] } = {
      'login': ['getting-started', 'troubleshooting'],
      'main-menu': ['check-balance', 'withdraw-money', 'deposit-money'],
      'withdrawal': ['withdraw-money', 'safety-security'],
      'deposit': ['deposit-money', 'troubleshooting'],
      'balance': ['check-balance'],
      'settings': ['change-pin', 'accessibility-features']
    };
    
    return contextMap[currentPage] || ['getting-started'];
  };

  const filteredTopics = helpTopics.filter(topic => {
    const matchesSearch = searchQuery === '' || 
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const contextualIds = getContextualHelp();
    const isContextual = contextualIds.includes(topic.id);
    
    return matchesSearch && (searchQuery !== '' || isContextual || selectedTopic);
  });

  const handleTopicSelect = (topicId: string) => {
    setSelectedTopic(topicId);
    const topic = helpTopics.find(t => t.id === topicId);
    if (topic && settings.audioFeedback) {
      speak(`Opening help for ${topic.title}`);
    }
  };

  const handleSpeak = (text: string) => {
    if (settings.audioFeedback) {
      speak(text);
    }
  };

  // Quick tips that rotate
  const quickTips = [
    '💡 Tip: You can use voice commands by saying "Help me" or "What\'s my balance?"',
    '💡 Tip: Press the accessibility button (♿) to make text larger and easier to read',
    '💡 Tip: Take your time - ATMs wait for you to complete each step',
    '💡 Tip: Always shield your PIN entry and take your receipt when done',
    '💡 Tip: If something goes wrong, press Cancel and try again - it\'s safe'
  ];

  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  useEffect(() => {
    if (showQuickTips) {
      const interval = setInterval(() => {
        setCurrentTipIndex(prev => (prev + 1) % quickTips.length);
      }, 8000); // Change tip every 8 seconds

      return () => clearInterval(interval);
    }
  }, [showQuickTips, quickTips.length]);

  const selectedTopicData = selectedTopic ? helpTopics.find(t => t.id === selectedTopic) : null;

  return (
    <>
      {/* Quick Tips Banner */}
      {showQuickTips && !isOpen && (
        <div className="quick-tips-banner">
          <div className="quick-tip">
            {quickTips[currentTipIndex]}
          </div>
          <button 
            className="close-tip-btn"
            onClick={() => setShowQuickTips(false)}
            title="Hide tips"
          >
            ✕
          </button>
        </div>
      )}

      {/* Help Button */}
      <button 
        className={`help-button ${isOpen ? 'active' : ''}`}
        onClick={() => {
          setIsOpen(!isOpen);
          handleSpeak(isOpen ? 'Closing help system' : 'Opening help system');
        }}
        title="Get Help"
      >
        <span className="help-icon">❓</span>
        <span className="help-text">HELP</span>
      </button>

      {/* Help Panel */}
      {isOpen && (
        <div className="help-overlay">
          <div className="help-panel">
            {/* Header */}
            <div className="help-header">
              <h2>🆘 ATM Help Center</h2>
              <p>Get step-by-step guidance for using the ATM safely and easily</p>
              <button 
                className="help-close-btn"
                onClick={() => setIsOpen(false)}
                title="Close help"
              >
                ✕ Close
              </button>
            </div>

            {/* Search */}
            <div className="help-search">
              <input
                type="text"
                placeholder="Search for help topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="help-search-input"
              />
              <span className="help-search-icon">🔍</span>
            </div>

            {/* Content Area */}
            <div className="help-content">
              {!selectedTopicData ? (
                /* Topic List */
                <div className="help-topics">
                  <h3>📚 Help Topics {context && `(for ${context})`}</h3>
                  <div className="topics-grid">
                    {filteredTopics.map(topic => (
                      <button
                        key={topic.id}
                        className="topic-card"
                        onClick={() => handleTopicSelect(topic.id)}
                      >
                        <div className="topic-icon">{topic.icon}</div>
                        <div className="topic-info">
                          <h4>{topic.title}</h4>
                          <p>{topic.description}</p>
                        </div>
                        <div className="topic-arrow">→</div>
                      </button>
                    ))}
                  </div>
                  
                  {filteredTopics.length === 0 && (
                    <div className="no-results">
                      <p>No help topics found matching "{searchQuery}"</p>
                      <button onClick={() => setSearchQuery('')}>
                        Show all topics
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Topic Detail */
                <div className="help-detail">
                  <button 
                    className="back-btn"
                    onClick={() => setSelectedTopic(null)}
                  >
                    ← Back to topics
                  </button>
                  
                  <div className="topic-header">
                    <span className="topic-icon-large">{selectedTopicData.icon}</span>
                    <h3>{selectedTopicData.title}</h3>
                    <button 
                      className="speak-btn"
                      onClick={() => handleSpeak(selectedTopicData.description)}
                      title="Read aloud"
                    >
                      🔊
                    </button>
                  </div>
                  
                  <p className="topic-description">{selectedTopicData.description}</p>
                  
                  <div className="topic-steps">
                    <h4>📋 Step-by-Step Instructions:</h4>
                    <ol>
                      {selectedTopicData.steps.map((step, index) => (
                        <li key={index}>
                          <span className="step-number">{index + 1}</span>
                          <span className="step-text">{step}</span>
                          <button 
                            className="step-speak-btn"
                            onClick={() => handleSpeak(step)}
                            title="Read step aloud"
                          >
                            🔊
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                  
                  {selectedTopicData.tips && (
                    <div className="topic-tips">
                      <h4>💡 Helpful Tips:</h4>
                      <ul>
                        {selectedTopicData.tips.map((tip, index) => (
                          <li key={index}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="help-footer">
              <div className="help-actions">
                <button 
                  className="help-action-btn"
                  onClick={() => handleSpeak('If you need more help, please call your bank\'s customer service number or visit a branch location')}
                >
                  🏦 Contact Bank
                </button>
                <button 
                  className="help-action-btn"
                  onClick={() => {
                    setShowQuickTips(true);
                    setIsOpen(false);
                  }}
                >
                  💡 Show Quick Tips
                </button>
                <button 
                  className="help-action-btn"
                  onClick={() => window.print()}
                >
                  🖨️ Print Help
                </button>
              </div>
              
              <p className="help-note">
                Remember: Bank staff are always available to help you in person or by phone. 
                Never hesitate to ask for assistance!
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Hook for contextual help tooltips
export const useContextualHelp = () => {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const { settings, speak } = useAccessibility();

  const showTooltip = (elementId: string, helpText: string) => {
    setActiveTooltip(elementId);
    if (settings.audioFeedback) {
      speak(helpText);
    }
    
    // Auto-hide tooltip after 5 seconds
    setTimeout(() => {
      setActiveTooltip(null);
    }, 5000);
  };

  const hideTooltip = () => {
    setActiveTooltip(null);
  };

  return {
    activeTooltip,
    showTooltip,
    hideTooltip
  };
};

// Component for contextual help tooltips
interface ContextualTooltipProps {
  elementId: string;
  helpText: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactNode;
}

export const ContextualTooltip: React.FC<ContextualTooltipProps> = ({
  elementId,
  helpText,
  position = 'top',
  children
}) => {
  const { activeTooltip, showTooltip, hideTooltip } = useContextualHelp();
  const isActive = activeTooltip === elementId;

  return (
    <div className="contextual-tooltip-wrapper">
      <div
        onMouseEnter={() => showTooltip(elementId, helpText)}
        onMouseLeave={hideTooltip}
        onFocus={() => showTooltip(elementId, helpText)}
        onBlur={hideTooltip}
      >
        {children}
      </div>
      
      {isActive && (
        <div className={`contextual-tooltip ${position}`}>
          <div className="tooltip-content">
            {helpText}
          </div>
          <div className="tooltip-arrow"></div>
        </div>
      )}
    </div>
  );
};