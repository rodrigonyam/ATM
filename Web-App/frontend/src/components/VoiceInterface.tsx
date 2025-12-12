import React, { useState, useEffect, useRef } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

interface VoiceCommand {
  command: string;
  pattern: RegExp;
  action: () => void;
  description: string;
}

interface VoiceInterfaceProps {
  onCommand?: (command: string) => void;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onCommand }) => {
  const { settings } = useAccessibility();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null);

  // Voice commands configuration
  const commands: VoiceCommand[] = [
    {
      command: 'login',
      pattern: /\b(login|log in|sign in)\b/i,
      action: () => handleVoiceCommand('navigate_login'),
      description: 'Navigate to login page'
    },
    {
      command: 'deposit',
      pattern: /\b(deposit|add money|put money)\b/i,
      action: () => handleVoiceCommand('action_deposit'),
      description: 'Start deposit process'
    },
    {
      command: 'withdraw',
      pattern: /\b(withdraw|get money|take money|cash)\b/i,
      action: () => handleVoiceCommand('action_withdraw'),
      description: 'Start withdrawal process'
    },
    {
      command: 'balance',
      pattern: /\b(balance|check balance|how much|account balance)\b/i,
      action: () => handleVoiceCommand('action_balance'),
      description: 'Check account balance'
    },
    {
      command: 'help',
      pattern: /\b(help|assistance|what can you do)\b/i,
      action: () => handleVoiceCommand('show_help'),
      description: 'Show help information'
    },
    {
      command: 'repeat',
      pattern: /\b(repeat|say again|what did you say)\b/i,
      action: () => handleVoiceCommand('repeat_last'),
      description: 'Repeat last message'
    },
    {
      command: 'cancel',
      pattern: /\b(cancel|stop|go back|never mind)\b/i,
      action: () => handleVoiceCommand('cancel'),
      description: 'Cancel current operation'
    }
  ];

  useEffect(() => {
    // Check if speech recognition is supported
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsSupported(true);
      initializeSpeechRecognition();
    }

    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      speechSynthesisRef.current = window.speechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    // Auto-speak when voice guidance is enabled
    if (settings.voiceGuidance && speechSynthesisRef.current) {
      speak('Voice guidance is now active. Say "help" to hear available commands.');
    }
  }, [settings.voiceGuidance]);

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      console.log('Voice recognition started');
    };

    recognition.onend = () => {
      setIsListening(false);
      console.log('Voice recognition stopped');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setTranscript(finalTranscript);
        processVoiceCommand(finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  };

  const processVoiceCommand = (transcript: string) => {
    console.log('Processing command:', transcript);
    
    for (const command of commands) {
      if (command.pattern.test(transcript)) {
        setLastCommand(command.command);
        command.action();
        speak(`Executing ${command.command} command`);
        return;
      }
    }

    // If no command matches, provide help
    speak('I didn\'t understand that command. Say "help" to hear available commands.');
  };

  const handleVoiceCommand = (action: string) => {
    if (onCommand) {
      onCommand(action);
    }
  };

  const speak = (text: string, priority: 'low' | 'high' = 'low') => {
    if (!settings.voiceGuidance || !speechSynthesisRef.current) return;

    // Stop current speech if high priority
    if (priority === 'high' && speechSynthesisRef.current.speaking) {
      speechSynthesisRef.current.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower for seniors
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    // Use a clear, pleasant voice if available
    const voices = speechSynthesisRef.current.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || 
      voice.name.includes('Microsoft') ||
      voice.name.includes('Enhanced')
    );
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    speechSynthesisRef.current.speak(utterance);
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
      speak('Listening for your command');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      speak('Voice recognition stopped');
    }
  };

  const speakHelp = () => {
    const helpText = `Available voice commands: ${commands.map(cmd => cmd.command).join(', ')}. You can also say cancel to stop any operation.`;
    speak(helpText, 'high');
  };

  // Public methods for external components to use
  const voiceInterface = {
    speak,
    speakBalance: (balance: number) => {
      speak(`Your account balance is ${balance} dollars`, 'high');
    },
    speakTransaction: (type: string, amount: number, newBalance: number) => {
      speak(`${type} of ${amount} dollars completed. Your new balance is ${newBalance} dollars`, 'high');
    },
    speakError: (error: string) => {
      speak(`Error: ${error}`, 'high');
    },
    speakWelcome: (name: string) => {
      speak(`Welcome ${name}! Voice guidance is active. Say help for available commands.`, 'high');
    }
  };

  // Expose voice interface methods to parent components
  useEffect(() => {
    if (settings.voiceGuidance && (window as any).atmVoiceInterface !== voiceInterface) {
      (window as any).atmVoiceInterface = voiceInterface;
    }
  }, [settings.voiceGuidance]);

  if (!settings.voiceGuidance && !settings.audioFeedback) {
    return null;
  }

  return (
    <div className="voice-interface">
      {settings.voiceGuidance && (
        <div className="voice-controls">
          <div className="voice-status">
            {isSupported ? (
              <div className={`voice-indicator ${isListening ? 'listening' : 'idle'}`}>
                <div className="voice-icon">
                  {isListening ? '🎙️' : '🔇'}
                </div>
                <div className="voice-status-text">
                  {isListening ? 'Listening...' : 'Voice Ready'}
                </div>
              </div>
            ) : (
              <div className="voice-unsupported">
                <div className="voice-icon">❌</div>
                <div className="voice-status-text">Voice Not Supported</div>
              </div>
            )}
          </div>

          {isSupported && (
            <div className="voice-actions">
              <button
                className={`btn btn-secondary voice-btn ${isListening ? 'listening' : ''}`}
                onClick={isListening ? stopListening : startListening}
                aria-label={isListening ? 'Stop voice recognition' : 'Start voice recognition'}
              >
                {isListening ? (
                  <>🛑 STOP LISTENING</>
                ) : (
                  <>🎤 START LISTENING</>
                )}
              </button>
              
              <button
                className="btn btn-secondary voice-btn"
                onClick={speakHelp}
                aria-label="Hear available voice commands"
              >
                ❓ VOICE HELP
              </button>
            </div>
          )}

          {transcript && (
            <div className="voice-transcript">
              <strong>You said:</strong> "{transcript}"
            </div>
          )}

          {lastCommand && (
            <div className="voice-last-command">
              <strong>Last command:</strong> {lastCommand}
            </div>
          )}

          <div className="voice-commands-help">
            <h4>💬 Voice Commands:</h4>
            <div className="commands-grid">
              {commands.map((cmd, index) => (
                <div key={index} className="command-item">
                  <strong>"{cmd.command}"</strong>
                  <span>{cmd.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Audio feedback indicator */}
      {settings.audioFeedback && (
        <div className="audio-feedback-indicator">
          <div className="audio-icon">🔊</div>
          <span>Audio feedback enabled</span>
        </div>
      )}
    </div>
  );
};

// Hook for components to use voice interface
export const useVoiceInterface = () => {
  const { settings } = useAccessibility();

  const speak = (text: string, priority: 'low' | 'high' = 'low') => {
    if (settings.voiceGuidance && (window as any).atmVoiceInterface) {
      (window as any).atmVoiceInterface.speak(text, priority);
    }
  };

  const speakBalance = (balance: number) => {
    if (settings.voiceGuidance && (window as any).atmVoiceInterface) {
      (window as any).atmVoiceInterface.speakBalance(balance);
    }
  };

  const speakTransaction = (type: string, amount: number, newBalance: number) => {
    if (settings.voiceGuidance && (window as any).atmVoiceInterface) {
      (window as any).atmVoiceInterface.speakTransaction(type, amount, newBalance);
    }
  };

  const speakError = (error: string) => {
    if (settings.voiceGuidance && (window as any).atmVoiceInterface) {
      (window as any).atmVoiceInterface.speakError(error);
    }
  };

  const speakWelcome = (name: string) => {
    if (settings.voiceGuidance && (window as any).atmVoiceInterface) {
      (window as any).atmVoiceInterface.speakWelcome(name);
    }
  };

  return {
    speak,
    speakBalance,
    speakTransaction,
    speakError,
    speakWelcome,
    isVoiceEnabled: settings.voiceGuidance
  };
};