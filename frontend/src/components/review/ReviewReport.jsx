import { useState } from 'react';
import ScoreGauge from '../ui/ScoreGauge';
import { Bug, ShieldAlert, Zap, Star, Lightbulb, Code2, ChevronDown, ChevronUp, AlertTriangle, CheckCircle } from 'lucide-react';

const tabs = [
  { id: 'overview', label: 'Overview', icon: Star },
  { id: 'bugs', label: 'Bugs', icon: Bug },
  { id: 'security', label: 'Security', icon: ShieldAlert },
  { id: 'performance', label: 'Performance', icon: Zap },
  { id: 'quality', label: 'Quality', icon: Lightbulb },
  { id: 'fixed', label: 'Fixed Code', icon: Code2 },
];

const severityBadge = (sev) => {
  const lower = (sev || '').toLowerCase();
  const cls = lower === 'high' ? 'sev-badge-high' : lower === 'medium' ? 'sev-badge-medium' : 'sev-badge-low';
  return <span className={`badge ${cls}`}>{sev || 'Low'}</span>;
};

const IssueItem = ({ issue }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="issue-card mb-3">
      <div className="issue-card-header" onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {severityBadge(issue.severity)}
            <span className="issue-card-title">{issue.title || issue.type}</span>
          </div>
          <div className="issue-card-meta">
            Line {issue.line || 'N/A'} · {issue.type}
          </div>
        </div>
        <button className="btn btn-ghost btn-icon" style={{ flexShrink: 0 }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
      {open && (
        <div className="issue-card-body animate-fade-in">
          <p><strong>Description:</strong> {issue.description}</p>
          {issue.why_problem && <p><strong>Why it's a problem:</strong> {issue.why_problem}</p>}
          {issue.time_complexity && <p><strong>Time Complexity:</strong> {issue.time_complexity}</p>}
          {issue.space_complexity && <p><strong>Space Complexity:</strong> {issue.space_complexity}</p>}
          {(issue.fix || issue.suggestion) && (
            <p><strong>Fix:</strong> {issue.fix || issue.suggestion}</p>
          )}
          {issue.fixed_snippet && (
            <pre className="fix-code">{issue.fixed_snippet}</pre>
          )}
        </div>
      )}
    </div>
  );
};

const MetricBar = ({ label, value }) => (
  <div className="metric-row mb-3">
    <div className="metric-label-row">
      <span className="metric-name">{label}</span>
      <span className="metric-value">{value}%</span>
    </div>
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${value}%` }} />
    </div>
  </div>
);

const ReviewReport = ({ review }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!review) return null;

  const parseJSON = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  const bugs = parseJSON(review.bugs);
  const security = parseJSON(review.security_issues);
  const performance = parseJSON(review.performance_issues);
  const quality = parseJSON(review.quality_issues);
  const suggestions = parseJSON(review.suggestions);
  const result = review.review_result
    ? (typeof review.review_result === 'string' ? JSON.parse(review.review_result) : review.review_result)
    : {};
  const metrics = result.metrics || {};
  const fixedCode = review.fixed_code || result.fixed_code || '';
  const summary = review.summary || result.summary || '';
  
  // Complexity data
  const timeComplexity = (() => {
    try {
      return typeof review.time_complexity === 'string' 
        ? JSON.parse(review.time_complexity) 
        : (review.time_complexity || result.timeComplexity || { best: 'Unknown', average: 'Unknown', worst: 'Unknown' });
    } catch {
      return { best: 'Unknown', average: 'Unknown', worst: 'Unknown' };
    }
  })();
  const spaceComplexity = review.space_complexity || result.spaceComplexity || 'Unknown';
  const complexityExplanation = review.complexity_explanation || result.complexityExplanation || 'No explanation provided.';

  const tabCounts = {
    bugs: bugs.length,
    security: security.length,
    performance: performance.length,
    quality: quality.length,
  };

  return (
    <div className="animate-fade-in">
      {/* Tab bar */}
      <div className="tabs-bar mb-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`tab-btn${activeTab === id ? ' active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={13} style={{ marginRight: 4 }} />
            {label}
            {tabCounts[id] > 0 && (
              <span style={{
                marginLeft: 6,
                background: activeTab === id ? 'rgba(255,255,255,0.25)' : 'rgba(99,102,241,0.2)',
                borderRadius: '10px', fontSize: 10, padding: '1px 6px', fontWeight: 700
              }}>
                {tabCounts[id]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div>
          <div className="grid-2 mb-4" style={{ gap: 20 }}>
            {/* Score gauge */}
            <div className="card card-p" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)' }}>Overall Score</h3>
              <ScoreGauge score={review.score || 0} rating={review.rating} size={180} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%', marginTop: 8 }}>
                <div className="card" style={{ padding: '10px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--danger)' }}>{review.bug_count || bugs.length}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Bugs</div>
                </div>
                <div className="card" style={{ padding: '10px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--danger)' }}>{security.length}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Security</div>
                </div>
                <div className="card" style={{ padding: '10px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--warning)' }}>{review.warning_count || quality.length}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Warnings</div>
                </div>
                <div className="card" style={{ padding: '10px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-cyan)' }}>{performance.length}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Performance</div>
                </div>
              </div>
            </div>

            {/* Metrics & Summary */}
            <div className="card card-p">
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Quality Metrics</h3>
              {Object.keys(metrics).length > 0 ? (
                <>
                  <MetricBar label="Readability" value={metrics.readability || 0} />
                  <MetricBar label="Maintainability" value={metrics.maintainability || 0} />
                  <MetricBar label="Security" value={metrics.security || 0} />
                  <MetricBar label="Performance" value={metrics.performance || 0} />
                  <MetricBar label="Best Practices" value={metrics.best_practices || 0} />
                </>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Metrics not available.</p>
              )}
              <div className="divider" />
              <div style={{ display: 'flex', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>COMPLEXITY</div>
                  <span className="badge badge-purple">{review.complexity || result.complexity || 'Medium'}</span>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>LANGUAGE</div>
                  <span className="badge badge-info">{review.language}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Complexity Analysis */}
          <div className="card card-p mb-4">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>📈 Complexity Analysis</h3>
            <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: 12, borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8 }}>TIME COMPLEXITY</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="flex-between"><span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Best Case</span> <span className="badge badge-success">{timeComplexity.best || 'Unknown'}</span></div>
                  <div className="flex-between"><span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Average Case</span> <span className="badge badge-warning">{timeComplexity.average || 'Unknown'}</span></div>
                  <div className="flex-between"><span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Worst Case</span> <span className="badge badge-danger">{timeComplexity.worst || 'Unknown'}</span></div>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: 12, borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8 }}>SPACE COMPLEXITY</div>
                <div style={{ display: 'flex', height: 'calc(100% - 24px)', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="badge badge-purple" style={{ fontSize: 16, padding: '4px 12px' }}>{spaceComplexity}</span>
                </div>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>EXPLANATION</div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{complexityExplanation}</p>
            </div>
          </div>

          {/* Summary */}
          {summary && (
            <div className="card card-p mb-4">
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>AI Summary</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{summary}</p>
            </div>
          )}

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="card card-p">
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>
                💡 Best Practice Suggestions
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {suggestions.map((s, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    padding: '10px 14px',
                    background: 'rgba(99,102,241,0.05)',
                    borderRadius: 8,
                    borderLeft: '3px solid var(--accent-indigo)'
                  }}>
                    <CheckCircle size={14} style={{ color: 'var(--accent-indigo)', flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* BUGS */}
      {activeTab === 'bugs' && (
        <div>
          {bugs.length > 0 ? (
            bugs.map((b, i) => <IssueItem key={i} issue={b} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><CheckCircle size={24} style={{ color: 'var(--success)' }} /></div>
              <h3>No bugs detected!</h3>
              <p>The AI found no bugs in your code.</p>
            </div>
          )}
        </div>
      )}

      {/* SECURITY */}
      {activeTab === 'security' && (
        <div>
          {security.length > 0 ? (
            security.map((s, i) => <IssueItem key={i} issue={s} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><ShieldAlert size={24} style={{ color: 'var(--success)' }} /></div>
              <h3>No security issues found!</h3>
              <p>Your code appears to be free of common vulnerabilities.</p>
            </div>
          )}
        </div>
      )}

      {/* PERFORMANCE */}
      {activeTab === 'performance' && (
        <div>
          {performance.length > 0 ? (
            performance.map((p, i) => <IssueItem key={i} issue={p} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><Zap size={24} style={{ color: 'var(--success)' }} /></div>
              <h3>No performance issues!</h3>
              <p>Your code is performing well.</p>
            </div>
          )}
        </div>
      )}

      {/* QUALITY */}
      {activeTab === 'quality' && (
        <div>
          {quality.length > 0 ? (
            quality.map((q, i) => <IssueItem key={i} issue={q} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><Star size={24} style={{ color: 'var(--success)' }} /></div>
              <h3>Excellent code quality!</h3>
              <p>No quality issues detected.</p>
            </div>
          )}
        </div>
      )}

      {/* FIXED CODE */}
      {activeTab === 'fixed' && (
        <div className="card">
          <div className="card-header">
            <h3>✨ AI-Generated Fixed Code</h3>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => navigator.clipboard.writeText(fixedCode)}
            >
              Copy
            </button>
          </div>
          <div style={{ padding: '16px' }}>
            {fixedCode ? (
              <pre className="code-block" style={{ maxHeight: 600, overflow: 'auto' }}>{fixedCode}</pre>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No fixed code generated.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewReport;
