import React, { useState } from 'react';
import { useI18n } from '../../context/I18nContext';
import { useInView, usePrefersReducedMotion } from '../../hooks/useMotion';
import type { PerformanceMilestone } from '../../types/domain';

interface PerformanceTrendChartProps {
  milestones: PerformanceMilestone[];
}

export const PerformanceTrendChart: React.FC<PerformanceTrendChartProps> = ({ milestones }) => {
  const { t, pick } = useI18n();
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const reduced = usePrefersReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 560;
  const height = 210;
  const padX = 42;
  const padTop = 24;
  const padBottom = 38;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const minVal = 50;
  const maxVal = 100;

  const getX = (idx: number) =>
    milestones.length <= 1 ? padX + chartW / 2 : padX + (idx / (milestones.length - 1)) * chartW;
  const getY = (val: number) => {
    const ratio = Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal)));
    return padTop + chartH - ratio * chartH;
  };

  const buildPolyline = (getter: (m: PerformanceMilestone) => number) =>
    milestones.map((m, i) => `${getX(i).toFixed(1)},${getY(getter(m)).toFixed(1)}`).join(' ');

  const overallPts = buildPolyline((m) => m.overall);
  const physicalPts = buildPolyline((m) => m.physical);
  const technicalPts = buildPolyline((m) => m.technical);

  const areaPath =
    milestones.length > 0
      ? `M ${getX(0).toFixed(1)},${(padTop + chartH).toFixed(1)} ` +
        milestones.map((m, i) => `L ${getX(i).toFixed(1)},${getY(m.overall).toFixed(1)}`).join(' ') +
        ` L ${getX(milestones.length - 1).toFixed(1)},${(padTop + chartH).toFixed(1)} Z`
      : '';

  const activePoint = hoveredIdx !== null ? milestones[hoveredIdx] : milestones[milestones.length - 1];

  return (
    <div ref={ref} className="space-y-4">
      {/* Legend + Active Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#0F172A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#047857]" />
            {t.passportPage.progressLegendOverall}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" />
            {t.passportPage.progressLegendPhysical}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
            {t.passportPage.progressLegendTechnical}
          </span>
        </div>
        {activePoint && (
          <div className="rounded-xl bg-[#EEF3F0] px-3 py-1 text-xs font-semibold text-[#0F172A] tabular-nums">
            {pick(activePoint.period)}: {activePoint.overall}/100
          </div>
        )}
      </div>

      {/* SVG Chart */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="fskTrendArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#047857" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[50, 65, 80, 95].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 10}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="central"
                  className="fill-[#64748B] text-[10px] tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          {areaPath && (
            <path
              d={areaPath}
              fill="url(#fskTrendArea)"
              className="transition-opacity duration-700"
              style={{ opacity: inView || reduced ? 1 : 0 }}
            />
          )}

          {/* Secondary Lines */}
          <polyline
            fill="none"
            stroke="#1D4ED8"
            strokeWidth={2}
            strokeDasharray="5 4"
            points={physicalPts}
            className="transition-opacity duration-700"
            style={{ opacity: inView || reduced ? 0.85 : 0 }}
          />
          <polyline
            fill="none"
            stroke="#D97706"
            strokeWidth={2}
            strokeDasharray="3 3"
            points={technicalPts}
            className="transition-opacity duration-700"
            style={{ opacity: inView || reduced ? 0.85 : 0 }}
          />

          {/* Primary Line */}
          <polyline
            fill="none"
            stroke="#047857"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={overallPts}
            className="transition-opacity duration-500"
            style={{ opacity: inView || reduced ? 1 : 0 }}
          />

          {/* Interactive Data Points */}
          {milestones.map((m, idx) => {
            const cx = getX(idx);
            const cy = getY(m.overall);
            const active = hoveredIdx === idx;
            return (
              <g
                key={idx}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={active ? 7 : 5}
                  fill="#047857"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  className="transition-all duration-200"
                />
                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  className="fill-[#475569] text-[10px] font-medium"
                >
                  {pick(m.period)}
                </text>
              </g>
            );
          })}
        </svg>

        {activePoint && (
          <p className="mt-2 border-t border-[#E2E8F0] pt-2 text-xs text-[#475569] text-start">
            <span className="font-semibold text-[#0F172A]">{pick(activePoint.period)}: </span>
            {pick(activePoint.note)}
          </p>
        )}
      </div>
    </div>
  );
};
