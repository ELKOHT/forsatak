import React from 'react';
import { useI18n } from '../../context/I18nContext';
import { useInView, usePrefersReducedMotion } from '../../hooks/useMotion';
import type { SkillMetrics } from '../../types/domain';

interface SkillRadarChartProps {
  skills: SkillMetrics;
  primaryLabel?: string;
  compareSkills?: SkillMetrics;
  compareLabel?: string;
  size?: number;
}

const AXES: (keyof SkillMetrics)[] = [
  'speed',
  'stamina',
  'technique',
  'tactics',
  'teamwork',
  'discipline',
];

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({
  skills,
  primaryLabel,
  compareSkills,
  compareLabel,
  size = 300,
}) => {
  const { t } = useI18n();
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const reduced = usePrefersReducedMotion();
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size * 0.31;
  const rings = [20, 40, 60, 80, 100];

  const getPolygonPoints = (data: SkillMetrics, scale = 1) =>
    AXES.map((axis, idx) => {
      const angle = (Math.PI * 2 * idx) / AXES.length - Math.PI / 2;
      const ratio = (Math.max(0, Math.min(100, data[axis])) / 100) * scale;
      const pt = polarToCartesian(cx, cy, maxRadius * ratio, angle);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(' ');

  const animScale = inView || reduced ? 1 : 0.15;

  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[320px] overflow-visible"
        role="img"
        aria-label={t.showcase.radarTitle}
      >
        {/* Concentric grid polygons */}
        {rings.map((ring) => {
          const r = (maxRadius * ring) / 100;
          const pts = AXES.map((_, idx) => {
            const angle = (Math.PI * 2 * idx) / AXES.length - Math.PI / 2;
            const p = polarToCartesian(cx, cy, r, angle);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 100 ? '#F8FAF9' : 'none'}
              stroke="#E2E8F0"
              strokeWidth={1}
            />
          );
        })}

        {/* Axis spokes & vertex labels */}
        {AXES.map((axis, idx) => {
          const angle = (Math.PI * 2 * idx) / AXES.length - Math.PI / 2;
          const edge = polarToCartesian(cx, cy, maxRadius, angle);
          const labelPt = polarToCartesian(cx, cy, maxRadius + 28, angle);
          const cos = Math.cos(angle);
          const textAnchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';

          return (
            <g key={axis}>
              <line
                x1={cx}
                y1={cy}
                x2={edge.x}
                y2={edge.y}
                stroke="#E2E8F0"
                strokeWidth={1}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={textAnchor}
                dominantBaseline="central"
                className="fill-[#0F172A] text-[11px] font-semibold"
              >
                {t.skills[axis]} ({skills[axis]})
              </text>
            </g>
          );
        })}

        {/* Comparison overlay */}
        {compareSkills && (
          <polygon
            points={getPolygonPoints(compareSkills, animScale)}
            fill="#D97706"
            fillOpacity={0.18}
            stroke="#D97706"
            strokeWidth={2}
            strokeDasharray="4 3"
            className="transition-all duration-700 ease-out"
          />
        )}

        {/* Primary athlete polygon */}
        <polygon
          points={getPolygonPoints(skills, animScale)}
          fill="#047857"
          fillOpacity={0.22}
          stroke="#047857"
          strokeWidth={2.5}
          className="transition-all duration-700 ease-out"
        />

        {/* Vertex dots */}
        {AXES.map((axis, idx) => {
          const angle = (Math.PI * 2 * idx) / AXES.length - Math.PI / 2;
          const ratio = (Math.max(0, Math.min(100, skills[axis])) / 100) * animScale;
          const pt = polarToCartesian(cx, cy, maxRadius * ratio, angle);
          return (
            <circle
              key={`dot-${axis}`}
              cx={pt.x}
              cy={pt.y}
              r={3.5}
              fill="#047857"
              stroke="#FFFFFF"
              strokeWidth={1.5}
              className="transition-all duration-700 ease-out"
            />
          );
        })}
      </svg>

      {(primaryLabel || compareLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          {primaryLabel && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#047857]" />
              {primaryLabel}
            </span>
          )}
          {compareLabel && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
              {compareLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
