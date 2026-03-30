import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import Logo from '../components/Logo.jsx';

const History = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get('/reports');
        setReports(response.data.reports);
      } catch (err) {
        setError('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const getRiskBadge = (level) => {
    const map = { 'Emergency': 'badge-red', 'High': 'badge-orange', 'Moderate': 'badge-yellow', 'Low': 'badge-green' };
    return map[level] || '';
  };

  const getRiskDot = (level) => {
    const map = { 'Emergency': 'risk-dot-red', 'High': 'risk-dot-orange', 'Moderate': 'risk-dot-yellow', 'Low': 'risk-dot-green' };
    return map[level] || '';
  };

  const filteredReports = filter === 'all' ? reports : reports.filter(r => r.riskLevel === filter);

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="header">
        <div className="logo-wrap">
          <Link to="/" className="btn btn-ghost" style={{ marginRight: '4px' }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </Link>
          <Logo size={34} />
          <span className="logo-name">History</span>
        </div>
        <Link to="/analysis/new" className="btn btn-primary btn-sm">
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
          </svg>
          New Analysis
        </Link>
      </header>

      <main className="main">
        {error && <div className="alert alert-error mb-4">{error}</div>}

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>All Analyses</h2>
              <p className="text-sm text-muted">{reports.length} total</p>
            </div>
            <div className="flex gap-2">
              {['all', 'Emergency', 'High', 'Moderate', 'Low'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ textTransform: 'capitalize' }}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <p className="text-muted mb-4">No analyses found</p>
              <Link to="/analysis/new" className="btn btn-primary btn-sm">Start Analysis</Link>
            </div>
          ) : (
            <div>
              {filteredReports.map((report, i) => (
                <Link
                  key={report._id}
                  to={`/analysis/result/${report._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 0',
                    borderBottom: i < filteredReports.length - 1 ? '1px solid var(--border-light)' : 'none',
                  }}
                  className="fade-in"
                >
                  <div className="flex items-center gap-3">
                    <div className={`risk-dot ${getRiskDot(report.riskLevel)}`}></div>
                    <div>
                      <div className="font-semibold">{report.predictedCondition || 'Analysis'}</div>
                      <div className="text-xs text-muted">
                        {new Date(report.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${getRiskBadge(report.riskLevel)}`}>{report.riskLevel}</span>
                    <div style={{ textAlign: 'right', minWidth: '60px' }}>
                      <div className="font-bold text-sm" style={{ color: 'var(--primary)' }}>{report.confidenceScore || 0}%</div>
                      <div className="text-xs text-muted">confidence</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default History;
