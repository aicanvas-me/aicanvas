'use client';

import { motion } from 'framer-motion';
import { tokens } from '../../../tokens';
import { mq } from '../../../components/lib/responsive';
import { useCascadeProps } from '../../../components/lib/motion';
import { TelemetryRow } from '../TelemetryRow';
import { RadarChart } from '../../../components/RadarChart';
import { SystemStatus } from '../SystemStatus';
import { VehiclesTable } from '../VehiclesTable';
import { CommsLog } from '../CommsLog';
import { NextDestination } from '../NextDestination';

export function OverviewSection({ startIndex = 0 }) {
  const row0 = useCascadeProps(startIndex);
  const row1 = useCascadeProps(startIndex + 1);
  const row2 = useCascadeProps(startIndex + 2);
  const row3 = useCascadeProps(startIndex + 3);

  return (
    <>
      <motion.div {...row0}>
        <TelemetryRow />
      </motion.div>

      <motion.div {...row1}>
        <NextDestination />
      </motion.div>

      <motion.div {...row2} className="mc-pane-row" style={{ display: 'flex', gap: tokens.spacing[5] }}>
        <RadarChart
          className="mc-pane-primary"
          style={{ flex: '0 0 calc(60% - 10px)', minWidth: 0 }}
          label="/// Systems"
          title="Ship Diagnostics"
          description="Nominal vs critical thresholds"
        />
        <SystemStatus />
      </motion.div>

      <motion.div {...row3} className="mc-pane-row" style={{ display: 'flex', gap: tokens.spacing[5] }}>
        <VehiclesTable className="mc-pane-primary" />
        <CommsLog />
      </motion.div>

      <style>{`
        ${mq.md} {
          /* Dual-pane rows stack one column; panels with a fixed flex-basis
             (60% / 65%) reset to full width. Tighter row gap on the stack. */
          .mc-pane-row {
            flex-direction: column !important;
            gap: ${tokens.spacing[3]} !important;
          }
          .mc-pane-primary {
            flex: 1 1 auto !important;
            width: 100% !important;
          }
        }
      `}</style>
    </>
  );
}
