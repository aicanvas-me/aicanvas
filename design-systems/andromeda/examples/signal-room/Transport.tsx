'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { MotionProps } from 'framer-motion';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import { mq } from '../../components/lib/responsive';
import { MusicPlayer } from '../../components/MusicPlayer';
import { nowPlaying } from './data';
import type { PlayerTrack } from './data';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type TransportProps = {
  current?: PlayerTrack;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  motionProps?: MotionProps;
};

export function Transport({ current, isPlaying, onTogglePlay, motionProps }: TransportProps) {
  const cur = current ?? {
    title: nowPlaying.track,
    subtitle: nowPlaying.artist,
    cover: null,
  };
  const plays = current?.plays ?? nowPlaying.plays;
  const duration = current?.duration ?? nowPlaying.duration;
  const track = { title: cur.title, subtitle: `${plays} plays`, cover: cur.cover ?? null };

  // Spacer + mobile column gap + shell padding = player height + its bottom inset.
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [playerH, setPlayerH] = useState(0);
  useIsomorphicLayoutEffect(() => {
    const el = outerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setPlayerH(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <motion.div
        {...(motionProps ?? {})}
        ref={outerRef}
        className="sr-transport-outer"
        style={{ position: 'relative', flexShrink: 0 }}
      >
        <MusicPlayer track={track} playing={isPlaying} duration={duration} onTogglePlay={onTogglePlay} />
      </motion.div>

      <div
        aria-hidden
        className="sr-transport-spacer"
        style={{ display: 'none', height: playerH ? `calc(${playerH}px - ${tokens.spacing[3]})` : 0 }}
      />

      <style>{`
        ${mq.md} {
          /* Float the player fixed at the bottom with a 12px inset on every
             edge; padding-top + surface.base give the reveal strip above it. */
          .sr-transport-outer {
            position: fixed !important;
            left: ${tokens.spacing[3]} !important;
            right: ${tokens.spacing[3]} !important;
            bottom: ${tokens.spacing[3]} !important;
            z-index: 20 !important;
            background: ${themeColor.surface.base} !important;
            padding-top: ${tokens.spacing[3]} !important;
          }
          .sr-transport-spacer { display: block !important; }
        }
      `}</style>
    </>
  );
}
