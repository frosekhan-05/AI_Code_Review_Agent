import { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

const CodeEditor = ({ value, onChange, language = 'javascript', placeholder, readOnly = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e) => {
    const target = e.target;
    const start = target.selectionStart;
    const end = target.selectionEnd;

    // Tab key → insert 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const newVal = value.substring(0, start) + '  ' + value.substring(end);
      onChange?.(newVal);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
      return;
    }

    const pairs = {
      '{': '}',
      '(': ')',
      '[': ']',
      '"': '"',
      "'": "'",
      '`': '`'
    };

    // Skip over closing character if typed
    if (Object.values(pairs).includes(e.key) && start === end && value[start] === e.key) {
      e.preventDefault();
      target.selectionStart = target.selectionEnd = start + 1;
      return;
    }

    // Auto-pair or wrap
    if (pairs[e.key]) {
      e.preventDefault();
      const openChar = e.key;
      const closeChar = pairs[e.key];
      
      if (start !== end) {
        // Wrap selected text
        const selectedText = value.substring(start, end);
        const newVal = value.substring(0, start) + openChar + selectedText + closeChar + value.substring(end);
        onChange?.(newVal);
        setTimeout(() => {
          target.selectionStart = start + 1;
          target.selectionEnd = end + 1;
        }, 0);
      } else {
        // Insert pair
        const newVal = value.substring(0, start) + openChar + closeChar + value.substring(end);
        onChange?.(newVal);
        setTimeout(() => {
          target.selectionStart = target.selectionEnd = start + 1;
        }, 0);
      }
    }
  };

  return (
    <div className="code-editor-wrapper">
      <div className="code-editor-header">
        <div className="code-editor-dots">
          <span className="dot-red" />
          <span className="dot-yellow" />
          <span className="dot-green" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Terminal size={12} style={{ color: 'var(--text-muted)' }} />
          <span className="code-editor-lang">{language}</span>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={handleCopy}
          disabled={!value}
          style={{ padding: '4px 8px', fontSize: 12 }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <textarea
        className="code-textarea"
        value={value}
        onChange={e => onChange?.(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || `// Paste your ${language} code here...\n// Supports all major languages`}
        readOnly={readOnly}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />
      <div style={{
        padding: '6px 16px',
        borderTop: '1px solid var(--border-glass)',
        display: 'flex', justifyContent: 'space-between',
        fontSize: 11, color: 'var(--text-muted)',
        background: 'rgba(255,255,255,0.02)'
      }}>
        <span>{value ? value.split('\n').length : 0} lines</span>
        <span>{value ? value.length : 0} chars</span>
      </div>
    </div>
  );
};

export default CodeEditor;
