import React from 'react';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP } from '../../data/taxonomy';
import type { MinyaLocationId } from '../../types/domain';
import { Badge } from '../ui/Badge';

interface DistributionRow {
  locationId: MinyaLocationId;
  athletesCount: number;
  footballCount: number;
}

interface DistributionBarChartProps {
  rows: DistributionRow[];
}

export const DistributionBarChart: React.FC<DistributionBarChartProps> = ({ rows }) => {
  const { t, pick } = useI18n();
  const maxVal = Math.max(...rows.map((r) => r.athletesCount), 1);

  return (
    <div className="space-y-2.5">
      {rows.map((row) => {
        const loc = MINYA_LOCATION_MAP[row.locationId];
        const totalWidthPct = Math.round((row.athletesCount / maxVal) * 100);
        const footballPct = Math.round((row.footballCount / row.athletesCount) * 100);
        const typeTone = loc.type === 'markaz' ? 'slate' : loc.type === 'new_city' ? 'amber' : 'navy';

        return (
          <div key={row.locationId} className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#0F172A]">{pick(loc.name)}</span>
                <Badge tone={typeTone} className="text-[10px] px-2 py-0">
                  {t.locationTypes[loc.type]}
                </Badge>
              </div>
              <span className="font-medium text-[#475569] tabular-nums">
                {row.athletesCount} ({footballPct}% ⚽)
              </span>
            </div>
            <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="h-2.5 w-full rounded-full bg-[#EEF3F0]">
              <rect
                x="0"
                y="0"
                width={totalWidthPct}
                height="6"
                rx="3"
                fill={loc.type === 'markaz' ? '#047857' : '#0F2942'}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
