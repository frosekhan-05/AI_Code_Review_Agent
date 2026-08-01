const LoadingSpinner = ({ fullScreen = false, size = 'md', text = '' }) => {
  const sizes = { sm: 'spinner-sm', md: '', lg: '' };
  const spinnerSize = sizes[size] || '';

  if (fullScreen) {
    return (
      <div className="loading-overlay">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div className="spinner" />
          {text && <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 20px', gap: 12 }}>
      <div className={`spinner ${spinnerSize}`} />
      {text && <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
