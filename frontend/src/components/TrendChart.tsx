import React from 'react';
import { useResearchStore } from '../stores/researchStore';

export const TrendChart: React.FC = () => {
  const { trendData } = useResearchStore();

  if (!trendData || !trendData.by_year) return null;

  const years = Object.keys(trendData.by_year).sort();
  if (years.length === 0) return null;

  const values = years.map(y => trendData.by_year[y]);
  const maxVal = Math.max(...values, 1);

  return (
    <div className="glass-card p-6 mb-6 animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5" style={{ color: 'var(--accent-cyan)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Publication Trends
        </h3>
        <span className="text-xs px-3 py-1 rounded-full" style={{ background: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)' }}>
          {years.length} years · {values.reduce((a, b) => a + b, 0)} papers
        </span>
      </div>

      {/* Bar chart */}
      <div className="flex items-end gap-1.5 mb-2" style={{ height: '160px', paddingBottom: '4px' }}>
        {years.map((year, idx) => {
          const count = trendData.by_year[year];
          const heightPct = Math.max((count / maxVal) * 100, 4);
          const isMax = count === maxVal;

          return (
            <div key={year} className="flex-1 flex flex-col items-center justify-end group relative">
              {/* Bar */}
              <div
                className="w-full rounded-t-md relative overflow-hidden"
                style={{
                  height: `${heightPct}%`,
                  maxWidth: '48px',
                  background: isMax
                    ? 'linear-gradient(180deg, var(--accent-cyan), var(--accent-indigo))'
                    : 'linear-gradient(180deg, rgba(99, 102, 241, 0.6), rgba(99, 102, 241, 0.2))',
                  animation: `growBar 0.8s ease-out ${idx * 0.1}s both`,
                  boxShadow: isMax ? '0 0 15px -3px rgba(34, 211, 238, 0.3)' : 'none',
                  transition: 'box-shadow 0.3s ease',
                }}
              >
                {/* Shimmer effect on hover */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.1), transparent)' }}
                />
              </div>

              {/* Tooltip */}
              <div
                className="absolute bottom-full mb-2 px-2.5 py-1.5 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-20 whitespace-nowrap"
                style={{
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-default)',
                  boxShadow: 'var(--shadow-glow-sm)',
                  transform: 'translateY(4px)',
                }}
              >
                <span style={{ color: 'var(--accent-cyan)' }}>{count}</span> papers in <span className="font-bold">{year}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Year labels */}
      <div className="flex gap-1.5">
        {years.map(year => (
          <div key={year} className="flex-1 text-center text-xs" style={{ color: 'var(--text-muted)', maxWidth: '48px', margin: '0 auto' }}>
            {year.slice(-2)}
          </div>
        ))}
      </div>

      {/* Hot papers */}
      {trendData.hot_papers && trendData.hot_papers.length > 0 && (
        <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <h4 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)' }}>
            🔥 Highest Cited
          </h4>
          <div className="space-y-3">
            {trendData.hot_papers.map((paper, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-3 rounded-xl transition-all duration-200"
                style={{ background: 'rgba(15, 20, 36, 0.5)', border: '1px solid var(--border-subtle)' }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold"
                  style={{
                    background: idx === 0 ? 'var(--gradient-primary)' : 'rgba(99, 102, 241, 0.1)',
                    color: idx === 0 ? 'white' : 'var(--accent-indigo)',
                  }}
                >
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{paper.title}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {paper.published?.substring(0, 4)} · {paper.authors?.[0]}{paper.authors?.length > 1 ? ' et al.' : ''}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold" style={{ color: 'var(--accent-cyan)' }}>
                    {(paper as any).citationCount?.toLocaleString() || 0}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>citations</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
