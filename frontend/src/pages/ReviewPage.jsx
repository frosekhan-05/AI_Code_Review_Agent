import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import CodeEditor from '../components/review/CodeEditor';
import toast from 'react-hot-toast';
import { Play, UploadCloud } from 'lucide-react';

const supportedLanguages = [
  'Java', 'Python', 'C++', 'JavaScript', 'TypeScript', 'C', 'C#', 'PHP'
];

const ReviewPage = () => {
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('preferred_language') || 'JavaScript';
  });
  const [sourceCode, setSourceCode] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem('preferred_language', language);
  }, [language]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Infer language from extension
    const ext = file.name.split('.').pop().toLowerCase();
    const mapping = {
      js: 'JavaScript', ts: 'TypeScript', jsx: 'JavaScript', tsx: 'TypeScript',
      py: 'Python', cpp: 'C++', h: 'C++', c: 'C', cs: 'C#', php: 'PHP', java: 'Java'
    };
    if (mapping[ext]) setLanguage(mapping[ext]);

    const reader = new FileReader();
    reader.onload = (event) => {
      setSourceCode(event.target.result);
      if (!title) setTitle(file.name);
      toast.success(`Successfully loaded ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!sourceCode.trim()) return toast.error('Please input or upload source code');

    setSubmitting(true);
    try {
      const res = await api.post('/reviews', {
        title: title || 'Untitled Review',
        language,
        source_code: sourceCode,
        description
      });
      toast.success('Code review completed successfully!');
      navigate(`/review/${res.data.review.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed. Check Groq API key config.', {
        id: 'review-error-toast'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <form onSubmit={handleReviewSubmit} className="grid-3" style={{ gap: 24, alignItems: 'start' }}>
        {/* Editor panel */}
        <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card card-p-sm" style={{ padding: '16px 20px' }}>
            <div className="form-group">
              <label className="form-label">Review Title</label>
              <input
                type="text"
                placeholder="e.g. UserAuthService.js"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="form-input"
              />
            </div>
          </div>
          <CodeEditor
            value={sourceCode}
            onChange={setSourceCode}
            language={language}
          />
        </div>

        {/* Configurations panel */}
        <div className="card card-p flex flex-col gap-6">
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Review Configs</h3>

          {/* Select language */}
          <div className="form-group">
            <label className="form-label">Language</label>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="form-input"
            >
              {supportedLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          {/* Code upload */}
          <div className="form-group">
            <label className="form-label">Upload File</label>
            <label style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: '24px 16px', background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border-glass)',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer', textAlign: 'center', transition: 'var(--transition)'
            }} className="btn-secondary">
              <UploadCloud size={24} style={{ color: 'var(--text-muted)', marginBottom: 8 }} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>Click to browse</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Or drag & drop files</span>
              <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} accept=".js,.jsx,.ts,.tsx,.py,.java,.cpp,.c,.cs,.php" />
            </label>
          </div>

          {/* Project context */}
          <div className="form-group">
            <label className="form-label">Project Context / Description</label>
            <textarea
              placeholder="e.g. This handles JWT extraction. Check for edge cases on empty auth header."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="form-input"
              style={{ minHeight: 80, fontSize: 13 }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: 8 }}
            disabled={submitting}
          >
            {submitting ? 'Analyzing Code...' : 'Start Review'}
            {!submitting && <Play size={14} />}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewPage;
