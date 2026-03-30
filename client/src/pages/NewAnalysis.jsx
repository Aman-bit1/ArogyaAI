import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import Logo from '../components/Logo.jsx';

const NewAnalysis = () => {
  const [symptoms, setSymptoms] = useState('');
  const [prescriptionText, setPrescriptionText] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!symptoms.trim() || symptoms.trim().length < 10) {
      setError('Please describe your symptoms in at least 10 characters');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('symptoms', symptoms);
      if (prescriptionText.trim()) formData.append('prescriptionText', prescriptionText);
      if (prescriptionFile) formData.append('prescription', prescriptionFile);
      const response = await api.post('/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/analysis/result/${response.data.report.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="header">
        <div className="logo-wrap">
          <button onClick={() => navigate('/')} className="btn btn-ghost" style={{ marginRight: '4px' }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <Logo size={34} />
          <span className="logo-name">New Analysis</span>
        </div>
      </header>

      <main className="main">
        {error && <div className="alert alert-error mb-4">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
            <div>
              <div className="card mb-4">
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Describe Your Symptoms</h3>
                <textarea
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="input"
                  rows={6}
                  placeholder="Describe your symptoms in detail. Example: I've had a persistent headache for 2 days with mild fever (100.5°F)..."
                  style={{ resize: 'vertical' }}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-muted">{symptoms.length} characters</span>
                  <div className="flex gap-2">
                    {['Headache', 'Fever', 'Cough', 'Fatigue'].map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSymptoms(symptoms + (symptoms ? ', ' : '') + t)}
                        className="btn btn-ghost btn-sm"
                        style={{ fontSize: '0.75rem', padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-2xl)' }}
                      >
                        + {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card mb-4">
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>Medical History <span className="text-muted font-medium text-sm">(Optional)</span></h3>
                <textarea
                  value={prescriptionText}
                  onChange={(e) => setPrescriptionText(e.target.value)}
                  className="input"
                  rows={3}
                  placeholder="Current medications, allergies, previous conditions..."
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="card">
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Upload Prescription <span className="text-muted font-medium text-sm">(Optional)</span></h3>
                <div
                  style={{
                    border: '2px dashed var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                    background: prescriptionFile ? 'var(--accent-50)' : 'transparent',
                    borderColor: prescriptionFile ? 'var(--accent-light)' : 'var(--border)',
                  }}
                  onClick={() => document.getElementById('rx-upload').click()}
                >
                  <input
                    type="file"
                    id="rx-upload"
                    accept="image/jpeg,image/jpg,image/png,application/pdf"
                    onChange={(e) => e.target.files?.[0] && setPrescriptionFile(e.target.files[0])}
                    style={{ display: 'none' }}
                  />
                  {prescriptionFile ? (
                    <div>
                      <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.5rem' }}>
                        <svg width="24" height="24" style={{ color: '#fff' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                        </svg>
                      </div>
                      <p className="font-semibold text-sm" style={{ color: 'var(--accent-dark)' }}>{prescriptionFile.name}</p>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setPrescriptionFile(null); }} className="text-xs text-muted mt-1">Remove</button>
                    </div>
                  ) : (
                    <div>
                      <svg width="32" height="32" style={{ color: 'var(--text-400)', margin: '0 auto 0.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                      </svg>
                      <p className="text-sm font-medium text-muted">Click to upload PDF or image</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="card mb-4" style={{ background: 'var(--primary-50)', border: '1px solid var(--primary-100)' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary)' }}>
                  Tips for Better Results
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {['Be specific about duration', 'Include pain location', 'Mention triggers or patterns', 'Note severity levels'].map((tip, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-700)' }}>
                      <svg width="16" height="16" style={{ color: 'var(--primary)', flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card mb-4" style={{ background: 'var(--accent-50)', border: '1px solid #a7f3d0' }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--accent-dark)' }}>Good Example</h3>
                <p className="text-sm" style={{ color: 'var(--accent-dark)', lineHeight: 1.6 }}>
                  "Sharp chest pain on left side for 2 hours, worsens when breathing deeply, radiates to left arm..."
                </p>
              </div>

              <div className="card" style={{ background: 'var(--danger-50)', border: '1px solid #fecaca' }}>
                <div className="flex items-start gap-3">
                  <svg width="20" height="20" style={{ color: 'var(--danger)', flexShrink: 0, marginTop: '2px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                  </svg>
                  <p className="text-sm" style={{ color: 'var(--danger)' }}>
                    This tool provides decision support only. Always consult a healthcare professional.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mt-6 pt-4 divider">
            <button type="button" onClick={() => navigate('/')} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px 24px' }}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
                  </svg>
                  Analyze Symptoms
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default NewAnalysis;
