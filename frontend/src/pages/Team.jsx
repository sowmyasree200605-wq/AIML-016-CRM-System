import React, { useEffect, useState } from 'react';
import axiosInstance from '../services/axiosInstance';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, Trash2, Loader2 } from 'lucide-react';

const Team = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user: currentUser } = useAuth();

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
    </div>
  );
};

export default Team;
