import React from 'react';
import { useResearchStore } from '../stores/researchStore';
import { TrendChart } from './TrendChart';
import { PaperCard } from './PaperCard';

export const HitlPanel: React.FC = () => {
  const { status, papers, pinnedIds, excludedIds, confirmPaperSelection } = useResearchStore();

  if (status !== 'hitl') return null;

  const activeCount = papers.length - excludedIds.size;

  return (
    <div className="mb-10 animate-fade-in-up">
      {/* Hero banner */}
      <div
        className="relative overflow-hidden rounded-2xl p-8 mb-8 text-center"
        style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(34, 211, 238, 0.08))',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          boxShadow: 'var(--shadow-glow-md)',
        }}
      >
        {/* Ambient dots */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-4 right-8 w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--accent-cyan)', opacity: 0.4 }} />
          <div className="absolute bottom-6 left-12 w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent-indigo)', opacity: 0.5, animationDelay: '1s' }} />
          <div className="absolute top-8 left-1/3 w-1 h-1 rounded-full animate-pulse" style={{ background: 'var(--accent-violet)', opacity: 0.3, animationDelay: '0.5s' }} />
        </div>

        <div className="relative">
          <div className="text-4xl mb-3">🔬</div>
          <h2 className="text-2xl font-bold text-white mb-2">Review Retrieved Papers</h2>
          <p className="text-sm max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            The research agents have fetched <strong className="text-white">{papers.length}</strong> papers.
            Review the publication trends, then pin crucial papers or exclude irrelevant ones before synthesis.
          </p>
        </div>

        {/* Stats bar */}
        <div className="flex items-center justify-center gap-6 mt-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: 'rgba(6, 8, 15, 0.4)' }}>
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--accent-emerald)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--accent-emerald)' }}>
              {pinnedIds.size} Pinned
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: 'rgba(6, 8, 15, 0.4)' }}>
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--accent-rose)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--accent-rose)' }}>
              {excludedIds.size} Excluded
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: 'rgba(6, 8, 15, 0.4)' }}>
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--accent-cyan)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--accent-cyan)' }}>
              {activeCount} Active
            </span>
          </div>
        </div>
      </div>

      {/* Trend chart */}
      <TrendChart />

      {/* Section header */}
      <div className="flex items-center justify-between mb-5 mt-8">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5" style={{ color: 'var(--accent-indigo)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Paper Selection
        </h3>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Click to pin or exclude papers
        </span>
      </div>

      {/* Paper grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children mb-10">
        {papers.map(paper => (
          <PaperCard key={paper.id} paper={paper} hitlMode={true} />
        ))}
      </div>

      {/* Sticky confirm button */}
      <div className="sticky bottom-8 flex justify-center z-30">
        <button
          id="confirm-synthesize-button"
          onClick={confirmPaperSelection}
          className="btn-primary text-base px-10 py-4 flex items-center gap-3 animate-pulse-glow"
          style={{ fontSize: '1rem' }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Confirm & Synthesize Report
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  );
};
