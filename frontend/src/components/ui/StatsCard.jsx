import { useEffect, useRef, useState } from 'react';

const StatsCard = ({ icon: Icon, label, value, color = 'indigo', suffix = '', change = null }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const numValue = parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0;
  const isFloat = String(value).includes('.');
  const prevRef = useRef(0);

  useEffect(() => {
    let frame;
    const start = prevRef.current;
    const end = numValue;
    const duration = 1000;
    const startTime = performance.now();

    const animate = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = start + (end - start) * eased;
      setDisplayValue(isFloat ? parseFloat(current.toFixed(1)) : Math.round(current));
      if (p < 1) frame = requestAnimationFrame(animate);
      else prevRef.current = end;
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [numValue]);

  return (
    <div className={`card stat-card stat-card-${color} animate-fade-in`}>
      <div className={`stat-icon-wrap stat-icon-${color}`}>
        <Icon size={20} />
      </div>
      <div className="stat-value gradient-text">
        {displayValue}{suffix}
      </div>
      <div className="stat-label">{label}</div>
      {change !== null && (
        <div className={`stat-change ${change >= 0 ? 'stat-change-up' : 'stat-change-down'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% this month
        </div>
      )}
    </div>
  );
};

export default StatsCard;
