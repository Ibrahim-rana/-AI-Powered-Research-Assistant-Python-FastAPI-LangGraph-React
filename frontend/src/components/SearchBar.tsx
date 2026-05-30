import React, { useState } from 'react';
import { useResearchStore } from '../stores/researchStore';

const CATEGORIES = [
  { id: 'cs.AI', label: 'AI', icon: '🤖' },
  { id: 'cs.LG', label: 'Machine Learning', icon: '📊' },
  { id: 'cs.CV', label: 'Computer Vision', icon: '👁️' },
  { id: 'cs.CL', label: 'NLP', icon: '💬' },
  { id: 'q-bio.BM', label: 'Biomolecules', icon: '🧬' },
  { id: 'stat.ML', label: 'Statistics ML', icon: '📈' },
  { id: 'physics.comp-ph', label: 'Comp Physics', icon: '⚛️' }
];

export const SearchBar: React.FC = () => {
  const { status, startResearch } = useResearchStore();
  const [query, setQuery] = useState("");
  const [maxPapers, setMaxPapers] = useState(15);
  const [categories, setCategories] = useState<string[]>([]);
  const [yearFrom, setYearFrom] = useState<string>("");
  const [yearTo, setYearTo] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    startResearch({
      query,
      max_papers: maxPapers,
      categories,
      year_from: yearFrom ? parseInt(yearFrom) : undefined,
      year_to: yearTo ? parseInt(yearTo) : undefined,
    });
  };

  const toggleCategory = (catId: string) => {
    setCategories(prev =>
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const disabled = status !== "idle" && status !== "error" && status !== "done";

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 mb-8 animate-fade-in-up">
      {/* Main search */}
      <div className="relative mb-5">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          id="research-query-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe your research topic... e.g. 'diffusion models for protein folding'"
          disabled={disabled}
          className="input-field pl-12 pr-4 text-lg"
          style={{ fontSize: '1.05rem' }}
        />
      </div>

      {/* Toggle advanced */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium mb-4 transition-colors"
        style={{ color: 'var(--text-muted)' }}
      >
        <svg
          className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
        Advanced Filters
        {(categories.length > 0 || yearFrom || yearTo) && (
          <span
            className="px-2 py-0.5 rounded-full text-xs font-bold"
            style={{ background: 'rgba(99, 102, 241, 0.2)', color: 'var(--accent-cyan)' }}
          >
            {categories.length + (yearFrom ? 1 : 0) + (yearTo ? 1 : 0)}
          </span>
        )}
      </button>

      {/* Advanced filters */}
      <div
        className="overflow-hidden transition-all duration-400 ease-in-out"
        style={{ maxHeight: isExpanded ? '300px' : '0', opacity: isExpanded ? 1 : 0 }}
      >
        <div className="pb-4">
          {/* Categories */}
          <label className="block text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            ArXiv Categories
          </label>
          <div className="flex flex-wrap gap-2 mb-5">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                disabled={disabled}
                className={`category-pill ${categories.includes(cat.id) ? 'active' : ''}`}
              >
                <span>{cat.icon}</span>
                <span>{cat.id}</span>
              </button>
            ))}
          </div>

          {/* Year + Paper count */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Year From</label>
              <input
                type="number"
                placeholder="e.g. 2020"
                value={yearFrom}
                onChange={e => setYearFrom(e.target.value)}
                disabled={disabled}
                className="input-field input-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Year To</label>
              <input
                type="number"
                placeholder="e.g. 2026"
                value={yearTo}
                onChange={e => setYearTo(e.target.value)}
                disabled={disabled}
                className="input-field input-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Max Papers</label>
              <input
                type="number"
                min="5"
                max="50"
                value={maxPapers}
                onChange={e => setMaxPapers(parseInt(e.target.value) || 15)}
                disabled={disabled}
                className="input-field input-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end mt-2">
        <button
          id="start-research-button"
          type="submit"
          disabled={disabled || !query.trim()}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          {disabled ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Agents Working...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Start Research
            </>
          )}
        </button>
      </div>
    </form>
  );
};
