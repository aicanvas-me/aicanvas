'use client';

import { tokens } from '../../tokens';
import { mq } from '../../components/lib/responsive';
import { StatTile } from '../../components/StatTile';
import { nowTransmittingStats } from './data';

export function TransmitStats() {
  return (
    <div className="sr-stats-strip" style={{ display: 'flex', gap: 0 }}>
      {nowTransmittingStats.map((stat, i) => (
        <StatTile
          key={stat.code}
          className="sr-stat-tile"
          code={stat.code}
          label={stat.label}
          value={stat.value}
          unit={stat.unit}
          delta={stat.delta}
          polarity={stat.polarity}
          deltaLabel={stat.deltaLabel}
          live
          style={{ marginLeft: i > 0 ? -1 : 0 }}
        />
      ))}

      <style>{`
        ${mq.md} {
          .sr-stats-strip {
            overflow-x: auto !important;
          }
          .sr-stat-tile {
            flex: 0 0 auto !important;
            min-width: calc(${tokens.spacing[12]} * 3) !important;
          }
        }
      `}</style>
    </div>
  );
}
