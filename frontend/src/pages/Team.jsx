import React, { useEffect, useState } from 'react';
import axiosInstance from '../services/axiosInstance';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, Trash2, Loader2, Plus, X, User, Mail, Lock } from 'lucide-react';

const Team = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New user registration modal states
  const [showModal, setShowModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user: currentUser, register } = useAuth();

  const handleAddUser = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const result = await register(newUsername, newEmail, newPassword, newRole);
      if (result.success) {
        // Reset inputs and close modal
        setNewUsername('');
        setNewEmail('');
        setNewPassword('');
        setNewRole('user');
        setShowModal(false);
        // Reload users list
        fetchUsers();
      } else {
        setSubmitError(result.error);
      }
    } catch (err) {
      console.error(err);
      setSubmitError('An error occurred during registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/users');
      setUsers(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch team members list. Ensure you have administrator rights.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, currentRole) => {
    const nextRole = currentRole === 'ROLE_ADMIN' ? 'ROLE_USER' : 'ROLE_ADMIN';
    if (userId === currentUser.id) {
      alert('You cannot toggle your own administrative role.');
      return;
    }

    if (window.confirm(`Are you sure you want to change this member's role to ${nextRole}?`)) {
      try {
        const response = await axiosInstance.patch(`/users/${userId}/role`, null, {
          params: { role: nextRole }
        });
        setUsers(users.map(u => u.id === userId ? response.data : u));
      } catch (err) {
        console.error(err);
        alert('Failed to change user role.');
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser.id) {
      alert('You cannot delete your own administrative account.');
      return;
    }

    if (window.confirm('Delete this user? Warning: This will revoke login access.')) {
      try {
        await axiosInstance.delete(`/users/${userId}`);
        setUsers(users.filter(u => u.id !== userId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete user.');
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '10px' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        <span>Syncing representative listing...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Accounts</h1>
          <p className="page-description">Manage company representatives, roles, and console access permissions.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          <span>Add Representative</span>
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Users table list */}
      {users.length > 0 ? (
        <div className="table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email Address</th>
                <th>Access Level</th>
                <th>Registration Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ opacity: u.id === currentUser.id ? 0.8 : 1 }}>
                  <td style={{ fontWeight: 600 }}>
                    {u.username} {u.id === currentUser.id && ' (You)'}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'ROLE_ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                      {u.role === 'ROLE_ADMIN' ? 'Admin' : 'Sales Rep'}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        onClick={() => handleRoleChange(u.id, u.role)}
                        disabled={u.id === currentUser.id}
                        title="Toggle Admin/User Role"
                      >
                        {u.role === 'ROLE_ADMIN' ? <Shield size={12} /> : <ShieldAlert size={12} />}
                        <span>Toggle Role</span>
                      </button>
                      <button
                        className="btn btn-secondary btn-sm btn-icon-only"
                        onClick={() => handleDeleteUser(u.id)}
                        disabled={u.id === currentUser.id}
                        title="Revoke User Access"
                      >
                        <Trash2 size={12} style={{ color: u.id !== currentUser.id ? 'var(--color-danger)' : 'inherit' }} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <ShieldAlert size={48} />
          <h4 className="empty-state-title">No representatives listed</h4>
        </div>
      )}

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="glass-card modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Add Representative</h3>
              <button className="modal-close" onClick={() => {
                setShowModal(false);
                setSubmitError('');
              }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddUser}>
              {submitError && <div className="alert alert-danger" style={{ marginBottom: '16px' }}>{submitError}</div>}

              <div className="form-group">
                <label className="form-label">Username</label>
                <div style={{ position: 'relative' }}>
                  <User 
                    size={16} 
                    style={{ 
                      position: 'absolute', 
                      left: '14px', 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      color: 'var(--text-muted)' 
                    }} 
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '42px' }}
                    placeholder="e.g. salesrep"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail 
                    size={16} 
                    style={{ 
                      position: 'absolute', 
                      left: '14px', 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      color: 'var(--text-muted)' 
                    }} 
                  />
                  <input
                    type="email"
                    className="form-control"
                    style={{ paddingLeft: '42px' }}
                    placeholder="name@company.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock 
                    size={16} 
                    style={{ 
                      position: 'absolute', 
                      left: '14px', 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      color: 'var(--text-muted)' 
                    }} 
                  />
                  <input
                    type="password"
                    className="form-control"
                    style={{ paddingLeft: '42px' }}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Account Role</label>
                <div style={{ position: 'relative' }}>
                  <Shield 
                    size={16} 
                    style={{ 
                      position: 'absolute', 
                      left: '14px', 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      color: 'var(--text-muted)' 
                    }} 
                  />
                  <select
                    className="form-control"
                    style={{ paddingLeft: '42px' }}
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                  >
                    <option value="user">Sales Representative (User)</option>
                    <option value="admin">System Administrator (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions" style={{ marginTop: '24px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setShowModal(false);
                    setSubmitError('');
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Representative'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;
