import React from 'react';
import { PaperCard } from './PaperCard';
import { useResearchStore } from '../stores/researchStore';

export const PaperGrid: React.FC = () => {
  const { papers, status } = useResearchStore();

  if (papers.length === 0 || status === 'hitl') return null;

  return (
    <div className="mb-10 animate-fade-in-up">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5" style={{ color: 'var(--accent-indigo)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Referenced Papers
          <span className="text-xs px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--accent-cyan)' }}>
            {papers.length}
          </span>
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
        {papers.map(paper => (
          <PaperCard key={paper.id} paper={paper} hitlMode={false} />
        ))}
      </div>
    </div>
  );
};
