import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setup2FA, verify2FA } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Shield } from 'lucide-react';

const Setup2FA = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState('');
  const [token, setToken] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSetup = async () => {
    setLoading(true);
    try {
      const res = await setup2FA();
      setQrCode(res.data.qrCode);
      setStep(2);
    } catch {
      toast.error('Failed to setup 2FA');
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    setLoading(true);
    try {
      await verify2FA({ token });
      toast.success('2FA enabled successfully!');
      // تحديث الـ user في الـ context
      setUser({ ...user, twoFactorEnabled: true });
      navigate('/dashboard');
    } catch {
      toast.error('Invalid code, try again');
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <Shield size={48} color="#6366f1" />
          <h1 style={styles.title}>Setup Two-Factor Authentication</h1>
          <p style={styles.subtitle}>Secure your account with 2FA</p>
        </div>

        {step === 1 && (
          <div style={styles.step}>
            <div style={styles.infoBox}>
              <p style={styles.infoText}>🔐 To access the dashboard, you must enable Two-Factor Authentication first.</p>
              <p style={styles.infoText}>You will need <strong>Google Authenticator</strong> or <strong>Authy</strong> app on your phone.</p>
            </div>
            <button style={styles.btn} onClick={handleSetup} disabled={loading}>
              {loading ? 'Generating...' : 'Generate QR Code'}
            </button>
          </div>
        )}

        {step === 2 && (
          <div style={styles.step}>
            <p style={styles.instruction}>1. Open Google Authenticator on your phone</p>
            <p style={styles.instruction}>2. Tap + and scan the QR code below</p>
            <div style={styles.qrContainer}>
              <img src={qrCode} alt="QR Code" style={styles.qr} />
            </div>
            <p style={styles.instruction}>3. Enter the 6-digit code from the app</p>
            <input
              style={styles.input}
              type="text"
              placeholder="000000"
              maxLength={6}
              value={token}
              onChange={e => setToken(e.target.value)}
            />
            <button style={styles.btn} onClick={handleVerify} disabled={loading || token.length !== 6}>
              {loading ? 'Verifying...' : 'Enable 2FA & Go to Dashboard'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea, #764ba2)' },
  card: { background: 'white', borderRadius: '20px', padding: '48px', width: '100%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  header: { textAlign: 'center', marginBottom: '32px' },
  title: { fontSize: '22px', fontWeight: 'bold', color: '#1e1b4b', margin: '16px 0 8px' },
  subtitle: { color: '#6b7280', fontSize: '14px' },
  step: { display: 'flex', flexDirection: 'column', gap: '16px' },
  infoBox: { background: '#f0f0ff', borderRadius: '12px', padding: '20px', border: '1px solid #c7d2fe' },
  infoText: { color: '#4338ca', fontSize: '14px', margin: '4px 0' },
  instruction: { color: '#374151', fontSize: '14px', margin: '4px 0' },
  qrContainer: { display: 'flex', justifyContent: 'center', margin: '16px 0' },
  qr: { width: '200px', height: '200px', border: '4px solid #6366f1', borderRadius: '12px' },
  input: { padding: '14px', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '24px', textAlign: 'center', letterSpacing: '8px', outline: 'none' },
  btn: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '10px', padding: '14px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
};

export default Setup2FA;