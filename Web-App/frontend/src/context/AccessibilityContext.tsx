import React, { useState, useEffect, useContext, createContext } from 'react';

interface AccessibilitySettings {
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  highContrast: boolean;
  reducedMotion: boolean;
  audioFeedback: boolean;
  voiceGuidance: boolean;
  largeButtons: boolean;
  showHelp: boolean;
  language: 'en' | 'es' | 'fr';
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSettings: (updates: Partial<AccessibilitySettings>) => void;
  resetToDefaults: () => void;
  speak: (text: string) => void;
}

const defaultSettings: AccessibilitySettings = {
  fontSize: 'medium',
  highContrast: false,
  reducedMotion: false,
  audioFeedback: false,
  voiceGuidance: false,
  largeButtons: true, // Default to true for seniors
  showHelp: true,
  language: 'en'
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
};

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    // Load from localStorage if available
    const saved = localStorage.getItem('atm-accessibility-settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('atm-accessibility-settings', JSON.stringify(settings));
    applyAccessibilityStyles(settings);
  }, [settings]);

  // Apply accessibility styles to the document
  const applyAccessibilityStyles = (settings: AccessibilitySettings) => {
    const root = document.documentElement;
    
    // Font size
    const fontSizes = {
      'small': '16px',
      'medium': '18px',
      'large': '22px',
      'extra-large': '26px'
    };
    root.style.setProperty('--base-font-size', fontSizes[settings.fontSize]);

    // High contrast
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Reduced motion
    if (settings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    // Large buttons
    if (settings.largeButtons) {
      root.classList.add('large-buttons');
    } else {
      root.classList.remove('large-buttons');
    }
  };

  const updateSettings = (updates: Partial<AccessibilitySettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const resetToDefaults = () => {
    setSettings(defaultSettings);
  };

  const speak = (text: string) => {
    if (settings.voiceGuidance && 'speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      // Create new utterance
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8; // Slower rate for better comprehension
      utterance.pitch = 1;
      utterance.volume = 0.9;
      
      // Speak the text
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetToDefaults, speak }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

// Accessibility Settings Panel Component
export const AccessibilityPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, updateSettings, resetToDefaults } = useAccessibility();

  const fontSizeOptions = [
    { value: 'small', label: '📱 Small (16px)', description: 'Compact text for better screen space' },
    { value: 'medium', label: '📄 Medium (18px)', description: 'Standard readable size' },
    { value: 'large', label: '🔍 Large (22px)', description: 'Easier to read text' },
    { value: 'extra-large', label: '🔍+ Extra Large (26px)', description: 'Maximum readability' }
  ] as const;

  const languageOptions = [
    { value: 'en', label: '🇺🇸 English' },
    { value: 'es', label: '🇪🇸 Español' },
    { value: 'fr', label: '🇫🇷 Français' }
  ] as const;

  return (
    <div className="accessibility-panel-overlay">
      <div className="accessibility-panel">
        <div className="panel-header">
          <h2>⚙️ Accessibility Settings</h2>
          <button 
            className="btn btn-danger close-btn"
            onClick={onClose}
            aria-label="Close accessibility settings"
          >
            ✕
          </button>
        </div>

        <div className="panel-content">
          {/* Font Size Settings */}
          <div className="setting-group">
            <h3>🔤 Text Size</h3>
            <p className="setting-description">Choose the text size that's most comfortable for you</p>
            <div className="radio-group">
              {fontSizeOptions.map(option => (
                <label key={option.value} className="radio-option">
                  <input
                    type="radio"
                    name="fontSize"
                    value={option.value}
                    checked={settings.fontSize === option.value}
                    onChange={(e) => updateSettings({ fontSize: e.target.value as any })}
                  />
                  <span className="radio-label">
                    <strong>{option.label}</strong>
                    <small>{option.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Visual Settings */}
          <div className="setting-group">
            <h3>👀 Visual Options</h3>
            <div className="checkbox-group">
              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) => updateSettings({ highContrast: e.target.checked })}
                />
                <span className="checkbox-label">
                  <strong>🌓 High Contrast Mode</strong>
                  <small>Stronger colors for better visibility</small>
                </span>
              </label>

              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                />
                <span className="checkbox-label">
                  <strong>🎬 Reduce Motion</strong>
                  <small>Minimize animations and transitions</small>
                </span>
              </label>

              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={settings.largeButtons}
                  onChange={(e) => updateSettings({ largeButtons: e.target.checked })}
                />
                <span className="checkbox-label">
                  <strong>🔘 Large Buttons</strong>
                  <small>Bigger buttons for easier clicking</small>
                </span>
              </label>
            </div>
          </div>

          {/* Audio Settings */}
          <div className="setting-group">
            <h3>🔊 Audio & Voice</h3>
            <div className="checkbox-group">
              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={settings.audioFeedback}
                  onChange={(e) => updateSettings({ audioFeedback: e.target.checked })}
                />
                <span className="checkbox-label">
                  <strong>🔔 Audio Feedback</strong>
                  <small>Sound effects for button clicks and alerts</small>
                </span>
              </label>

              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={settings.voiceGuidance}
                  onChange={(e) => updateSettings({ voiceGuidance: e.target.checked })}
                />
                <span className="checkbox-label">
                  <strong>🗣️ Voice Guidance</strong>
                  <small>Spoken instructions and confirmations</small>
                </span>
              </label>
            </div>
          </div>

          {/* Language Settings */}
          <div className="setting-group">
            <h3>🌐 Language</h3>
            <div className="radio-group">
              {languageOptions.map(option => (
                <label key={option.value} className="radio-option">
                  <input
                    type="radio"
                    name="language"
                    value={option.value}
                    checked={settings.language === option.value}
                    onChange={(e) => updateSettings({ language: e.target.value as any })}
                  />
                  <span className="radio-label">
                    <strong>{option.label}</strong>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Help Settings */}
          <div className="setting-group">
            <h3>❓ Help & Guidance</h3>
            <div className="checkbox-group">
              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={settings.showHelp}
                  onChange={(e) => updateSettings({ showHelp: e.target.checked })}
                />
                <span className="checkbox-label">
                  <strong>💡 Show Help Tips</strong>
                  <small>Display helpful hints throughout the interface</small>
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="panel-actions">
          <button 
            className="btn btn-secondary"
            onClick={resetToDefaults}
          >
            🔄 Reset to Defaults
          </button>
          <button 
            className="btn btn-primary"
            onClick={onClose}
          >
            ✅ Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};