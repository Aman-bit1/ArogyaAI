import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Brand Panel */}
      <div className="hide-mobile" style={{
        width: '50%',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 4rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
          top: '-100px',
          right: '-100px',
        }} />
        <div style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
          bottom: '-80px',
          left: '-80px',
        }} />
        
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '440px' }}>
          <div className="flex items-center gap-3 mb-10">
            <Logo size={48} />
            <div>
              <h1 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 800 }}>ArogyaAI</h1>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Intelligent Healthcare</p>
            </div>
          </div>
          
          <h2 style={{ color: '#fff', fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem' }}>
            Your Health,<br/>Intelligently Assisted
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.0625rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            AI-powered health screening with clinical decision support. Get instant insights and doctor-ready reports.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', text: 'Multimodal Health Analysis' },
              { icon: 'M13 10V3L4 14h7v7l9-11h-7z', text: 'Instant Risk Triage' },
              { icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', text: 'Doctor-Ready Reports' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 16px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.1)',
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <svg style={{ width: 20, height: 20, color: '#93c5fd' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon}/>
                  </svg>
                </div>
                <span style={{ color: '#fff', fontWeight: 500, fontSize: '0.9375rem' }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: '#f8fafc',
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          {/* Mobile Logo */}
          <div className="hide-mobile-show" style={{ display: 'none', textAlign: 'center', marginBottom: '2rem' }}>
            <Logo size={48} />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.75rem' }}>ArogyaAI</h1>
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Welcome back</h2>
            <p className="text-muted">Sign in to your account</p>
          </div>

          {error && (
            <div className="alert alert-error mb-4">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="label">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="you@example.com"
              />
            </div>

            <div className="input-group">
              <div className="flex justify-between items-center" style={{ marginBottom: '6px' }}>
                <label className="label" style={{ marginBottom: 0 }}>Password</label>
                <a href="#" className="text-sm text-primary" style={{ fontWeight: 500 }}>Forgot?</a>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.9375rem' }}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                  Signing in...
                </>
              ) : 'Sign in'}
            </button>
          </form>

          <p className="text-sm text-center" style={{ marginTop: '1.25rem', color: 'var(--text-500)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create account</Link>
          </p>

          {/* Demo Credentials */}
          <div style={{
            marginTop: '1.5rem',
            padding: '14px',
            background: 'var(--border-light)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
          }}>
            <p className="text-xs text-muted mb-2" style={{ fontWeight: 500 }}>Demo credentials</p>
            <div className="flex items-center justify-between">
              <code className="text-xs" style={{ background: '#fff', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border)', color: 'var(--text-700)' }}>
                demo@arogyai.com / demo123
              </code>
              <button onClick={() => { setEmail('demo@arogyai.com'); setPassword('demo123'); }} className="btn btn-sm btn-secondary">
                Use
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
