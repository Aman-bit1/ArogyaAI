import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/reports/stats');
        setStats(response.data.stats);
      } catch (err) {
        setError('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const getRiskBadge = (level) => {
    const map = { 'Emergency': 'badge-red', 'High': 'badge-orange', 'Moderate': 'badge-yellow', 'Low': 'badge-green' };
    return map[level] || '';
  };

  const getRiskDot = (level) => {
    const map = { 'Emergency': 'risk-dot-red', 'High': 'risk-dot-orange', 'Moderate': 'risk-dot-yellow', 'Low': 'risk-dot-green' };
    return map[level] || '';
  };

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="header">
        <div className="logo-wrap">
          <Logo size={34} />
          <span className="logo-name">ArogyaAI</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hide-mobile flex items-center gap-2" style={{ padding: '6px 12px', background: 'var(--border-light)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.75rem', fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--text-700)' }}>{user?.name}</span>
          </div>
          <button onClick={logout} className="btn btn-ghost">
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            <span className="hide-mobile">Logout</span>
          </button>
        </div>
      </header>

      <main className="main">
        {/* Welcome Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-muted">Here's your health overview</p>
          </div>
          <Link to="/analysis/new" className="btn btn-primary">
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
            </svg>
            New Analysis
          </Link>
        </div>

        {error && (
          <div className="alert alert-error mb-4">{error}</div>
        )}

        {/* Stats Grid */}
        <div className="grid-4 mb-8">
          <div className="stat-card">
            <div className="flex justify-between items-start mb-3">
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius)', background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" style={{ color: 'var(--primary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats?.totalReports || 0}</div>
            <div className="text-sm text-muted">Total Analyses</div>
          </div>

          <div className="stat-card">
            <div className="flex justify-between items-start mb-3">
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius)', background: 'var(--danger-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" style={{ color: 'var(--danger)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--danger)' }}>{stats?.emergencyCount || 0}</div>
            <div className="text-sm text-muted">Emergency Cases</div>
          </div>

          <div className="stat-card">
            <div className="flex justify-between items-start mb-3">
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius)', background: 'var(--warning-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" style={{ color: 'var(--warning)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--warning)' }}>{stats?.riskDistribution?.High || 0}</div>
            <div className="text-sm text-muted">High Risk Cases</div>
          </div>

          <div className="stat-card">
            <div className="flex justify-between items-start mb-3">
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius)', background: 'var(--accent-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" style={{ color: 'var(--accent)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>
              {stats?.recentReports?.[0] ? new Date(stats.recentReports[0].createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'None'}
            </div>
            <div className="text-sm text-muted">Last Analysis</div>
          </div>
        </div>

        {/* Recent Analyses */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Recent Analyses</h2>
            <Link to="/history" className="btn btn-sm btn-secondary">View All</Link>
          </div>

          {stats?.recentReports && stats.recentReports.length > 0 ? (
            <div>
              {stats.recentReports.map((report, i) => (
                <Link
                  key={report._id}
                  to={`/analysis/result/${report._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 0',
                    borderBottom: i < stats.recentReports.length - 1 ? '1px solid var(--border-light)' : 'none',
                    transition: 'background 0.15s',
                  }}
                  className="fade-in"
                >
                  <div className="flex items-center gap-3">
                    <div className={`risk-dot ${getRiskDot(report.riskLevel)}`}></div>
                    <div>
                      <div className="font-semibold" style={{ color: 'var(--text-900)' }}>{report.predictedCondition || 'Analysis'}</div>
                      <div className="text-xs text-muted">
                        {new Date(report.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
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
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <svg width="32" height="32" style={{ color: 'var(--primary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
              </div>
              <p className="font-semibold mb-2">No analyses yet</p>
              <p className="text-sm text-muted mb-4">Start your first health analysis</p>
              <Link to="/analysis/new" className="btn btn-primary btn-sm">Start Analysis</Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
