import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWith2FA } from '../services/api';

const TwoFA = () => {
  const [token, setToken] = useState('');
  const navigate = useNavigate();

  // 👇 لازم يكون متخزن من صفحة login
  const tempToken = localStorage.getItem('tempToken');

  const handleVerify = async () => {
    try {
      const res = await loginWith2FA({
        tempToken,
        token
      });

      localStorage.setItem('token', res.data.token);

      // ❌ امسحي tempToken بعد النجاح
      localStorage.removeItem('tempToken');

      navigate('/dashboard');

    } catch (err) {
      alert(err.response?.data?.message || 'Invalid code');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>Enter 2FA Code</h2>

        <input
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="6-digit code"
          style={styles.input}
        />

        <button onClick={handleVerify} style={styles.btn}>
          Verify
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  card: {
    padding: '20px',
    borderRadius: '10px',
    background: '#fff',
    boxShadow: '0 0 10px rgba(0,0,0,0.1)'
  },
  input: {
    display: 'block',
    margin: '10px 0',
    padding: '10px',
    width: '100%'
  },
  btn: {
    padding: '10px',
    width: '100%',
    background: '#6366f1',
    color: 'white',
    border: 'none',
    cursor: 'pointer'
  }
};

export default TwoFA;