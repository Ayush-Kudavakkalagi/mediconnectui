/* eslint-disable react/prop-types */
import { useState } from 'react';

const PALETTE = ['#1474e6', '#0ea5e9', '#10b981', '#7c3aed', '#f59e0b', '#ef4444'];

export const GlassAreaChart = ({
  data = [],
  height = 210,
  emptyLabel = 'No timeline data in selected range.',
  onPointClick,
  unitLabel = 'records',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="hp-rep-chart-empty">
        <span className="material-symbols-outlined">show_chart</span>
        <span>{emptyLabel}</span>
      </div>
    );
  }

  const width = 560;
  const padX = 36;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  const coords = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padX + plotW / 2
        : padX + (idx / (data.length - 1)) * plotW;
    const y = padY + plotH - ((Number(d.value) || 0) / maxVal) * plotH;
    return { x, y, ...d };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath =
    coords.length > 0
      ? `M ${coords[0].x},${padY + plotH} ` +
        coords.map((c) => `L ${c.x},${c.y}`).join(' ') +
        ` L ${coords[coords.length - 1].x},${padY + plotH} Z`
      : '';

  const hovered = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div className="hp-rep-svg-chart-wrap">
      {hovered && (
        <div
          className="hp-rep-chart-tooltip"
          style={{
            left: `${Math.min(82, Math.max(14, (hovered.x / width) * 100))}%`,
            top: `${Math.max(4, (hovered.y / height) * 100 - 12)}%`,
          }}
        >
          <strong>{hovered.label}</strong>
          <span>
            {hovered.value} {unitLabel}
          </span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="hp-rep-svg"
        role="img"
        aria-label="Trend area chart"
      >
        <defs>
          <linearGradient id="mcAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1474e6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const yLine = padY + plotH * step;
          const labelVal = Math.round(maxVal * (1 - step));
          return (
            <g key={step}>
              <line
                x1={padX}
                y1={yLine}
                x2={width - padX}
                y2={yLine}
                stroke="rgba(148, 179, 219, 0.35)"
                strokeDasharray="4 4"
              />
              <text
                x={padX - 8}
                y={yLine + 4}
                textAnchor="end"
                fontSize="10"
                fill="#5b78a0"
                fontWeight="600"
              >
                {labelVal}
              </text>
            </g>
          );
        })}

        {coords.length > 1 && <path d={areaPath} fill="url(#mcAreaGrad)" />}
        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="#1474e6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {coords.map((pt, idx) => {
          const isHov = hoveredIdx === idx;
          return (
            <g
              key={pt.key || idx}
              style={{ cursor: onPointClick ? 'pointer' : 'default' }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => onPointClick && onPointClick(pt)}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHov ? 7 : 4.5}
                fill="#ffffff"
                stroke="#1474e6"
                strokeWidth={isHov ? 3 : 2.5}
              />
              {(coords.length <= 8 || idx % Math.ceil(coords.length / 7) === 0 || idx === coords.length - 1) && (
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#4f6c94"
                  fontWeight="600"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const GlassDoughnutChart = ({
  data = [],
  centerLabel = 'Total',
  emptyLabel = 'No distribution data available.',
  onSliceClick,
}) => {
  const [activeIdx, setActiveIdx] = useState(null);
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  if (total === 0) {
    return (
      <div className="hp-rep-chart-empty">
        <span className="material-symbols-outlined">pie_chart</span>
        <span>{emptyLabel}</span>
      </div>
    );
  }

  const size = 180;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = data.reduce(
    (acc, slice, idx) => {
      const val = Number(slice.value) || 0;
      const len = (val / total) * circumference;
      const offset = acc.used;
      return {
        used: offset + len,
        items: [
          ...acc.items,
          {
            ...slice,
            color: slice.color || PALETTE[idx % PALETTE.length],
            len,
            offset,
            pct: Math.round((val / total) * 100),
          },
        ],
      };
    },
    { used: 0, items: [] }
  ).items;

  const hovered = activeIdx !== null ? segments[activeIdx] : null;

  return (
    <div className="hp-rep-doughnut-layout">
      <div className="hp-rep-doughnut-ring">
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="Distribution chart">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(203, 222, 245, 0.35)"
            strokeWidth={stroke}
          />
          {segments.map((seg, idx) =>
            seg.len > 0 ? (
              <circle
                key={seg.key || seg.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={activeIdx === idx ? stroke + 4 : stroke}
                strokeDasharray={`${seg.len} ${circumference - seg.len}`}
                strokeDashoffset={-seg.offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{
                  cursor: onSliceClick ? 'pointer' : 'default',
                  transition: 'stroke-width 0.18s ease',
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => onSliceClick && onSliceClick(seg)}
              />
            ) : null
          )}
        </svg>

        <div className="hp-rep-doughnut-center">
          <strong>{hovered ? hovered.value : total}</strong>
          <span>{hovered ? hovered.label : centerLabel}</span>
        </div>
      </div>

      <div className="hp-rep-doughnut-legend">
        {segments.map((seg, idx) => (
          <button
            key={seg.key || seg.label}
            type="button"
            className={`hp-rep-legend-item ${activeIdx === idx ? 'is-active' : ''}`}
            onMouseEnter={() => setActiveIdx(idx)}
            onMouseLeave={() => setActiveIdx(null)}
            onClick={() => onSliceClick && onSliceClick(seg)}
          >
            <span className="hp-rep-legend-dot" style={{ background: seg.color }} />
            <span className="hp-rep-legend-name">{seg.label}</span>
            <strong className="hp-rep-legend-val">
              {seg.value} ({seg.pct}%)
            </strong>
          </button>
        ))}
      </div>
    </div>
  );
};

export const GlassBarChart = ({
  data = [],
  orientation = 'horizontal',
  emptyLabel = 'No comparison data available.',
  onBarClick,
  valueSuffix = '',
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="hp-rep-chart-empty">
        <span className="material-symbols-outlined">bar_chart</span>
        <span>{emptyLabel}</span>
      </div>
    );
  }

  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  if (orientation === 'vertical') {
    return (
      <div className="hp-rep-vbar-wrap">
        {data.map((bar, idx) => {
          const val = Number(bar.value) || 0;
          const pct = Math.max(6, Math.round((val / maxVal) * 100));
          return (
            <button
              key={bar.key || bar.label}
              type="button"
              className={`hp-rep-vbar-col ${onBarClick ? 'is-clickable' : ''}`}
              onClick={() => onBarClick && onBarClick(bar)}
              title={`${bar.label}: ${val}${valueSuffix}`}
            >
              <span className="hp-rep-vbar-val">
                {val}
                {valueSuffix}
              </span>
              <div className="hp-rep-vbar-track">
                <div
                  className="hp-rep-vbar-fill"
                  style={{
                    height: `${pct}%`,
                    background: `linear-gradient(180deg, ${PALETTE[idx % PALETTE.length]}, #38bdf8)`,
                  }}
                />
              </div>
              <span className="hp-rep-vbar-lbl">{bar.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="hp-rep-hbar-list">
      {data.map((bar, idx) => {
        const val = Number(bar.value) || 0;
        const pct = Math.max(val > 0 ? 6 : 0, Math.round((val / maxVal) * 100));
        return (
          <button
            key={bar.key || bar.label}
            type="button"
            className={`hp-rep-hbar-row ${onBarClick ? 'is-clickable' : ''}`}
            onClick={() => onBarClick && onBarClick(bar)}
          >
            <div className="hp-rep-hbar-top">
              <span className="hp-rep-hbar-lbl">{bar.label}</span>
              <strong className="hp-rep-hbar-val">
                {val}
                {valueSuffix}
                {bar.subLabel ? ` · ${bar.subLabel}` : ''}
              </strong>
            </div>
            <div className="hp-rep-hbar-track">
              <div
                className="hp-rep-hbar-fill"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${PALETTE[idx % PALETTE.length]}, #38bdf8)`,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
};
