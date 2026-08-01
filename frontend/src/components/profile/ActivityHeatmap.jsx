import React, { useMemo } from 'react';
import { Info } from 'lucide-react';

const ActivityHeatmap = ({ activityMap = {}, activeDays = 0, maxStreak = 0, pastYearSubmissions = 0 }) => {
  // Generate the last 365 days
  const { days, months } = useMemo(() => {
    const daysArr = [];
    const monthsArr = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Start 364 days ago
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 364);

    // Adjust to nearest Sunday to align grid columns
    const startDayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDayOfWeek);

    let currentMonth = -1;

    // Generate 52 weeks (364 days) + extra days to reach today's week
    const totalDays = 52 * 7; 
    
    for (let i = 0; i <= totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      d.setHours(0, 0, 0, 0);
      
      const pad = (n) => n.toString().padStart(2, '0');
      const dateString = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const count = activityMap[dateString] || 0;
      
      daysArr.push({
        date: dateString,
        count: count,
        inFuture: d > today
      });

      // Track months for labels
      if (d.getDate() === 1 || i === 0) {
        const m = d.getMonth();
        if (m !== currentMonth) {
          monthsArr.push({ month: d.toLocaleString('default', { month: 'short' }), index: Math.floor(i / 7) });
          currentMonth = m;
        }
      }
    }

    return { days: daysArr, months: monthsArr };
  }, [activityMap]);

  // Group days into columns (weeks)
  const columns = [];
  for (let i = 0; i < days.length; i += 7) {
    columns.push(days.slice(i, i + 7));
  }

  const getColorClass = (count) => {
    if (count === 0) return 'heatmap-cell-0';
    if (count <= 2) return 'heatmap-cell-1';
    if (count <= 4) return 'heatmap-cell-2';
    if (count <= 6) return 'heatmap-cell-3';
    return 'heatmap-cell-4';
  };

  return (
    <div className="card card-p flex flex-col gap-4" style={{ gridColumn: '1 / -1', marginBottom: 24 }}>
      
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 700 }}>{pastYearSubmissions}</span>
          <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>submissions in the past one year</span>
          <Info size={14} style={{ color: 'var(--text-muted)' }} />
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          <div>Total active days: <strong style={{ color: 'var(--text-primary)' }}>{activeDays}</strong></div>
          <div>Max streak: <strong style={{ color: 'var(--text-primary)' }}>{maxStreak}</strong></div>
        </div>
      </div>

      {/* Heatmap Grid Container */}
      <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
        <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
          {columns.map((col, colIndex) => (
            <div key={colIndex} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {col.map((day, dayIndex) => (
                <div
                  key={`${colIndex}-${dayIndex}`}
                  className={`heatmap-cell ${day.inFuture ? 'heatmap-cell-future' : getColorClass(day.count)}`}
                  title={`${day.count} submissions on ${day.date}`}
                />
              ))}
            </div>
          ))}
        </div>
        
        {/* Month Labels */}
        <div style={{ display: 'flex', position: 'relative', marginTop: 8, height: 20, minWidth: 'max-content' }}>
          {months.map((m, i) => (
            <div 
              key={i} 
              style={{ 
                position: 'absolute', 
                left: `${m.index * 16}px`, // 12px width + 4px gap = 16px per column
                fontSize: 12, 
                color: 'var(--text-muted)'
              }}
            >
              {m.month}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default ActivityHeatmap;
