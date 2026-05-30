import React, { useEffect, useRef } from 'react';
import { useResearchStore } from '../stores/researchStore';

const AGENT_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
  'PLAN': { color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.1)', icon: '🧠' },
  'FETCH': { color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.1)', icon: '📥' },
  'RAG': { color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', icon: '🔍' },
  'TREND': { color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.1)', icon: '📊' },
  'HITL': { color: '#818cf8', bg: 'rgba(129, 140, 248, 0.1)', icon: '🙋' },
  'SYNTHESIS': { color: '#f472b6', bg: 'rgba(244, 114, 182, 0.1)', icon: '✍️' },
};

function getAgentInfo(msg: string) {
  for (const [key, config] of Object.entries(AGENT_CONFIG)) {
    if (msg.startsWith(`${key}:`)) {
      return { ...config, tag: key, body: msg.slice(key.length + 1).trim() };
    }
  }
  return { color: 'var(--text-secondary)', bg: 'transparent', icon: '•', tag: '', body: msg };
}

export const StreamPanel: React.FC = () => {
  const { steps, status } = useResearchStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [steps]);

  if (steps.length === 0) return null;

  return (
    <div className="glass-card overflow-hidden mb-8 animate-fade-in-up">
      {/* Terminal header */}
      <div
        className="px-5 py-3 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(6, 8, 15, 0.5)' }}
      >
        <div className="flex items-center gap-3">
          {/* Traffic lights */}
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: '#f43f5e' }} />
            <div className="w-3 h-3 rounded-full" style={{ background: '#f59e0b' }} />
            <div className="w-3 h-3 rounded-full" style={{ background: '#10b981' }} />
          </div>
          <span
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            Agent Execution Log
          </span>
        </div>

        {(status === 'running' || status === 'synthesizing') && (
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--accent-emerald)' }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--accent-emerald)' }} />
            </span>
            <span className="text-xs" style={{ color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>LIVE</span>
          </div>
        )}
      </div>

      {/* Log entries */}
      <div
        ref={containerRef}
        className="p-4 max-h-72 overflow-y-auto"
        style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
      >
        {steps.map((step, idx) => {
          const info = getAgentInfo(step.message);
          return (
            <div
              key={idx}
              className="flex items-start gap-3 py-2 animate-slide-in-left"
              style={{ animationDelay: `${Math.min(idx * 0.05, 0.3)}s`, borderBottom: '1px solid rgba(99, 102, 241, 0.05)' }}
            >
              {/* Timestamp */}
              <span className="shrink-0 tabular-nums" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                {step.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>

              {/* Agent icon */}
              <span className="shrink-0 text-sm">{info.icon}</span>

              {/* Tag + message */}
              <div className="flex-1 min-w-0">
                {info.tag && (
                  <span
                    className="agent-tag mr-2"
                    style={{ color: info.color, background: info.bg }}
                  >
                    {info.tag}
                  </span>
                )}
                <span style={{ color: 'var(--text-secondary)' }}>{info.body}</span>
              </div>
            </div>
          );
        })}

        {/* Blinking cursor */}
        {(status === 'running' || status === 'synthesizing') && (
          <div className="py-2 flex items-center gap-2">
            <span style={{ color: 'var(--accent-indigo)', animation: 'blink 1s step-end infinite' }}>▌</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
