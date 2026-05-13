import React, { useState, useEffect } from 'react';
import { getAllUsers, changeUserRole, toggleUserStatus, deleteUser, getAllDocuments } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Users, FileText, ArrowLeft, Trash2, Shield } from 'lucide-react';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [tab, setTab] = useState('users');
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
    fetchDocuments();
  }, []);

  const fetchUsers = async () => {
    try { const res = await getAllUsers(); setUsers(res.data.users); }
    catch { toast.error('Failed to load users'); }
  };

  const fetchDocuments = async () => {
    try { const res = await getAllDocuments(); setDocuments(res.data.documents); }
    catch { toast.error('Failed to load documents'); }
  };

  const handleRoleChange = async (id, role) => {
    try { await changeUserRole(id, role); toast.success('Role updated!'); fetchUsers(); }
    catch { toast.error('Failed to update role'); }
  };

  const handleToggle = async (id) => {
    try { await toggleUserStatus(id); toast.success('Status updated!'); fetchUsers(); }
    catch { toast.error('Failed to update status'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await deleteUser(id); toast.success('User deleted!'); fetchUsers(); }
    catch { toast.error('Failed to delete user'); }
  };

  const statusColor = (status) => ({ verified: '#10b981', tampered: '#ef4444', pending: '#f59e0b' }[status]);

  return (
    <div style={styles.container}>
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <Shield size={28} color="#6366f1" />
          <span style={styles.navTitle}>Admin Panel</span>
        </div>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard')}><ArrowLeft size={16} /> Back to Dashboard</button>
      </nav>

      <div style={styles.main}>
        <div style={styles.stats}>
          <div style={styles.statCard}><Users size={32} color="#6366f1" /><div><div style={styles.statNum}>{users.length}</div><div style={styles.statLabel}>Total Users</div></div></div>
          <div style={styles.statCard}><FileText size={32} color="#10b981" /><div><div style={styles.statNum}>{documents.length}</div><div style={styles.statLabel}>Total Documents</div></div></div>
        </div>

        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(tab === 'users' ? styles.activeTab : {}) }} onClick={() => setTab('users')}><Users size={16} /> Users</button>
          <button style={{ ...styles.tab, ...(tab === 'documents' ? styles.activeTab : {}) }} onClick={() => setTab('documents')}><FileText size={16} /> Documents</button>
        </div>

        {tab === 'users' && (
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>Manage Users</h2>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeader}>
                  <th style={styles.th}>Username</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>2FA</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={styles.tableRow}>
                    <td style={styles.td}>{u.username}</td>
                    <td style={styles.td}>{u.email}</td>
                    <td style={styles.td}>
                      <select style={styles.select} value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)}>
                        <option value="user">User</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: u.isActive ? '#10b981' : '#ef4444' }}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: u.twoFactorEnabled ? '#6366f1' : '#9ca3af' }}>
                        {u.twoFactorEnabled ? 'On' : 'Off'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={{ ...styles.actionBtn, background: u.isActive ? '#f59e0b' : '#10b981' }} onClick={() => handleToggle(u.id)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button style={{ ...styles.actionBtn, background: '#ef4444' }} onClick={() => handleDelete(u.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'documents' && (
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>All Documents</h2>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeader}>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Size</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {documents.map(doc => (
                  <tr key={doc.id} style={styles.tableRow}>
                    <td style={styles.td}>{doc.originalName}</td>
                    <td style={styles.td}>{doc.mimeType}</td>
                    <td style={styles.td}>{(doc.size / 1024).toFixed(1)} KB</td>
                    <td style={styles.td}><span style={{ ...styles.badge, background: statusColor(doc.status) }}>{doc.status}</span></td>
                    <td style={styles.td}>{new Date(doc.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f3f4f6' },
  nav: { background: 'white', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  navLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  navTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1e1b4b' },
  backBtn: { display: 'flex', alignItems: 'center', gap: '6px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer' },
  main: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '24px' },
  statCard: { background: 'white', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  statNum: { fontSize: '32px', fontWeight: 'bold', color: '#1e1b4b' },
  statLabel: { color: '#6b7280', fontSize: '14px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: 'white', color: '#6b7280', fontWeight: 'bold' },
  activeTab: { background: '#6366f1', color: 'white' },
  card: { background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  sectionTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1e1b4b', marginBottom: '20px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { background: '#f9fafb' },
  th: { padding: '12px 16px', textAlign: 'left', fontWeight: 'bold', color: '#6b7280', fontSize: '13px', borderBottom: '2px solid #e5e7eb' },
  tableRow: { borderBottom: '1px solid #f3f4f6' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#374151' },
  badge: { color: 'white', borderRadius: '20px', padding: '4px 10px', fontSize: '12px', fontWeight: 'bold' },
  select: { border: '1px solid #e5e7eb', borderRadius: '6px', padding: '4px 8px', fontSize: '13px' },
  actionBtn: { color: 'white', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' },
};

export default AdminPanel;