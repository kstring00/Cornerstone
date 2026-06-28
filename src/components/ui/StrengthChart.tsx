interface DataPoint {
  timestamp: number;
  strength: number;
}

interface StrengthChartProps {
  data: DataPoint[];
  width?: number;
  height?: number;
}

export function StrengthChart({
  data,
  width = 320,
  height = 120,
}: StrengthChartProps) {
  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-stone-400 text-sm rounded-2xl bg-stone-100"
        style={{ width, height }}
      >
        Log urges to see your trend
      </div>
    );
  }

  const padding = { top: 12, right: 12, bottom: 24, left: 28 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const sorted = [...data].sort((a, b) => a.timestamp - b.timestamp);
  const minT = sorted[0].timestamp;
  const maxT = sorted[sorted.length - 1].timestamp;
  const timeRange = maxT - minT || 1;

  const points = sorted.map((d) => {
    const x = padding.left + ((d.timestamp - minT) / timeRange) * chartW;
    const y = padding.top + chartH - ((d.strength - 1) / 9) * chartH;
    return { x, y, strength: d.strength };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const avgFirst = sorted.slice(0, Math.ceil(sorted.length / 3)).reduce((s, d) => s + d.strength, 0) / Math.max(1, Math.ceil(sorted.length / 3));
  const avgLast = sorted.slice(-Math.ceil(sorted.length / 3)).reduce((s, d) => s + d.strength, 0) / Math.max(1, Math.ceil(sorted.length / 3));
  const trendingDown = avgLast < avgFirst;

  return (
    <div className="space-y-2">
      <svg width={width} height={height} className="overflow-visible">
        {/* Y-axis labels */}
        <text x={4} y={padding.top + 4} className="fill-stone-400 text-[10px]">
          10
        </text>
        <text x={4} y={padding.top + chartH} className="fill-stone-400 text-[10px]">
          1
        </text>

        {/* Grid line */}
        <line
          x1={padding.left}
          y1={padding.top + chartH / 2}
          x2={padding.left + chartW}
          y2={padding.top + chartH / 2}
          stroke="#e8dfd2"
          strokeDasharray="4 4"
        />

        {/* Trend line */}
        <path
          d={linePath}
          fill="none"
          stroke={trendingDown ? '#5a8265' : '#8b7355'}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={4}
            fill={trendingDown ? '#5a8265' : '#8b7355'}
            opacity={0.8}
          />
        ))}
      </svg>
      {sorted.length >= 3 && (
        <p className="text-sm text-stone-500 text-center">
          {trendingDown
            ? 'Strength is trending down — grace at work.'
            : 'Keep logging — the trend will emerge.'}
        </p>
      )}
    </div>
  );
}
