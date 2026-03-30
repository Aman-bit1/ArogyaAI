import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { jsPDF } from 'jspdf';
import Logo from '../components/Logo.jsx';

const Result = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await api.get(`/reports/${id}`);
        setReport(response.data.report);
      } catch (err) {
        setError('Failed to load report');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchReport();
  }, [id]);

  const getRiskBadge = (level) => {
    const map = { 'Emergency': 'badge-red', 'High': 'badge-orange', 'Moderate': 'badge-yellow', 'Low': 'badge-green' };
    return map[level] || '';
  };

  const getRiskColor = (level) => {
    const map = { 'Emergency': '#dc2626', 'High': '#ea580c', 'Moderate': '#a16207', 'Low': '#16a34a' };
    return map[level] || '#64748b';
  };

  const getRiskBg = (level) => {
    const map = { 'Emergency': '#fef2f2', 'High': '#fff7ed', 'Moderate': '#fefce8', 'Low': '#f0fdf4' };
    return map[level] || '#f8fafc';
  };

  const generatePDF = async () => {
    if (!report) return;
    setDownloading(true);
    try {
      const doc = new jsPDF();
      const w = doc.internal.pageSize.getWidth();
      
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, w, 35, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('ArogyaAI Health Report', w / 2, 18, { align: 'center' });
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(new Date(report.createdAt).toLocaleDateString(), w / 2, 28, { align: 'center' });
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      doc.text('Risk Level: ' + report.riskLevel, 14, 50);
      doc.text('Condition: ' + report.predictedCondition, 14, 60);
      doc.text('Confidence: ' + report.confidenceScore + '%', 14, 70);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Clinical Reasoning', 14, 85);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(report.clinicalReasoning, w - 28);
      doc.text(lines, 14, 93);
      
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text('This is AI-generated decision support, not a medical diagnosis.', w / 2, 280, { align: 'center' });
      doc.save(`ArogyaAI_Report_${report._id.slice(-6)}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card" style={{ textAlign: 'center', maxWidth: '400px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--danger-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <svg width="32" height="32" style={{ color: 'var(--danger)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
          </div>
          <h2 className="font-bold text-lg mb-2">Report Not Found</h2>
          <p className="text-sm text-muted mb-4">{error || 'Unable to load this report'}</p>
          <Link to="/" className="btn btn-primary btn-sm">Go to Dashboard</Link>
        </div>
      </div>
    );
  }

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
          <span className="logo-name">Analysis Result</span>
        </div>
        <button onClick={generatePDF} disabled={downloading} className="btn btn-primary btn-sm">
          {downloading ? 'Generating...' : (
            <>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              Download PDF
            </>
          )}
        </button>
      </header>

      <main className="main">
        {report.isEmergency && (
          <div className="alert alert-warning mb-4" style={{ background: 'var(--danger-50)', border: '1px solid #fecaca', color: 'var(--danger)' }}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
            <div>
              <strong>Emergency Alert</strong>
              <p className="text-sm" style={{ marginTop: '2px' }}>Please seek immediate medical attention.</p>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
          <div>
            {/* Summary Card */}
            <div className="card mb-4" style={{ background: getRiskBg(report.riskLevel), border: `1px solid ${getRiskColor(report.riskLevel)}20` }}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-sm text-muted mb-1">Risk Assessment</p>
                  <span className={`badge ${getRiskBadge(report.riskLevel)}`}>{report.riskLevel} Risk</span>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <p className="text-sm text-muted mb-1">Predicted Condition</p>
                  <p className="font-bold text-lg" style={{ color: 'var(--text-900)' }}>{report.predictedCondition}</p>
                </div>
                <div>
                  <p className="text-sm text-muted mb-1">Confidence Score</p>
                  <p className="font-bold text-lg" style={{ color: 'var(--primary)' }}>{report.confidenceScore}%</p>
                </div>
              </div>
            </div>

            {/* Clinical Reasoning */}
            <div className="card mb-4">
              <h3 className="font-bold mb-3">Clinical Reasoning</h3>
              <p className="text-sm" style={{ color: 'var(--text-700)', lineHeight: 1.7 }}>{report.clinicalReasoning}</p>
              <div className="divider" style={{ margin: '1rem 0' }}></div>
              <p className="text-sm text-muted mb-1">Recommended Specialist</p>
              <p className="font-semibold" style={{ color: 'var(--primary)' }}>{report.recommendedSpecialist}</p>
            </div>

            {/* Red Flags */}
            {report.redFlags && report.redFlags.length > 0 && (
              <div className="card mb-4" style={{ border: '1px solid #fecaca' }}>
                <h3 className="font-bold mb-3" style={{ color: 'var(--danger)' }}>Red Flags</h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {report.redFlags.map((flag, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--danger)' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--danger)', flexShrink: 0 }}></div>
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Symptoms */}
            <div className="card">
              <h3 className="font-bold mb-3">Your Reported Symptoms</h3>
              <div style={{ padding: '12px', background: 'var(--border-light)', borderRadius: 'var(--radius)', fontSize: '0.875rem', color: 'var(--text-700)', whiteSpace: 'pre-wrap' }}>
                {report.symptoms}
              </div>
            </div>
          </div>

          <div>
            {/* Next Steps */}
            <div className="card mb-4" style={{ background: 'var(--primary-50)', border: '1px solid var(--primary-100)' }}>
              <h3 className="font-bold mb-3" style={{ color: 'var(--primary)' }}>Next Steps</h3>
              {report.riskLevel === 'Emergency' && <p className="text-sm mb-3">Visit emergency room immediately or call 911.</p>}
              {report.riskLevel === 'High' && <p className="text-sm mb-3">Consult a doctor within 24 hours.</p>}
              {report.riskLevel === 'Moderate' && <p className="text-sm mb-3">Monitor symptoms, seek care if they worsen.</p>}
              {report.riskLevel === 'Low' && <p className="text-sm mb-3">No urgent action needed. See doctor if symptoms persist.</p>}
              <button 
                onClick={() => window.open(`https://www.google.com/maps/search/${encodeURIComponent(report.recommendedSpecialist + ' near me')}`, '_blank')}
                className="btn btn-secondary btn-sm" style={{ width: '100%' }}
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                Find {report.recommendedSpecialist} Near Me
              </button>
            </div>

            {/* Actions */}
            <div className="card mb-4">
              <h3 className="font-bold mb-3">Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button onClick={generatePDF} disabled={downloading} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                  Download PDF Report
                </button>
                <button onClick={() => navigate('/analysis/new')} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                  New Analysis
                </button>
                <button onClick={() => navigate('/')} className="btn btn-ghost btn-sm" style={{ width: '100%' }}>
                  Back to Dashboard
                </button>
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{ padding: '12px', background: 'var(--warning-50)', borderRadius: 'var(--radius)', border: '1px solid #fde68a' }}>
              <p className="text-xs" style={{ color: 'var(--warning)', lineHeight: 1.5 }}>
                <strong>Disclaimer:</strong> This report is AI-generated and provides decision support only. Not a medical diagnosis. Always consult qualified healthcare professionals.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Result;
