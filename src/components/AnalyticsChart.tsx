import React, { useState } from 'react';
import type { DailyStatPoint } from '../shared/types';

interface AnalyticsChartProps {
  data: DailyStatPoint[];
  showClicks?: boolean;
  height?: number;
}

export function AnalyticsChart({ data, showClicks = true, height = 220 }: AnalyticsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center text-sm text-[#A79578]">
        No activity recorded for this period yet.
      </div>
    );
  }

  const width = 680;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(
    10,
    ...data.map((d) => Math.max(d.views, showClicks ? d.clicks : 0))
  );
  const niceMax = Math.ceil(maxVal / 5) * 5;

  const getX = (idx: number) =>
    data.length === 1 ? padLeft + chartW / 2 : padLeft + (idx / (data.length - 1)) * chartW;
  const getY = (val: number) => padTop + chartH - (val / niceMax) * chartH;

  const buildSmoothPath = (points: Array<{ x: number; y: number }>) => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const viewPoints = data.map((d, i) => ({ x: getX(i), y: getY(d.views) }));
  const clickPoints = data.map((d, i) => ({ x: getX(i), y: getY(d.clicks) }));

  const viewPath = buildSmoothPath(viewPoints);
  const viewArea = `${viewPath} L ${viewPoints[viewPoints.length - 1].x} ${padTop + chartH} L ${viewPoints[0].x} ${padTop + chartH} Z`;
  const clickPath = showClicks ? buildSmoothPath(clickPoints) : '';

  const yTicks = [0, Math.round(niceMax / 2), niceMax];
  const labelStep = data.length > 12 ? Math.ceil(data.length / 7) : 1;

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Profile views and link clicks activity chart"
      >
        <defs>
          <linearGradient id="goldAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A44C" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#C9A44C" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-[#8C6239]/20 dark:text-[#C9A44C]/15"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7A6B54] dark:fill-[#A79578] text-[10px] font-mono tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={viewArea} fill="url(#goldAreaGradient)" />

        {/* Clicks secondary line */}
        {showClicks && (
          <path
            d={clickPath}
            fill="none"
            stroke="#5D87B4"
            strokeWidth="2"
            strokeDasharray="4 3"
            opacity="0.9"
          />
        )}

        {/* Views primary gold line */}
        <path d={viewPath} fill="none" stroke="#C9A44C" strokeWidth="2.5" strokeLinecap="round" />

        {/* Data points & interactive hover columns */}
        {data.map((d, i) => {
          const x = getX(i);
          const yView = getY(d.views);
          const yClick = getY(d.clicks);
          const isHovered = hoveredIdx === i;

          return (
            <g
              key={d.day}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {/* Invisible wide hit target */}
              <rect
                x={x - chartW / Math.max(data.length * 2, 2)}
                y={padTop}
                width={chartW / Math.max(data.length, 1)}
                height={chartH}
                fill="transparent"
              />

              {isHovered && (
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + chartH}
                  stroke="#C9A44C"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              )}

              {(data.length <= 14 || isHovered) && (
                <circle
                  cx={x}
                  cy={yView}
                  r={isHovered ? 5 : 3.2}
                  fill="#E2C16B"
                  stroke="#0C0B09"
                  strokeWidth="1.5"
                />
              )}

              {showClicks && isHovered && (
                <circle
                  cx={x}
                  cy={yClick}
                  r={4}
                  fill="#5D87B4"
                  stroke="#0C0B09"
                  strokeWidth="1.5"
                />
              )}

              {i % labelStep === 0 && (
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[#7A6B54] dark:fill-[#A79578] text-[10px] font-mono"
                >
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Hover Tooltip */}
      {hoveredIdx !== null && data[hoveredIdx] && (
        <div className="mt-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#E8D8B5]/60 dark:bg-[#171512] border border-[#C9A44C]/30 text-xs">
          <span className="font-mono text-[#5E4E38] dark:text-[#D8C3A5]">{data[hoveredIdx].day}</span>
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span className="text-[#8C6239] dark:text-[#E2C16B]">
              Views: <strong>{data[hoveredIdx].views}</strong>
            </span>
            {showClicks && (
              <span className="text-[#243B53] dark:text-[#7FA8D6]">
                Clicks: <strong>{data[hoveredIdx].clicks}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
