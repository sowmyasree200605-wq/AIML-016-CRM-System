import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  X, 
  Loader2,
  Users
} from 'lucide-react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [customerId, setCustomerId] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('LEAD');
  
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchCustomers = async () => {
    try {
      const response = await axiosInstance.get('/customers');
      setCustomers(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch customers list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCustomerId(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setStatus('LEAD');
    setShowModal(true);
  };

  const openEditModal = (cust) => {
    setIsEditMode(true);
    setCustomerId(cust.id);
    setFirstName(cust.firstName);
    setLastName(cust.lastName);
    setEmail(cust.email || '');
    setPhone(cust.phone || '');
    setCompany(cust.company || '');
    setStatus(cust.status);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await axiosInstance.delete(`/customers/${id}`);
        setCustomers(customers.filter(c => c.id !== id));
      } catch (err) {
        console.error(err);
        alert('Failed to delete customer.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { firstName, lastName, email, phone, company, status };

    try {
      if (isEditMode) {
        const response = await axiosInstance.put(`/customers/${customerId}`, payload);
        setCustomers(customers.map(c => c.id === customerId ? response.data : c));
      } else {
        const response = await axiosInstance.post('/customers', payload);
        setCustomers([...customers, response.data]);
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      alert('Error saving customer data. Verify details (emails must be unique).');
    }
  };

  const filteredCustomers = customers.filter(c => {
    const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
    const email = (c.email || '').toLowerCase();
    const company = (c.company || '').toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch = 
      fullName.includes(searchLower) || 
      email.includes(searchLower) || 
      company.includes(searchLower);

    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '10px' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        <span>Syncing customer portfolio...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Directory</h1>
          <p className="page-description">Manage company contacts, clients, and leads portfolio.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          <span>Add Customer</span>
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Filter Options Row */}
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
            placeholder="Search by name, email, or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="form-control filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="LEAD">Leads</option>
          <option value="CONTACT">Contacts</option>
          <option value="CUSTOMER">Customers</option>
          <option value="CHURNED">Churned</option>
        </select>
      </div>

      {/* Customers Data Table */}
      {filteredCustomers.length > 0 ? (
        <div className="table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Company</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Owner (Rep)</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(cust => (
                <tr key={cust.id}>
                  <td style={{ fontWeight: 600 }}>{cust.firstName} {cust.lastName}</td>
                  <td>{cust.company || '—'}</td>
                  <td>{cust.email || '—'}</td>
                  <td>{cust.phone || '—'}</td>
                  <td>
                    <span className={`badge badge-${cust.status.toLowerCase()}`}>
                      {cust.status.toLowerCase()}
                    </span>
                  </td>
                  <td>{cust.owner?.username || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button 
                        className="btn btn-secondary btn-sm btn-icon-only" 
                        title="View Timeline"
                        onClick={() => navigate(`/customers/${cust.id}`)}
                      >
                        <Eye size={14} />
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm btn-icon-only" 
                        title="Edit Customer"
                        onClick={() => openEditModal(cust)}
                      >
                        <Edit size={14} style={{ color: 'var(--color-accent)' }} />
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm btn-icon-only" 
                        title="Delete Customer"
                        onClick={() => handleDelete(cust.id)}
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
          <Users size={48} />
          <h4 className="empty-state-title">No customers found</h4>
          <p className="empty-state-desc">Try modifying search tags or add your first CRM customer record.</p>
          <button className="btn btn-primary btn-sm" onClick={openAddModal}>
            Create Customer Profile
          </button>
        </div>
      )}

      {/* Creation/Edit Form Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {isEditMode ? 'Modify Customer Profile' : 'Add New Customer'}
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
                    placeholder="John"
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
                    placeholder="Doe"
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
                  placeholder="john.doe@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. +1-555-0100"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Acme Corporation"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Lifecycle Status</label>
                <select
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="LEAD">Lead (Prospect)</option>
                  <option value="CONTACT">Contact (Reached)</option>
                  <option value="CUSTOMER">Customer (Active Contract)</option>
                  <option value="CHURNED">Churned (Inactive)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditMode ? 'Update Profile' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
