import React from 'react';
import type { Paper } from '../api/types';
import { useResearchStore } from '../stores/researchStore';

export const PaperCard: React.FC<{ paper: Paper; hitlMode: boolean }> = ({ paper, hitlMode }) => {
  const { pinnedIds, excludedIds, togglePin, toggleExclude } = useResearchStore();
  const isPinned = pinnedIds.has(paper.id);
  const isExcluded = excludedIds.has(paper.id);

  const cardStyle: React.CSSProperties = {
    background: 'var(--bg-card)',
    border: isPinned
      ? '1px solid rgba(16, 185, 129, 0.5)'
      : isExcluded
        ? '1px dashed rgba(244, 63, 94, 0.3)'
        : '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    opacity: isExcluded ? 0.4 : 1,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: isPinned ? '0 0 20px -4px rgba(16, 185, 129, 0.2)' : 'var(--shadow-card)',
  };

  return (
    <div
      className="p-5 flex flex-col glass-card-hover animate-scale-in"
      style={cardStyle}
    >
      {/* Title */}
      <a
        href={paper.pdf_url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-base font-semibold leading-snug mb-2 hover:underline transition-colors"
        style={{ color: 'var(--accent-cyan)' }}
      >
        {paper.title}
      </a>

      {/* Authors */}
      <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
        {paper.authors.slice(0, 3).join(', ')}
        {paper.authors.length > 3 && ' et al.'}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span
          className="px-2.5 py-1 text-xs font-medium rounded-full"
          style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-indigo)', border: '1px solid rgba(99, 102, 241, 0.2)' }}
        >
          {paper.published.substring(0, 4)}
        </span>
        <span
          className="px-2.5 py-1 text-xs font-medium rounded-full"
          style={{ background: 'rgba(34, 211, 238, 0.08)', color: 'var(--accent-cyan)', border: '1px solid rgba(34, 211, 238, 0.2)' }}
        >
          {paper.primary_category}
        </span>
      </div>

      {/* Abstract */}
      <p
        className="text-sm leading-relaxed mb-4 flex-1"
        style={{
          color: 'var(--text-secondary)',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {paper.abstract}
      </p>

      {/* HITL actions */}
      {hitlMode && (
        <div className="flex gap-2 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <button
            onClick={() => togglePin(paper.id)}
            className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5"
            style={{
              background: isPinned ? 'rgba(16, 185, 129, 0.2)' : 'rgba(15, 20, 36, 0.5)',
              color: isPinned ? 'var(--accent-emerald)' : 'var(--text-muted)',
              border: isPinned ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-subtle)',
            }}
          >
            <svg className="w-3.5 h-3.5" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
            {isPinned ? 'Pinned' : 'Pin'}
          </button>
          <button
            onClick={() => toggleExclude(paper.id)}
            className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5"
            style={{
              background: isExcluded ? 'rgba(244, 63, 94, 0.15)' : 'rgba(15, 20, 36, 0.5)',
              color: isExcluded ? 'var(--accent-rose)' : 'var(--text-muted)',
              border: isExcluded ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid var(--border-subtle)',
            }}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            {isExcluded ? 'Excluded' : 'Exclude'}
          </button>
        </div>
      )}
    </div>
  );
};
