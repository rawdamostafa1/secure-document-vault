import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, loginWith2FA } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Lock, Mail, Shield } from 'lucide-react';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });

  const [twoFA, setTwoFA] = useState({
    required: false,
    userId: '',
    token: ''
  });

  const [loading, setLoading] = useState(false);

  const { setUser } = useAuth();
  const navigate = useNavigate();

  // ======================
  // LOGIN
  // ======================
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await login(form);

      if (res.data.twoFactorRequired) {
        setTwoFA({
          required: true,
          userId: res.data.userId,
          token: ''
        });

        toast.info('Enter your 2FA code');
      } else {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        toast.success('Login successful!');
        navigate('/dashboard');
      }

    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }

    setLoading(false);
  };

  // ======================
  // 2FA LOGIN
  // ======================
  const handle2FA = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await loginWith2FA({
        userId: twoFA.userId,
        token: twoFA.token
      });

      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);

      toast.success('Login successful!');
      navigate('/dashboard');

    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid 2FA code');
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        <div style={styles.header}>
          <Shield size={40} color="#6366f1" />
          <h1 style={styles.title}>Secure Document Vault</h1>
          <p style={styles.subtitle}>Sign in to your account</p>
        </div>

        {!twoFA.required ? (
          <form onSubmit={handleLogin} style={styles.form}>

            <div style={styles.inputGroup}>
              <Mail size={18} color="#6366f1" />
              <input
                style={styles.input}
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <Lock size={18} color="#6366f1" />
              <input
                style={styles.input}
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button style={styles.btn} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <a href="http://localhost:5000/api/auth/google" style={styles.googleBtn}>
              Login with Google
            </a>

            <a href="http://localhost:5000/api/auth/github" style={styles.githubBtn}>
              Login with GitHub
            </a>

            <p style={styles.link}>
              Don't have account? <Link to="/register">Register</Link>
            </p>

          </form>
        ) : (
          <form onSubmit={handle2FA} style={styles.form}>

            <p style={{ textAlign: 'center', color: '#6366f1' }}>
              Enter 2FA Code
            </p>

            <input
              style={styles.input}
              type="text"
              placeholder="6-digit code"
              value={twoFA.token}
              onChange={e => setTwoFA({ ...twoFA, token: e.target.value })}
              required
            />

            <button style={styles.btn} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>

          </form>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #667eea, #764ba2)'
  },
  card: {
    background: 'white',
    padding: '40px',
    borderRadius: '16px',
    width: '420px'
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  title: { fontSize: '22px', fontWeight: 'bold' },
  subtitle: { color: '#666' },

  form: { display: 'flex', flexDirection: 'column', gap: '15px' },

  inputGroup: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #ddd',
    padding: '10px',
    borderRadius: '8px',
    gap: '10px'
  },

  input: {
    border: 'none',
    outline: 'none',
    width: '100%'
  },

  btn: {
    padding: '12px',
    background: '#6366f1',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
  },

  googleBtn: {
    textAlign: 'center',
    padding: '10px',
    background: '#db4437',
    color: 'white',
    borderRadius: '8px',
    textDecoration: 'none'
  },

  githubBtn: {
    textAlign: 'center',
    padding: '10px',
    background: '#24292e',
    color: 'white',
    borderRadius: '8px',
    textDecoration: 'none'
  },

  link: {
    textAlign: 'center',
    fontSize: '14px'
  }
};

export default Login;