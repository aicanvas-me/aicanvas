'use client';

import { useEffect, useState } from 'react';
import { Pin } from '@/app/_icons/icons/pin';
import { X } from '@/app/_icons/icons/x';
import { ArrowUpRight } from '@/app/_icons/icons/arrow-up-right';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import { mq } from '../../components/lib/responsive';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { Tag } from '../../components/Tag';
import { Tooltip } from '../../components/Tooltip';
import { HeatGrid } from '../../components/HeatGrid';
import { useReducedMotion } from '../../components/lib/motion';
import { slaRisk } from './data';

const GRID_FINISH_MS    = 800;
const PERCENT_DURATION  = 500;
const CURRENT_DELAY_MS  = GRID_FINISH_MS + PERCENT_DURATION;

function InsetDivider({ side = 'bottom' }) {
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        left: tokens.spacing[3],
        right: tokens.spacing[3],
        [side]: 0,
        height: 'var(--andromeda-border-width, 1px)',
        background: themeColor.border.subtle,
        pointerEvents: 'none',
      }}
    />
  );
}

export function SlaPanel() {
  const INITIAL = slaRisk.value;
  const reducedMotion = useReducedMotion();
  const [liveValue, setLiveValue] = useState(INITIAL);
  const [displayedPct, setDisplayedPct] = useState(0);
  const [showCurrent, setShowCurrent] = useState(false);
  const [driftOn, setDriftOn] = useState(false);

  useEffect(() => {
    let rafId: number | undefined;
    const startTimer = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / PERCENT_DURATION);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplayedPct(Math.round(INITIAL * eased));
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, GRID_FINISH_MS);

    const currentTimer = setTimeout(() => setShowCurrent(true), CURRENT_DELAY_MS);
    const driftTimer = setTimeout(() => setDriftOn(true), CURRENT_DELAY_MS + 400);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(currentTimer);
      clearTimeout(driftTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [INITIAL]);

  useEffect(() => {
    if (!driftOn || reducedMotion) return undefined;
    const id = setInterval(() => {
      setLiveValue((v) => {
        const wander = (Math.random() - 0.5) * 12;
        const pull   = (50 - v) * 0.12;
        return Math.max(32, Math.min(66, Math.round(v + wander + pull)));
      });
    }, 2800);
    return () => clearInterval(id);
  }, [driftOn, reducedMotion]);

  useEffect(() => {
    if (driftOn) setDisplayedPct(Math.round(liveValue));
  }, [liveValue, driftOn]);

  return (
    <Card
      variant="default"
      markerProps={{ color: themeColor.accent[300] }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          padding: `${tokens.spacing[4]} ${tokens.spacing[5]}`,
        }}
      >
        <InsetDivider />
        <span
          style={{
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xl,
            fontWeight: tokens.typography.weight.semibold,
            color: themeColor.text.primary,
            letterSpacing: tokens.typography.tracking.tight,
          }}
        >
          {slaRisk.title}
        </span>
        <div style={{ flex: 1 }} />
        <Tooltip label="Pin"><IconButton aria-label="Pin"   variant="ghost" size="sm" icon={Pin} /></Tooltip>
        <Tooltip label="Close"><IconButton aria-label="Close" variant="ghost" size="sm" icon={X} /></Tooltip>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: tokens.spacing[5],
          padding: `${tokens.spacing[5]} ${tokens.spacing[5]} ${tokens.spacing[4]} ${tokens.spacing[5]}`,
        }}
      >
        <HeatGrid value={liveValue} showValue={false} label="Window risk" />

        <span
          className="so-sla-pct"
          style={{
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size['4xl'],
            fontWeight: tokens.typography.weight.bold,
            color: themeColor.accent[300],
            letterSpacing: tokens.typography.tracking.tight,
            lineHeight: tokens.typography.lineHeight.tight,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {displayedPct}%
        </span>

        <span
          style={{
            display: 'inline-flex',
            opacity: showCurrent ? 1 : 0,
            transform: showCurrent ? 'translateY(0)' : 'translateY(-4px)',
            transition: 'opacity 320ms ease, transform 320ms ease',
          }}
        >
          <Tag variant="default">Current</Tag>
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: tokens.spacing[5],
          padding: `${tokens.spacing[4]} ${tokens.spacing[5]} ${tokens.spacing[5]} ${tokens.spacing[5]}`,
          marginTop: 'auto',
        }}
      >
        <InsetDivider side="top" />
        {[slaRisk.used, slaRisk.remaining].map((stat) => (
          <div
            key={stat.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: tokens.spacing[1],
              minWidth: 0,
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.fontMono,
                fontSize: tokens.typography.size['2xl'],
                fontWeight: tokens.typography.weight.bold,
                color: themeColor.text.primary,
                letterSpacing: tokens.typography.tracking.tight,
                lineHeight: tokens.typography.lineHeight.tight,
              }}
            >
              {stat.value}
            </span>
            <span
              style={{
                fontFamily: tokens.typography.fontMono,
                fontSize: tokens.typography.size.xs,
                color: themeColor.text.muted,
                textTransform: 'uppercase',
                letterSpacing: tokens.typography.tracking.wider,
                lineHeight: tokens.typography.lineHeight.snug,
              }}
            >
              {stat.label}
            </span>
          </div>
        ))}

        <div style={{ flex: 1 }} />
        <Button variant="outline" size="sm" icon={ArrowUpRight} style={{ whiteSpace: 'nowrap' }}>See All</Button>
      </div>

      <style>{`
        ${mq.sm} {
          /* Step the 4xl hero reading down one stop on phones so it doesn't
             overpower the narrow panel (rules → Responsive: only 4xl/5xl
             display sizes step down; the mono UI type stays fixed). */
          .so-sla-pct { font-size: ${tokens.typography.size['3xl']} !important; }
        }
      `}</style>
    </Card>
  );
}
