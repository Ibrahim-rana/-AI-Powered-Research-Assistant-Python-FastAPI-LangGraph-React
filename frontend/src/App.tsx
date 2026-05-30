import React from 'react';
import { SearchBar } from './components/SearchBar';
import { StreamPanel } from './components/StreamPanel';
import { HitlPanel } from './components/HitlPanel';
import { PaperGrid } from './components/PaperGrid';
import { ReportView } from './components/ReportView';
import { useResearchStore } from './stores/researchStore';

function App() {
  const { status } = useResearchStore();

  return (
    <div className="min-h-screen relative" style={{ background: 'var(--bg-primary)' }}>
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-[40%] -left-[20%] w-[80vw] h-[80vw] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-[30%] -right-[15%] w-[60vw] h-[60vw] rounded-full opacity-[0.02]"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
        />
      </div>

      {/* Header */}
      <header className="relative border-b" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-secondary)' }}>
        <div className="max-w-6xl mx-auto px-6 pt-10 pb-8">
          <div className="flex items-center gap-4 mb-3">
            {/* Logo icon */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 animate-float"
              style={{ background: 'var(--gradient-primary)', boxShadow: 'var(--shadow-glow-md)' }}
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight gradient-text">
                ArXiv Research Assistant
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                Multi-agent AI orchestration for academic literature discovery & synthesis
              </p>
            </div>
          </div>

          {/* Status indicator */}
          {status !== 'idle' && (
            <div className="mt-4 flex items-center gap-2 animate-fade-in">
              <div
                className="status-badge"
                style={{
                  background: status === 'error'
                    ? 'rgba(244, 63, 94, 0.15)'
                    : status === 'done'
                      ? 'rgba(16, 185, 129, 0.15)'
                      : 'rgba(99, 102, 241, 0.15)',
                  color: status === 'error'
                    ? 'var(--accent-rose)'
                    : status === 'done'
                      ? 'var(--accent-emerald)'
                      : 'var(--accent-cyan)',
                  border: `1px solid ${
                    status === 'error'
                      ? 'rgba(244, 63, 94, 0.3)'
                      : status === 'done'
                        ? 'rgba(16, 185, 129, 0.3)'
                        : 'rgba(99, 102, 241, 0.3)'
                  }`
                }}
              >
                {(status === 'running' || status === 'synthesizing') && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
                  </span>
                )}
                {status === 'running' && 'Agents Working'}
                {status === 'hitl' && 'Awaiting Your Review'}
                {status === 'synthesizing' && 'Synthesizing Report'}
                {status === 'done' && 'Complete'}
                {status === 'error' && 'Error Occurred'}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="relative max-w-6xl mx-auto px-6 py-8 pb-24">
        <SearchBar />
        <StreamPanel />
        <HitlPanel />
        <PaperGrid />
        <ReportView />
      </main>

      {/* Footer */}
      <footer className="relative border-t py-8 text-center" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Powered by LangGraph · Azure OpenAI · ChromaDB · ArXiv API
        </p>
      </footer>
    </div>
  );
}

export default App;
