import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  type: 'family' | 'bank' | 'medical' | 'emergency';
  icon: string;
  isDefault?: boolean;
}

interface EmergencyContactsProps {
  customerData?: {
    customerId: string;
    name: string;
    emergencyContacts?: EmergencyContact[];
  };
}

export const EmergencyContacts: React.FC<EmergencyContactsProps> = ({ 
  customerData 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<EmergencyContact | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const { settings, speak } = useAccessibility();

  // Default emergency contacts that are always available
  const defaultContacts: EmergencyContact[] = [
    {
      id: 'bank-customer-service',
      name: 'Bank Customer Service',
      relationship: '24/7 Banking Support',
      phone: '1-800-BANK-HELP',
      type: 'bank',
      icon: '🏦',
      isDefault: true
    },
    {
      id: 'fraud-alert',
      name: 'Fraud Alert Hotline',
      relationship: 'Report Suspicious Activity',
      phone: '1-800-FRAUD-01',
      type: 'bank',
      icon: '🚨',
      isDefault: true
    },
    {
      id: 'emergency-911',
      name: 'Emergency Services',
      relationship: 'Police, Fire, Medical',
      phone: '911',
      type: 'emergency',
      icon: '🚑',
      isDefault: true
    },
    {
      id: 'atm-support',
      name: 'ATM Technical Support',
      relationship: 'ATM Issues & Problems',
      phone: '1-800-ATM-HELP',
      type: 'bank',
      icon: '🔧',
      isDefault: true
    }
  ];

  useEffect(() => {
    // Load contacts from customer data and localStorage
    const savedContacts = localStorage.getItem(`emergencyContacts_${customerData?.customerId || 'guest'}`);
    const userContacts = savedContacts ? JSON.parse(savedContacts) : [];
    
    // Combine default contacts with user contacts
    const allContacts = [...defaultContacts, ...userContacts];
    setContacts(allContacts);
  }, [customerData]);

  const saveContacts = (newContacts: EmergencyContact[]) => {
    const userContacts = newContacts.filter(c => !c.isDefault);
    localStorage.setItem(
      `emergencyContacts_${customerData?.customerId || 'guest'}`, 
      JSON.stringify(userContacts)
    );
    setContacts(newContacts);
  };

  const handleCall = (contact: EmergencyContact) => {
    if (settings.audioFeedback) {
      speak(`Calling ${contact.name} at ${contact.phone}`);
    }
    
    // In a real app, this would initiate a call
    // For demo, we'll show a confirmation and simulate the call
    setSelectedContact(contact);
    
    // For mobile devices, try to initiate actual call
    if (contact.phone !== '911' && contact.phone !== '1-800-BANK-HELP') {
      // Only initiate real calls for non-emergency demo numbers
      const cleanPhone = contact.phone.replace(/[^\d]/g, '');
      if (cleanPhone.length >= 10) {
        window.open(`tel:${cleanPhone}`);
      }
    }
  };

  const handleEmergencyMode = () => {
    setIsEmergencyMode(true);
    if (settings.audioFeedback) {
      speak('Emergency mode activated. Emergency contacts are now displayed. Press any contact to call immediately.');
    }
    
    // Auto-open contacts panel in emergency mode
    setIsOpen(true);
    
    // Flash the screen red briefly to indicate emergency mode
    document.body.style.backgroundColor = '#ff4444';
    setTimeout(() => {
      document.body.style.backgroundColor = '';
    }, 300);
  };

  const addNewContact = (newContact: Omit<EmergencyContact, 'id'>) => {
    const contact: EmergencyContact = {
      ...newContact,
      id: `custom_${Date.now()}`,
    };
    
    const updatedContacts = [...contacts, contact];
    saveContacts(updatedContacts);
    setShowAddForm(false);
    
    if (settings.audioFeedback) {
      speak(`Added ${contact.name} to your emergency contacts`);
    }
  };

  const removeContact = (contactId: string) => {
    const updatedContacts = contacts.filter(c => c.id !== contactId);
    saveContacts(updatedContacts);
    
    if (settings.audioFeedback) {
      speak('Contact removed from emergency contacts');
    }
  };

  const getContactsByType = (type: string) => {
    return contacts.filter(c => c.type === type);
  };

  return (
    <>
      {/* Emergency Button - Always Visible */}
      <button 
        className={`emergency-button ${isEmergencyMode ? 'emergency-active' : ''}`}
        onClick={handleEmergencyMode}
        title="Emergency Contacts"
      >
        <span className="emergency-icon">🆘</span>
        <span className="emergency-text">EMERGENCY</span>
      </button>

      {/* Emergency Contacts Button */}
      <button 
        className={`contacts-button ${isOpen ? 'active' : ''}`}
        onClick={() => {
          setIsOpen(!isOpen);
          if (settings.audioFeedback) {
            speak(isOpen ? 'Closing emergency contacts' : 'Opening emergency contacts');
          }
        }}
        title="Emergency Contacts"
      >
        <span className="contacts-icon">📞</span>
        <span className="contacts-text">CONTACTS</span>
      </button>

      {/* Emergency Contacts Panel */}
      {isOpen && (
        <div className={`contacts-overlay ${isEmergencyMode ? 'emergency-mode' : ''}`}>
          <div className="contacts-panel">
            {/* Header */}
            <div className="contacts-header">
              <h2>
                {isEmergencyMode ? '🆘 EMERGENCY CONTACTS' : '📞 Emergency Contacts'}
              </h2>
              <p>
                {isEmergencyMode 
                  ? 'Tap any contact to call immediately'
                  : 'Quick access to important phone numbers'
                }
              </p>
              {!isEmergencyMode && (
                <button 
                  className="contacts-close-btn"
                  onClick={() => setIsOpen(false)}
                >
                  ✕ Close
                </button>
              )}
            </div>

            {/* Emergency Mode Banner */}
            {isEmergencyMode && (
              <div className="emergency-banner">
                <div className="emergency-alert">
                  ⚠️ EMERGENCY MODE ACTIVE ⚠️
                </div>
                <p>All calls will be initiated immediately. Stay calm and speak clearly.</p>
                <button 
                  className="exit-emergency-btn"
                  onClick={() => {
                    setIsEmergencyMode(false);
                    if (settings.audioFeedback) {
                      speak('Emergency mode deactivated');
                    }
                  }}
                >
                  Exit Emergency Mode
                </button>
              </div>
            )}

            {/* Quick Emergency Contacts */}
            <div className="emergency-quick-contacts">
              <h3>🚨 Immediate Emergency</h3>
              <div className="quick-contacts-grid">
                {getContactsByType('emergency').map(contact => (
                  <button
                    key={contact.id}
                    className="quick-contact-btn emergency"
                    onClick={() => handleCall(contact)}
                  >
                    <span className="contact-icon">{contact.icon}</span>
                    <span className="contact-name">{contact.name}</span>
                    <span className="contact-phone">{contact.phone}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bank Contacts */}
            <div className="contacts-section">
              <h3>🏦 Bank & Financial</h3>
              <div className="contacts-grid">
                {getContactsByType('bank').map(contact => (
                  <div key={contact.id} className="contact-card">
                    <div className="contact-info" onClick={() => handleCall(contact)}>
                      <span className="contact-icon">{contact.icon}</span>
                      <div className="contact-details">
                        <h4>{contact.name}</h4>
                        <p className="contact-relationship">{contact.relationship}</p>
                        <p className="contact-phone">{contact.phone}</p>
                      </div>
                    </div>
                    <button 
                      className="call-btn"
                      onClick={() => handleCall(contact)}
                      title={`Call ${contact.name}`}
                    >
                      📞 CALL
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Personal Contacts */}
            <div className="contacts-section">
              <h3>👨‍👩‍👧‍👦 Family & Personal</h3>
              {getContactsByType('family').length === 0 ? (
                <div className="no-contacts">
                  <p>No personal contacts added yet</p>
                  <button 
                    className="add-contact-btn"
                    onClick={() => setShowAddForm(true)}
                  >
                    ➕ Add Family Contact
                  </button>
                </div>
              ) : (
                <div className="contacts-grid">
                  {getContactsByType('family').map(contact => (
                    <div key={contact.id} className="contact-card">
                      <div className="contact-info" onClick={() => handleCall(contact)}>
                        <span className="contact-icon">{contact.icon}</span>
                        <div className="contact-details">
                          <h4>{contact.name}</h4>
                          <p className="contact-relationship">{contact.relationship}</p>
                          <p className="contact-phone">{contact.phone}</p>
                        </div>
                      </div>
                      <div className="contact-actions">
                        <button 
                          className="call-btn"
                          onClick={() => handleCall(contact)}
                        >
                          📞 CALL
                        </button>
                        {!contact.isDefault && (
                          <button 
                            className="remove-btn"
                            onClick={() => removeContact(contact.id)}
                            title="Remove contact"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {!showAddForm && getContactsByType('family').length > 0 && (
                <button 
                  className="add-contact-btn secondary"
                  onClick={() => setShowAddForm(true)}
                >
                  ➕ Add Another Contact
                </button>
              )}
            </div>

            {/* Add Contact Form */}
            {showAddForm && (
              <AddContactForm 
                onAdd={addNewContact}
                onCancel={() => setShowAddForm(false)}
              />
            )}

            {/* Help Information */}
            <div className="contacts-help">
              <h4>💡 How to Use Emergency Contacts:</h4>
              <ul>
                <li><strong>🆘 Emergency Button:</strong> Quick access in urgent situations</li>
                <li><strong>📞 Call Button:</strong> Tap any contact to call immediately</li>
                <li><strong>➕ Add Contacts:</strong> Add family and trusted friends</li>
                <li><strong>🔊 Voice Commands:</strong> Say "Call emergency" or "Call bank"</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Call Confirmation Dialog */}
      {selectedContact && (
        <div className="call-overlay">
          <div className="call-dialog">
            <h3>📞 Calling {selectedContact.name}</h3>
            <p className="call-phone">{selectedContact.phone}</p>
            <p className="call-relationship">{selectedContact.relationship}</p>
            
            <div className="call-animation">
              <div className="calling-icon">📞</div>
              <div className="calling-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
            
            <p className="call-status">Connecting call...</p>
            
            <div className="call-actions">
              <button 
                className="end-call-btn"
                onClick={() => setSelectedContact(null)}
              >
                ❌ End Call
              </button>
            </div>
            
            <p className="call-note">
              In a real ATM, this would connect to {selectedContact.name} immediately.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

// Add Contact Form Component
interface AddContactFormProps {
  onAdd: (contact: Omit<EmergencyContact, 'id'>) => void;
  onCancel: () => void;
}

const AddContactForm: React.FC<AddContactFormProps> = ({ onAdd, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    relationship: '',
    phone: '',
    type: 'family' as const,
    icon: '👨'
  });

  const relationshipOptions = [
    { value: 'Spouse', icon: '💑' },
    { value: 'Child', icon: '👨‍👧' },
    { value: 'Parent', icon: '👨‍👦' },
    { value: 'Sibling', icon: '👫' },
    { value: 'Friend', icon: '👋' },
    { value: 'Neighbor', icon: '🏠' },
    { value: 'Caregiver', icon: '👩‍⚕️' },
    { value: 'Other', icon: '👤' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone) {
      alert('Please enter both name and phone number');
      return;
    }
    
    const selectedRelation = relationshipOptions.find(r => r.value === formData.relationship);
    
    onAdd({
      ...formData,
      icon: selectedRelation?.icon || '👤'
    });
  };

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return value;
  };

  return (
    <div className="add-contact-form">
      <h4>➕ Add Emergency Contact</h4>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter contact's name"
            required
          />
        </div>

        <div className="form-group">
          <label>Relationship</label>
          <select
            value={formData.relationship}
            onChange={(e) => setFormData(prev => ({ ...prev, relationship: e.target.value }))}
            required
          >
            <option value="">Select relationship</option>
            {relationshipOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.icon} {option.value}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Phone Number *</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => {
              const formatted = formatPhoneNumber(e.target.value);
              setFormData(prev => ({ ...prev, phone: formatted }));
            }}
            placeholder="(555) 123-4567"
            required
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="save-btn">
            ✅ Save Contact
          </button>
          <button type="button" className="cancel-btn" onClick={onCancel}>
            ❌ Cancel
          </button>
        </div>
      </form>
    </div>
  );
};