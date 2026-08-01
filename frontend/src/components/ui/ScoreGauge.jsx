import { useEffect, useRef, useState } from 'react';

const getScoreColor = (score) => {
  if (score >= 90) return ['#10b981', '#06b6d4'];
  if (score >= 75) return ['#6366f1', '#06b6d4'];
  if (score >= 60) return ['#f59e0b', '#6366f1'];
  if (score >= 40) return ['#f97316', '#f59e0b'];
  return ['#ef4444', '#f97316'];
};

const getRatingColor = (rating) => {
  const map = {
    'Excellent': 'var(--success)',
    'Good': 'var(--accent-indigo-light)',
    'Average': 'var(--warning)',
    'Poor': '#f97316',
    'Critical': 'var(--danger)',
  };
  return map[rating] || 'var(--text-secondary)';
};

const ScoreGauge = ({ score = 0, rating = 'N/A', size = 160 }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const prevScore = useRef(0);

  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  // Only draw 270° (3/4 of circle)
  const arc = circumference * 0.75;
  const offset = arc - (animatedScore / 100) * arc;
  const [color1, color2] = getScoreColor(score);

  useEffect(() => {
    let frame;
    const start = prevScore.current;
    const end = score;
    const duration = 1400;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(start + (end - start) * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
      else prevScore.current = end;
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const gradientId = `gauge-grad-${size}`;
  const cx = size / 2;
  const cy = size / 2;
  const strokeW = 10;
  // Rotate so gap is at bottom
  const rotation = 135;

  return (
    <div className="score-gauge-container">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg
          width={size}
          height={size}
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color1} />
              <stop offset="100%" stopColor={color2} />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeW}
            strokeDasharray={`${arc} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Fill */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeW}
            strokeDasharray={`${arc} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.05s linear', filter: `drop-shadow(0 0 6px ${color1})` }}
          />
        </svg>
        {/* Center text */}
        <div
          style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontSize: size > 140 ? 36 : 24,
              fontWeight: 900,
              letterSpacing: -2,
              background: `linear-gradient(135deg, ${color1}, ${color2})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {animatedScore}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>/ 100</span>
        </div>
      </div>
      {rating && rating !== 'N/A' && (
        <div
          style={{
            marginTop: 8, fontSize: 13, fontWeight: 700,
            color: getRatingColor(rating),
            background: `${getRatingColor(rating)}18`,
            padding: '4px 14px', borderRadius: 100,
          }}
        >
          {rating}
        </div>
      )}
    </div>
  );
};

export default ScoreGauge;
