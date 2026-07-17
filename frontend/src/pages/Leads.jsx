import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  X, 
  Loader2,
  Target
} from 'lucide-react';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [leadId, setLeadId] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  
  const navigate = useNavigate();

  const fetchLeads = async () => {
    try {
      const response = await axiosInstance.get('/customers');
      // Filter only LEAD status
      const filteredLeads = response.data.filter(c => c.status === 'LEAD');
      setLeads(filteredLeads);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch leads portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setLeadId(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setShowModal(true);
  };

  const openEditModal = (lead) => {
    setIsEditMode(true);
    setLeadId(lead.id);
    setFirstName(lead.firstName);
    setLastName(lead.lastName);
    setEmail(lead.email || '');
    setPhone(lead.phone || '');
    setCompany(lead.company || '');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await axiosInstance.delete(`/customers/${id}`);
        setLeads(leads.filter(l => l.id !== id));
      } catch (err) {
        console.error(err);
        alert('Failed to delete lead.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { firstName, lastName, email, phone, company, status: 'LEAD' };

    try {
      if (isEditMode) {
        const response = await axiosInstance.put(`/customers/${leadId}`, payload);
        setLeads(leads.map(l => l.id === leadId ? response.data : l));
      } else {
        const response = await axiosInstance.post('/customers', payload);
        setLeads([...leads, response.data]);
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      alert('Error saving lead details.');
    }
  };

  const filteredLeads = leads.filter(l => {
    const fullName = `${l.firstName} ${l.lastName}`.toLowerCase();
    const emailLower = (l.email || '').toLowerCase();
    const companyLower = (l.company || '').toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    return fullName.includes(searchLower) || 
           emailLower.includes(searchLower) || 
           companyLower.includes(searchLower);
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '10px' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        <span>Syncing leads portfolio...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Active Leads</h1>
          <p className="page-description">Identify potential clients, qualifications, and pipeline prospects.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          <span>Add Lead</span>
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Filter Row */}
      <div className="filter-row">
        <div style={{ position: 'relative' }} className="search-input">
          <Search 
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
            placeholder="Search leads by name, email, or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Leads Table */}
      {filteredLeads.length > 0 ? (
        <div className="table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Company</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Owner (Rep)</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map(lead => (
                <tr key={lead.id}>
                  <td style={{ fontWeight: 600 }}>{lead.firstName} {lead.lastName}</td>
                  <td>{lead.company || '—'}</td>
                  <td>{lead.email || '—'}</td>
                  <td>{lead.phone || '—'}</td>
                  <td>{lead.owner?.username || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button 
                        className="btn btn-secondary btn-sm btn-icon-only" 
                        title="View Timeline"
                        onClick={() => navigate(`/customers/${lead.id}`)}
                      >
                        <Eye size={14} />
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm btn-icon-only" 
                        title="Edit Lead"
                        onClick={() => openEditModal(lead)}
                      >
                        <Edit size={14} style={{ color: 'var(--color-accent)' }} />
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm btn-icon-only" 
                        title="Delete Lead"
                        onClick={() => handleDelete(lead.id)}
                      >
                        <Trash2 size={14} style={{ color: 'var(--color-danger)' }} />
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
          <Target size={48} />
          <h4 className="empty-state-title">No leads found</h4>
          <p className="empty-state-desc">Try search terms or add a new lead to start qualify clients.</p>
          <button className="btn btn-primary btn-sm" onClick={openAddModal}>
            Create Lead Profile
          </button>
        </div>
      )}

      {/* Lead Form Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {isEditMode ? 'Modify Lead Profile' : 'Add New Lead'}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Jane"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Smith"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="jane.smith@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="+1-555-0199"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Acme Corp"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditMode ? 'Update Lead' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
