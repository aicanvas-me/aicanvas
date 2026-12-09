import { ArrowRight } from '@/app/_icons/icons/arrow-right';
import { MapIcon } from '@/app/_icons/icons/map';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import { mq } from '../../components/lib/responsive';
import { Card, CardHeader, CardTitle } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Planet } from '../../components/Planet';

const readouts = [
  { label: 'Target',    value: 'KEPLER-186F' },
  { label: 'Status',    value: 'APPROACHING' },
  { label: 'Distance',  value: '492.3 ly'    },
  { label: 'ETA',       value: '2027.04.18'  },
  { label: 'Bearing',   value: '042.7°'      },
  { label: 'Class',     value: 'M-DWARF'     },
  { label: 'Δv budget', value: '14.2 km/s'   },
];

export function NextDestination() {
  return (
    <Card style={{ flex: 1, minWidth: 0 }}>
      <CardHeader>
        <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
          <span style={{
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xs,
            color: themeColor.text.muted,
            textTransform: 'uppercase',
            letterSpacing: tokens.typography.tracking.widest,
          }}>
            {'/// Heading'}
          </span>
          <CardTitle>Next Destination</CardTitle>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[2] }}>
          <Badge variant="accent">LOCKED</Badge>
          <Button variant="ghost" size="sm">
            Map
            <MapIcon size={14} />
          </Button>
        </div>
      </CardHeader>

      <div
        className="mc-dest-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 1fr) minmax(0, 1fr)',
          gap: tokens.spacing[5],
          padding: `${tokens.spacing[5]} ${tokens.spacing[5]}`,
          alignItems: 'stretch',
        }}
      >
        <div
          className="mc-dest-planet"
          style={{
            position: 'relative',
            minHeight: 280,
            borderRight: `${tokens.border.thin} ${themeColor.border.subtle}`,
            paddingRight: tokens.spacing[5],
          }}
        >
          <Planet particleCount={6500} />
          <span style={{
            position: 'absolute',
            left: 0, bottom: 0,
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xs,
            color: themeColor.text.faint,
            textTransform: 'uppercase',
            letterSpacing: tokens.typography.tracking.widest,
          }}>
            REAL-TIME ROTATION
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[3] }}>
          <div>
            <div style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.xs,
              color: themeColor.text.muted,
              textTransform: 'uppercase',
              letterSpacing: tokens.typography.tracking.widest,
              marginBottom: tokens.spacing[1],
            }}>
              Target body
            </div>
            <div style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size['3xl'],
              fontWeight: tokens.typography.weight.bold,
              color: themeColor.text.primary,
              letterSpacing: tokens.typography.tracking.wider,
              lineHeight: tokens.typography.lineHeight.tight,
            }}>
              KEPLER-186F
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {readouts.map(({ label, value }, i) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  padding: `${tokens.spacing[2]} 0`,
                  borderBottom: i === readouts.length - 1
                    ? 'none'
                    : `${tokens.border.thin} ${themeColor.border.subtle}`,
                }}
              >
                <span style={{
                  fontFamily: tokens.typography.fontMono,
                  fontSize: tokens.typography.size.xs,
                  color: themeColor.text.muted,
                  textTransform: 'uppercase',
                  letterSpacing: tokens.typography.tracking.wider,
                }}>
                  {label}
                </span>
                <span style={{
                  fontFamily: tokens.typography.fontMono,
                  fontSize: tokens.typography.size.sm,
                  color: themeColor.text.primary,
                  letterSpacing: tokens.typography.tracking.wide,
                }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="mc-dest-cta" style={{ display: 'flex', flexWrap: 'wrap', gap: tokens.spacing[2], marginTop: tokens.spacing[2] }}>
            <Button variant="default" size="md">
              ENGAGE TRAJECTORY
              <ArrowRight size={16} />
            </Button>
            <Button variant="ghost" size="md">
              DETAILS
            </Button>
          </div>
        </div>
      </div>

      <style>{`
        ${mq.md} {
          .mc-dest-grid {
            grid-template-columns: minmax(0, 1fr) !important;
            gap: ${tokens.spacing[4]} !important;
            padding: ${tokens.spacing[4]} !important;
          }
          .mc-dest-planet {
            border-right: none !important;
            padding-right: 0 !important;
            border-bottom: ${tokens.border.thin} ${themeColor.border.subtle} !important;
            padding-bottom: ${tokens.spacing[4]} !important;
          }
        }
      `}</style>
    </Card>
  );
}
