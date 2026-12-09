'use client';

import { useEffect, useState } from 'react';
import { tokens } from '../../tokens';
import { mq } from '../../components/lib/responsive';
import { StatTile } from '../../components/StatTile';
import { useReducedMotion } from '../../components/lib/motion';
import { telemetryStats } from './data';

const DRIFT_INTERVAL_MS = 2000;
const DRIFT_FACTOR = 0.001;
const RECENTRE_FACTOR = 0.05;

export function TelemetryRow() {
  const reducedMotion = useReducedMotion();
  const [stats, setStats] = useState(telemetryStats);

  useEffect(() => {
    if (reducedMotion) return;

    const id = setInterval(() => {
      setStats((current) => current.map((s, i) => {
        const num = parseFloat(s.value);
        if (Number.isNaN(num)) return s;

        const original = parseFloat(telemetryStats[i].value);
        const decimals = (s.value.split('.')[1] || '').length;

        // Without the re-centre the random walk wanders far off over a long session.
        const drift = num * DRIFT_FACTOR * (Math.random() - 0.5) * 2;
        const recentre = (original - num) * RECENTRE_FACTOR;
        const next = num + drift + recentre;

        return { ...s, value: next.toFixed(decimals) };
      }));
    }, DRIFT_INTERVAL_MS);

    return () => clearInterval(id);
  }, [reducedMotion]);

  return (
    <div className="mc-telemetry-strip" style={{ display: 'flex', gap: 0 }}>
      {stats.map((stat, i) => (
        <StatTile
          key={stat.code}
          className="mc-stat-tile"
          code={stat.code}
          label={stat.label}
          value={stat.value}
          unit={stat.unit}
          delta={stat.delta}
          deltaLabel={stat.deltaLabel}
          liveRoll
          style={{ marginLeft: i > 0 ? -1 : 0 }}
        />
      ))}

      <style>{`
        ${mq.md} {
          .mc-telemetry-strip {
            overflow-x: auto !important;
          }
          .mc-stat-tile {
            flex: 0 0 auto !important;
            min-width: calc(${tokens.spacing[12]} * 3) !important;
          }
        }
      `}</style>
    </div>
  );
}
