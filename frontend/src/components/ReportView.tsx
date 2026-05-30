import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useResearchStore } from '../stores/researchStore';

export const ReportView: React.FC = () => {
  const { report, status } = useResearchStore();
  const [copied, setCopied] = useState(false);

  if (!report || status !== 'done') return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `literature_review_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const wordCount = report.split(/\s+/).length;

  return (
    <div className="glass-card overflow-hidden mb-12 animate-fade-in-up" style={{ boxShadow: 'var(--shadow-glow-lg)' }}>
      <div className="px-6 py-4 flex items-center justify-between sticky top-0 z-10"
        style={{ background: 'rgba(6,8,15,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--gradient-success)' }}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Literature Review</h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{wordCount.toLocaleString()} words</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleCopy} className="p-2.5 rounded-lg transition-all text-xs font-medium flex items-center gap-1.5"
            style={{ background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(15,20,36,0.5)', color: copied ? 'var(--accent-emerald)' : 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
            {copied ? '✓ Copied' : '📋 Copy'}
          </button>
          <button onClick={handleDownload} className="p-2.5 rounded-lg transition-all text-xs font-medium flex items-center gap-1.5"
            style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--accent-indigo)', border: '1px solid rgba(99,102,241,0.2)' }}>
            📥 Download .md
          </button>
        </div>
      </div>
      <div className="p-8 md:p-10 report-prose">
        <ReactMarkdown>{report}</ReactMarkdown>
      </div>
    </div>
  );
};
