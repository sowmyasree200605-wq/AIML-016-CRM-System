import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  Calendar, 
  FileText, 
  MessageSquare,
  Loader2
} from 'lucide-react';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Logging State
  const [type, setType] = useState('CALL');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCustomerAndInteractions = async () => {
    try {
      const custRes = await axiosInstance.get(`/customers/${id}`);
      setCustomer(custRes.data);

      const interactRes = await axiosInstance.get(`/customers/${id}/interactions`);
      setInteractions(interactRes.data);
    } catch (err) {
      console.error(err);
      setError('Unable to fetch customer or communication history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerAndInteractions();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notes.trim()) return;

    setSubmitting(true);
    try {
      const response = await axiosInstance.post(`/customers/${id}/interactions`, { type, notes });
      setInteractions([response.data, ...interactions]);
      setNotes('');
    } catch (err) {
      console.error(err);
      alert('Failed to log interaction.');
    } finally {
      setSubmitting(false);
    }
  };

  const getMarkerIcon = (intType) => {
    switch (intType) {
      case 'CALL': return <Phone size={12} />;
      case 'EMAIL': return <Mail size={12} />;
      case 'MEETING': return <Calendar size={12} />;
      default: return <FileText size={12} />;
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '10px' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        <span>Syncing communication timeline...</span>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/customers')} style={{ marginBottom: '16px' }}>
          <ArrowLeft size={14} /> Back to Directory
        </button>
        <div className="alert alert-danger">{error || 'Customer profile not found.'}</div>
      </div>
    );
  }

  const initials = `${customer.firstName.charAt(0)}${customer.lastName.charAt(0)}`.toUpperCase();

  return (
    <div>
      <button 
        className="btn btn-secondary btn-sm" 
        onClick={() => navigate('/customers')} 
        style={{ marginBottom: '24px' }}
      >
        <ArrowLeft size={14} />
        <span>Back to Directory</span>
      </button>

      <div className="profile-grid">
        {/* Left Column: Customer Profile Card */}
        <div className="profile-sidebar">
          <div className="glass-card profile-avatar-card">
            <div className="profile-avatar">{initials}</div>
            <h2 className="profile-name">{customer.firstName} {customer.lastName}</h2>
            <span className="profile-company">{customer.company || 'Independent Contact'}</span>
            <span className={`badge badge-${customer.status.toLowerCase()}`}>
              {customer.status.toLowerCase()}
            </span>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Contact Information</h3>
            <div className="info-list">
              <div className="info-item">
                <span className="info-label">Email Address</span>
                <span className="info-value">{customer.email || 'No email registered'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Phone Number</span>
                <span className="info-value">{customer.phone || 'No phone registered'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Company Representative</span>
                <span className="info-value">{customer.owner?.username || 'Unassigned'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Created At</span>
                <span className="info-value">{new Date(customer.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interaction Logger & Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Logger Form */}
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Log New Interaction</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Interaction Type</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {['CALL', 'EMAIL', 'MEETING', 'NOTE'].map(mode => (
                    <label 
                      key={mode} 
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        padding: '8px 16px',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-sm)',
                        backgroundColor: type === mode ? 'var(--color-primary-glow)' : 'transparent',
                        borderColor: type === mode ? 'var(--color-primary)' : 'var(--border-color)',
                        color: type === mode ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontSize: '13px',
                        fontWeight: 500,
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <input 
                        type="radio" 
                        name="intType" 
                        value={mode} 
                        checked={type === mode}
                        onChange={() => setType(mode)}
                        style={{ display: 'none' }} 
                      />
                      {getMarkerIcon(mode)}
                      {mode}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notes & Summary</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  placeholder="Record call discussion details, follow-up scheduling, or customer feedback notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  <span>Log Interaction</span>
                </button>
              </div>
            </form>
          </div>

          {/* Timeline History */}
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Communication Log</h3>
            {interactions.length > 0 ? (
              <div className="timeline">
                {interactions.map(item => (
                  <div className="timeline-item" key={item.id}>
                    <div className={`timeline-marker ${item.type.toLowerCase()}`}></div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <span className="timeline-type">{item.type}</span>
                        <span className="timeline-date">{formatDate(item.date)}</span>
                      </div>
                      <p className="timeline-body">{item.notes}</p>
                      <div className="timeline-logged-by">
                        logged by <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{item.user?.username}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '32px' }}>
                <MessageSquare size={36} />
                <h4 className="empty-state-title">No communications logged</h4>
                <p className="empty-state-desc">Start building relationship history by logging calls, meetings, or emails above.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetails;
