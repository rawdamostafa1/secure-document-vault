import React, { useState, useEffect } from 'react';
import { getDocuments, uploadDocument, deleteDocument, verifyDocument, downloadDocument, setup2FA, verify2FA } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Upload, Download, Trash2, Shield, LogOut, CheckCircle, User, Settings } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [twoFAToken, setTwoFAToken] = useState('');

  useEffect(() => { fetchDocuments(); }, []);

  const fetchDocuments = async () => {
    try {
      const res = await getDocuments();
      setDocuments(res.data.documents);
    } catch { toast.error('Failed to load documents'); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('document', file);
    setUploading(true);
    try {
      await uploadDocument(formData);
      toast.success('Document uploaded!');
      fetchDocuments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await deleteDocument(id);
      toast.success('Deleted!');
      fetchDocuments();
    } catch { toast.error('Delete failed'); }
  };

  const handleVerify = async (id) => {
    try {
      const res = await verifyDocument(id);
      toast[res.data.isIntact ? 'success' : 'error'](res.data.message);
      fetchDocuments();
    } catch { toast.error('Verification failed'); }
  };

  const handleDownload = async (id, name) => {
    try {
      const res = await downloadDocument(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
    } catch { toast.error('Download failed'); }
  };

  const handleSetup2FA = async () => {
    try {
      const res = await setup2FA();
      setQrCode(res.data.qrCode);
      setShow2FA(true);
    } catch { toast.error('Failed to setup 2FA'); }
  };

  const handleVerify2FA = async () => {
    try {
      await verify2FA({ token: twoFAToken });
      toast.success('2FA enabled!');
      setShow2FA(false);
    } catch { toast.error('Invalid code'); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statusColor = (status) => ({ verified: '#10b981', tampered: '#ef4444', pending: '#f59e0b' }[status] || '#6b7280');

  return (
    <div style={styles.container}>
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <Shield size={28} color="#6366f1" />
          <span style={styles.navTitle}>Secure Document Vault</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.userInfo}><User size={16} /> {user?.username} ({user?.role})</span>
          {user?.role === 'admin' && <button style={styles.adminBtn} onClick={() => navigate('/admin')}>Admin Panel</button>}
          {!user?.twoFactorEnabled && <button style={styles.setupBtn} onClick={handleSetup2FA}><Settings size={16} /> Setup 2FA</button>}
          <button style={styles.logoutBtn} onClick={handleLogout}><LogOut size={16} /> Logout</button>
        </div>
      </nav>

      <div style={styles.main}>
        <div style={styles.uploadCard}>
          <h2 style={styles.sectionTitle}>Upload Document</h2>
          <label style={styles.uploadLabel}>
            <Upload size={24} color="#6366f1" />
            <span>{uploading ? 'Uploading...' : 'Click to upload file'}</span>
            <input type="file" style={{ display: 'none' }} onChange={handleUpload} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt" />
          </label>
          <p style={styles.hint}>Supported: PDF, JPG, PNG, DOC, DOCX, TXT (max 10MB)</p>
        </div>

        {show2FA && (
          <div style={styles.twoFACard}>
            <h3>Scan QR Code with Google Authenticator</h3>
            <img src={qrCode} alt="QR Code" style={{ width: '200px' }} />
            <input style={styles.input} placeholder="Enter 6-digit code" value={twoFAToken} onChange={e => setTwoFAToken(e.target.value)} />
            <button style={styles.btn} onClick={handleVerify2FA}>Enable 2FA</button>
          </div>
        )}

        <div style={styles.docsSection}>
          <h2 style={styles.sectionTitle}>My Documents ({documents.length})</h2>
          {documents.length === 0 ? (
            <div style={styles.empty}>No documents yet. Upload your first document!</div>
          ) : (
            <div style={styles.grid}>
              {documents.map(doc => (
                <div key={doc.id} style={styles.docCard}>
                  <div style={styles.docHeader}>
                    <span style={styles.docName}>{doc.originalName}</span>
                    <span style={{ ...styles.badge, background: statusColor(doc.status) }}>{doc.status}</span>
                  </div>
                  <div style={styles.docMeta}>
                    <span>{(doc.size / 1024).toFixed(1)} KB</span>
                    <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={styles.docHash}>Hash: {doc.hash?.substring(0, 20)}...</div>
                  <div style={styles.docActions}>
                    <button style={styles.actionBtn} onClick={() => handleDownload(doc.id, doc.originalName)}><Download size={14} /> Download</button>
                    <button style={styles.verifyBtn} onClick={() => handleVerify(doc.id)}><CheckCircle size={14} /> Verify</button>
                    <button style={styles.deleteBtn} onClick={() => handleDelete(doc.id)}><Trash2 size={14} /> Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f3f4f6' },
  nav: { background: 'white', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  navLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  navTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1e1b4b' },
  navRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280', fontSize: '14px' },
  adminBtn: { background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontWeight: 'bold' },
  setupBtn: { display: 'flex', alignItems: 'center', gap: '6px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '6px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer' },
  main: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  uploadCard: { background: 'white', borderRadius: '16px', padding: '32px', marginBottom: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  sectionTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1e1b4b', marginBottom: '20px' },
  uploadLabel: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', border: '2px dashed #6366f1', borderRadius: '12px', padding: '40px', cursor: 'pointer', color: '#6366f1', fontWeight: 'bold' },
  hint: { textAlign: 'center', color: '#9ca3af', fontSize: '13px', marginTop: '10px' },
  twoFACard: { background: 'white', borderRadius: '16px', padding: '32px', marginBottom: '24px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  input: { display: 'block', width: '200px', margin: '16px auto', padding: '10px', border: '2px solid #e5e7eb', borderRadius: '8px', textAlign: 'center', fontSize: '18px' },
  btn: { background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '10px 24px', cursor: 'pointer', fontWeight: 'bold' },
  docsSection: { background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '40px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' },
  docCard: { border: '2px solid #e5e7eb', borderRadius: '12px', padding: '20px' },
  docHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  docName: { fontWeight: 'bold', color: '#1e1b4b', fontSize: '14px', wordBreak: 'break-all' },
  badge: { color: 'white', borderRadius: '20px', padding: '4px 10px', fontSize: '12px', fontWeight: 'bold' },
  docMeta: { display: 'flex', justifyContent: 'space-between', color: '#9ca3af', fontSize: '13px', marginBottom: '8px' },
  docHash: { fontSize: '11px', color: '#9ca3af', marginBottom: '12px', wordBreak: 'break-all' },
  docActions: { display: 'flex', gap: '8px' },
  actionBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '12px' },
  verifyBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '12px' },
  deleteBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '12px' },
};

export default Dashboard;