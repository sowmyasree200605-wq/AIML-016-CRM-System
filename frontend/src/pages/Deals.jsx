import React, { useEffect, useState } from 'react';
import axiosInstance from '../services/axiosInstance';
import { 
  Plus, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  IndianRupee, 
  Briefcase,
  Loader2 
} from 'lucide-react';

const STAGES = [
  'PROSPECTING',
  'QUALIFICATION',
  'PROPOSAL',
  'NEGOTIATION',
  'CLOSED_WON',
  'CLOSED_LOST'
];

const STAGE_LABELS = {
  PROSPECTING: 'Prospecting',
  QUALIFICATION: 'Qualification',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost'
};

const STAGE_PROBABILITIES = {
  PROSPECTING: 0.1,
  QUALIFICATION: 0.2,
  PROPOSAL: 0.5,
  NEGOTIATION: 0.75,
  CLOSED_WON: 1.0,
  CLOSED_LOST: 0.0
};

const Deals = () => {
  const [deals, setDeals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Drag and Drop State
  const [draggedOverCol, setDraggedOverCol] = useState(null);
  const [draggingDealId, setDraggingDealId] = useState(null);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [expectedCloseDate, setExpectedCloseDate] = useState('');
  const [stage, setStage] = useState('PROSPECTING');

  const fetchData = async () => {
    try {
      const dealsRes = await axiosInstance.get('/deals');
      setDeals(dealsRes.data);

      const custRes = await axiosInstance.get('/customers');
      setCustomers(custRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch sales pipeline details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    if (!customerId) {
      alert('Please select an associated customer.');
      return;
    }

    const payload = {
      title,
      value: parseFloat(value),
      stage,
      expectedCloseDate: expectedCloseDate ? `${expectedCloseDate}T00:00:00` : null
    };

    try {
      const response = await axiosInstance.post(`/deals/customer/${customerId}`, payload);
      setDeals([...deals, response.data]);
      setShowModal(false);
      // Reset
      setTitle('');
      setValue('');
      setCustomerId('');
      setExpectedCloseDate('');
      setStage('PROSPECTING');
    } catch (err) {
      console.error(err);
      alert('Failed to log new deal.');
    }
  };

  const handleMoveStage = async (dealId, currentStage, direction) => {
    const currentIndex = STAGES.indexOf(currentStage);
    let nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= STAGES.length) return;
    const nextStage = STAGES[nextIndex];

    try {
      const response = await axiosInstance.patch(`/deals/${dealId}/stage`, null, {
        params: { stage: nextStage }
      });
      setDeals(deals.map(d => d.id === dealId ? response.data : d));
    } catch (err) {
      console.error(err);
      alert('Failed to update deal stage.');
    }
  };

  const handleDeleteDeal = async (dealId) => {
    if (window.confirm('Delete this deal from pipeline?')) {
      try {
        await axiosInstance.delete(`/deals/${dealId}`);
        setDeals(deals.filter(d => d.id !== dealId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete deal.');
      }
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e, dealId) => {
    setDraggingDealId(dealId);
    e.dataTransfer.setData('text/plain', dealId);
  };

  const handleDragEnd = () => {
    setDraggingDealId(null);
    setDraggedOverCol(null);
  };

  const handleDragEnter = (e, stageName) => {
    e.preventDefault();
    setDraggedOverCol(stageName);
  };

  const handleDragLeave = () => {
    // Left empty, handled by column drag-over transitions
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    setDraggedOverCol(null);
    const dealIdStr = e.dataTransfer.getData('text/plain') || draggingDealId;
    if (!dealIdStr) return;
    const dealId = parseInt(dealIdStr, 10);

    const deal = deals.find(d => d.id === dealId);
    if (!deal || deal.stage === targetStage) return;

    try {
      const response = await axiosInstance.patch(`/deals/${dealId}/stage`, null, {
        params: { stage: targetStage }
      });
      setDeals(prevDeals => prevDeals.map(d => d.id === dealId ? response.data : d));
    } catch (err) {
      console.error(err);
      alert('Failed to update deal stage.');
    }
  };

  const getDealsForStage = (stageName) => {
    return deals.filter(d => d.stage === stageName);
  };

  const getStageTotalValue = (stageName) => {
    return deals
      .filter(d => d.stage === stageName)
      .reduce((sum, d) => sum + d.value, 0);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Compute Summary Metrics
  const totalPipelineValue = deals.reduce((sum, d) => sum + d.value, 0);

  const weightedPipelineValue = deals.reduce((sum, d) => {
    const prob = STAGE_PROBABILITIES[d.stage] || 0;
    return sum + (d.value * prob);
  }, 0);

  const activeDealsCount = deals.filter(d => d.stage !== 'CLOSED_WON' && d.stage !== 'CLOSED_LOST').length;

  const closedWonDeals = deals.filter(d => d.stage === 'CLOSED_WON');
  const closedLostDeals = deals.filter(d => d.stage === 'CLOSED_LOST');
  const totalClosedCount = closedWonDeals.length + closedLostDeals.length;
  const winRate = totalClosedCount > 0 
    ? Math.round((closedWonDeals.length / totalClosedCount) * 100) 
    : 0;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '10px' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        <span>Loading sales pipeline...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Pipeline</h1>
          <p className="page-description">Manage business opportunities, contract values, and stages.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          <span>New Deal Opportunity</span>
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* KPI Summary Cards */}
      <div className="metrics-bar">
        <div className="glass-card metric-card">
          <span className="metric-label">Total Pipeline</span>
          <span className="metric-value">{formatCurrency(totalPipelineValue)}</span>
        </div>
        <div className="glass-card metric-card">
          <span className="metric-label">Weighted Pipeline</span>
          <span className="metric-value" style={{ color: 'var(--color-accent)' }}>
            {formatCurrency(weightedPipelineValue)}
          </span>
        </div>
        <div className="glass-card metric-card">
          <span className="metric-label">Active Deals</span>
          <span className="metric-value">{activeDealsCount}</span>
        </div>
        <div className="glass-card metric-card">
          <span className="metric-label">Win Rate</span>
          <span className="metric-value" style={{ color: 'var(--color-success)' }}>
            {winRate}%
          </span>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="kanban-board">
        {STAGES.map(stageName => {
          const stageDeals = getDealsForStage(stageName);
          const totalVal = getStageTotalValue(stageName);

          return (
            <div 
              className={`kanban-column ${draggedOverCol === stageName ? 'drag-over' : ''}`}
              key={stageName}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={(e) => handleDragEnter(e, stageName)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, stageName)}
            >
              <div className="kanban-column-header">
                <span className="kanban-column-title">{STAGE_LABELS[stageName]}</span>
                <span className="kanban-column-count">{stageDeals.length}</span>
              </div>
              <div className="kanban-column-value">{formatCurrency(totalVal)}</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1, overflowY: 'auto' }}>
                {stageDeals.map(deal => (
                  <div 
                    className={`kanban-card ${draggingDealId === deal.id ? 'dragging' : ''}`} 
                    key={deal.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, deal.id)}
                    onDragEnd={handleDragEnd}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 className="kanban-card-title">{deal.title}</h4>
                      <button 
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                        onClick={() => handleDeleteDeal(deal.id)}
                        title="Delete Deal"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <div className="kanban-card-value">{formatCurrency(deal.value)}</div>
                    
                    <div className="kanban-card-meta">
                      <span className="kanban-card-company">
                        {deal.customer.firstName} {deal.customer.lastName} ({deal.customer.company || 'Indie'})
                      </span>
                    </div>

                    {/* Move controls */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}>
                      <button
                        className="btn btn-secondary btn-icon-only"
                        style={{ padding: '4px', borderRadius: '4px' }}
                        disabled={STAGES.indexOf(stageName) === 0}
                        onClick={() => handleMoveStage(deal.id, stageName, -1)}
                      >
                        <ChevronLeft size={12} />
                      </button>
                      <button
                        className="btn btn-secondary btn-icon-only"
                        style={{ padding: '4px', borderRadius: '4px' }}
                        disabled={STAGES.indexOf(stageName) === STAGES.length - 1}
                        onClick={() => handleMoveStage(deal.id, stageName, 1)}
                      >
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                ))}
                
                {stageDeals.length === 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--text-muted)', fontSize: '12px' }}>
                    No deals
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Deal Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h3 className="modal-title">New Deal Opportunity</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateDeal}>
              <div className="form-group">
                <label className="form-label">Deal Title</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Q3 Software Expansion"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Associate Customer</label>
                <select
                  className="form-control"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                >
                  <option value="">Select customer contact...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.company || 'No Company'})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Deal Value (₹)</label>
                  <div style={{ position: 'relative' }}>
                    <IndianRupee 
                      size={14} 
                      style={{ 
                        position: 'absolute', 
                        left: '12px', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: 'var(--text-muted)' 
                      }} 
                    />
                    <input
                      type="number"
                      className="form-control"
                      style={{ paddingLeft: '32px' }}
                      placeholder="5000"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Initial Stage</label>
                  <select
                    className="form-control"
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                  >
                    {STAGES.map(st => (
                      <option key={st} value={st}>{STAGE_LABELS[st]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Expected Close Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={expectedCloseDate}
                  onChange={(e) => setExpectedCloseDate(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Log Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deals;
