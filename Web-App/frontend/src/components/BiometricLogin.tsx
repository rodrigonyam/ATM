import React, { useState, useEffect, useRef } from 'react';
import { useATM } from '../context/ATMContext';
import '../styles/senior-friendly.css';

type BiometricType = 'fingerprint' | 'faceID' | 'voiceprint';

interface BiometricLoginProps {
  onSuccess: (customerId: string, customerName: string) => void;
  onCancel: () => void;
}

// Simulated biometric data for demo
const simulatedBiometricUsers = [
  { 
    customerId: 'CUST001', 
    name: 'John Smith', 
    fingerprint: 'fp_12345',
    faceID: 'face_12345',
    voiceprint: 'voice_12345'
  },
  { 
    customerId: 'CUST002', 
    name: 'Mary Johnson', 
    fingerprint: 'fp_67890',
    faceID: 'face_67890', 
    voiceprint: 'voice_67890'
  },
  { 
    customerId: 'CUST003', 
    name: 'Robert Wilson', 
    fingerprint: 'fp_54321',
    faceID: 'face_54321',
    voiceprint: 'voice_54321'
  }
];

export const BiometricLogin: React.FC<BiometricLoginProps> = ({ onSuccess, onCancel }) => {
  const [selectedType, setSelectedType] = useState<BiometricType>('fingerprint');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [instructions, setInstructions] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    updateInstructions();
  }, [selectedType]);

  const updateInstructions = () => {
    switch (selectedType) {
      case 'fingerprint':
        setInstructions('Place your finger on the scanner below and hold steady');
        break;
      case 'faceID':
        setInstructions('Look directly at the camera and remain still');
        break;
      case 'voiceprint':
        setInstructions('Say "My voice is my password" when prompted');
        break;
    }
  };

  const startScan = async () => {
    setIsScanning(true);
    setError('');
    setSuccess('');
    setScanProgress(0);

    try {
      if (selectedType === 'faceID') {
        await startCamera();
      }

      // Simulate scanning progress
      const interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            completeScan();
            return 100;
          }
          return prev + 10;
        });
      }, 200);

    } catch (err) {
      setError('Unable to access camera or microphone. Please check permissions.');
      setIsScanning(false);
    }
  };

  const startCamera = async () => {
    if (!videoRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240 },
        audio: false
      });
      videoRef.current.srcObject = stream;
    } catch (err) {
      // Fallback to simulated video for demo
      console.log('Camera not available, using simulation');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const completeScan = () => {
    // Simulate biometric recognition (80% success rate for demo)
    const isSuccessful = Math.random() > 0.2;
    
    if (isSuccessful) {
      // Randomly select a user for demo
      const user = simulatedBiometricUsers[Math.floor(Math.random() * simulatedBiometricUsers.length)];
      setSuccess(`✅ Identity verified! Welcome, ${user.name}`);
      
      setTimeout(() => {
        stopCamera();
        onSuccess(user.customerId, user.name);
      }, 2000);
    } else {
      setError(`❌ ${selectedType} not recognized. Please try again or use PIN login.`);
      setIsScanning(false);
      setScanProgress(0);
      stopCamera();
    }
  };

  const cancelScan = () => {
    setIsScanning(false);
    setScanProgress(0);
    setError('');
    setSuccess('');
    stopCamera();
  };

  return (
    <div className="biometric-login-container">
      <div className="biometric-header">
        <h2 className="page-title">🔐 Biometric Authentication</h2>
        <p className="subtitle">Secure login using your unique biological features</p>
      </div>

      {/* Biometric Type Selection */}
      {!isScanning && !success && (
        <div className="biometric-types">
          <h3>Choose Authentication Method:</h3>
          <div className="type-grid">
            <button
              className={`biometric-type-btn ${selectedType === 'fingerprint' ? 'selected' : ''}`}
              onClick={() => setSelectedType('fingerprint')}
            >
              <div className="type-icon">👆</div>
              <div className="type-name">Fingerprint</div>
              <div className="type-description">Touch sensor recognition</div>
            </button>

            <button
              className={`biometric-type-btn ${selectedType === 'faceID' ? 'selected' : ''}`}
              onClick={() => setSelectedType('faceID')}
            >
              <div className="type-icon">👤</div>
              <div className="type-name">Face ID</div>
              <div className="type-description">Facial recognition scan</div>
            </button>

            <button
              className={`biometric-type-btn ${selectedType === 'voiceprint' ? 'selected' : ''}`}
              onClick={() => setSelectedType('voiceprint')}
            >
              <div className="type-icon">🎙️</div>
              <div className="type-name">Voice Print</div>
              <div className="type-description">Voice recognition scan</div>
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="biometric-instructions">
        <h4>📝 Instructions:</h4>
        <p>{instructions}</p>
      </div>

      {/* Scanning Interface */}
      <div className="scanning-area">
        {selectedType === 'fingerprint' && (
          <div className="fingerprint-scanner">
            <div className={`scanner-pad ${isScanning ? 'scanning' : ''}`}>
              <div className="scanner-overlay">
                {isScanning ? (
                  <div className="scanning-animation">
                    <div className="scan-line"></div>
                  </div>
                ) : (
                  <div className="fingerprint-icon">👆</div>
                )}
              </div>
            </div>
          </div>
        )}

        {selectedType === 'faceID' && (
          <div className="face-scanner">
            <div className="camera-frame">
              <video
                ref={videoRef}
                autoPlay
                muted
                className="camera-video"
                style={{ display: isScanning ? 'block' : 'none' }}
              />
              {!isScanning && (
                <div className="camera-placeholder">
                  <div className="face-outline">👤</div>
                  <p>Camera will activate when scanning begins</p>
                </div>
              )}
              {isScanning && (
                <div className="face-scanning-overlay">
                  <div className="face-detection-box"></div>
                </div>
              )}
            </div>
          </div>
        )}

        {selectedType === 'voiceprint' && (
          <div className="voice-scanner">
            <div className={`microphone-area ${isScanning ? 'recording' : ''}`}>
              <div className="microphone-icon">🎙️</div>
              {isScanning && (
                <div className="audio-visualizer">
                  <div className="audio-bar"></div>
                  <div className="audio-bar"></div>
                  <div className="audio-bar"></div>
                  <div className="audio-bar"></div>
                  <div className="audio-bar"></div>
                </div>
              )}
            </div>
            {isScanning && (
              <div className="voice-prompt">
                <p><strong>Please say:</strong></p>
                <p className="voice-phrase">"My voice is my password"</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {isScanning && (
        <div className="scan-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${scanProgress}%` }}
            ></div>
          </div>
          <p>Scanning... {scanProgress}%</p>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="alert">
          {success}
        </div>
      )}

      {/* Action Buttons */}
      <div className="biometric-actions">
        {!isScanning && !success && (
          <>
            <button 
              className="btn btn-primary btn-large"
              onClick={startScan}
            >
              🔍 START SCAN
            </button>
            <button 
              className="btn btn-secondary btn-large"
              onClick={onCancel}
            >
              🔢 Use PIN Instead
            </button>
          </>
        )}

        {isScanning && (
          <button 
            className="btn btn-danger btn-large"
            onClick={cancelScan}
          >
            ❌ CANCEL SCAN
          </button>
        )}
      </div>

      {/* Demo Information */}
      <div className="biometric-demo-info">
        <h4>💡 Demo Mode Information:</h4>
        <ul>
          <li>🎯 80% success rate simulation for realistic testing</li>
          <li>👥 Randomly selects from 3 demo users on successful scan</li>
          <li>📱 Camera permissions may be requested for Face ID demo</li>
          <li>🔊 Microphone access may be requested for Voice Print demo</li>
          <li>🔒 All biometric data is simulated - no real data is stored</li>
        </ul>
      </div>
    </div>
  );
};