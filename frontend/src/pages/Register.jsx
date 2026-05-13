import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';
import { toast } from 'react-toastify';
import { Shield, User, Mail, Lock } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Registered successfully!');
      navigate('/login');
    } catch (err) {
  console.log(err.response?.data); // مهم جدًا
  alert(err.response?.data?.message || 'Registration failed');
}
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <Shield size={40} color="#6366f1" />
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Join Secure Document Vault</p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <User size={18} color="#6366f1" />
            <input style={styles.input} type="text" placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
          </div>
          <div style={styles.inputGroup}>
            <Mail size={18} color="#6366f1" />
            <input style={styles.input} type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={styles.inputGroup}>
            <Lock size={18} color="#6366f1" />
            <input style={styles.input} type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <p style={styles.hint}>Password must have: 8+ chars, uppercase, lowercase, number, special char</p>
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
          <p style={styles.link}>Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  card: { background: 'white', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  header: { textAlign: 'center', marginBottom: '30px' },
  title: { fontSize: '24px', fontWeight: 'bold', color: '#1e1b4b', margin: '10px 0 5px' },
  subtitle: { color: '#6b7280', fontSize: '14px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  inputGroup: { display: 'flex', alignItems: 'center', border: '2px solid #e5e7eb', borderRadius: '10px', padding: '12px', gap: '10px' },
  input: { border: 'none', outline: 'none', width: '100%', fontSize: '15px' },
  hint: { fontSize: '12px', color: '#9ca3af' },
  btn: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '10px', padding: '14px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  link: { textAlign: 'center', color: '#6b7280', fontSize: '14px' }
};

export default Register;