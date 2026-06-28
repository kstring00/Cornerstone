import type { UrgeCheckpoint } from '../../data/types';

interface EpisodeDescentChartProps {
  checkpoints: UrgeCheckpoint[];
  initialStrength: number;
  width?: number;
  height?: number;
}

export function EpisodeDescentChart({
  checkpoints,
  initialStrength,
  width = 320,
  height = 140,
}: EpisodeDescentChartProps) {
  const points: UrgeCheckpoint[] =
    checkpoints.length > 0
      ? [...checkpoints].sort((a, b) => a.t - b.t)
      : [{ t: 0, strength: initialStrength }];

  if (points.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-stone-400 text-sm rounded-2xl bg-stone-100 px-4 text-center"
        style={{ width, height }}
      >
        Checkpoints will appear as you hold the line
      </div>
    );
  }

  const padding = { top: 16, right: 16, bottom: 28, left: 32 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxT = Math.max(...points.map((p) => p.t), 1);

  const coords = points.map((p) => ({
    x: padding.left + (p.t / maxT) * chartW,
    y: padding.top + chartH - ((p.strength - 1) / 9) * chartH,
    strength: p.strength,
    t: p.t,
  }));

  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  const descending =
    coords[coords.length - 1].strength < coords[0].strength;

  return (
    <div className="space-y-2">
      <svg width={width} height={height} className="overflow-visible">
        <text x={4} y={padding.top + 4} className="fill-stone-400 text-[10px]">
          10
        </text>
        <text
          x={4}
          y={padding.top + chartH}
          className="fill-stone-400 text-[10px]"
        >
          1
        </text>
        <line
          x1={padding.left}
          y1={padding.top + chartH / 2}
          x2={padding.left + chartW}
          y2={padding.top + chartH / 2}
          stroke="#e8dfd2"
          strokeDasharray="4 4"
        />
        <path
          d={linePath}
          fill="none"
          stroke={descending ? '#5a8265' : '#8b7355'}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={5}
              fill={descending ? '#5a8265' : '#8b7355'}
              opacity={0.85}
            />
            <text
              x={p.x}
              y={padding.top + chartH + 16}
              textAnchor="middle"
              className="fill-stone-400 text-[9px]"
            >
              {p.t === 0 ? 'start' : `${p.t}m`}
            </text>
          </g>
        ))}
      </svg>
      {descending && (
        <p className="text-sm text-grace-500 text-center">
          The urge is cresting and dropping — just survive the next five minutes.
        </p>
      )}
    </div>
  );
}
