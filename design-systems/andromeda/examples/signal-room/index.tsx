'use client';

import { useState } from 'react';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import { mq } from '../../components/lib/responsive';
import { useCascadeProps } from '../../components/lib/motion';
import { Sidebar, SidebarNav } from './Sidebar';
import { Header } from './Header';
import { NowTransmitting } from './NowTransmitting';
import { TransmitStats } from './TransmitStats';
import { MixesRow } from './MixesRow';
import { RecentTransmissions } from './RecentTransmissions';
import { LevelsPanel } from './LevelsPanel';
import { Transport } from './Transport';
import { nowPlaying } from './data';
import type { Mix, PlayerTrack, Transmission } from './data';
import { motion } from 'framer-motion';
import { MobileTopBar, MobileDrawer } from '../_shared/TemplateMobileChrome';

const parseDur = (d: string) => {
  const [m, s] = String(d).split(':').map(Number);
  return (m || 0) * 60 + (s || 0);
};
const mixToNowPlaying = (mix: Mix): PlayerTrack => ({
  title: mix.name, subtitle: mix.desc, code: mix.code, cover: mix.image, duration: 221, plays: mix.plays,
});
const recToNowPlaying = (r: Transmission): PlayerTrack => ({
  title: r.track, subtitle: r.artist, code: r.id, cover: null, duration: parseDur(r.duration), plays: r.plays,
});

export default function SignalRoom() {
  const [activeNav, setActiveNav] = useState('library');
  const [navOpen, setNavOpen] = useState(false);

  const [current, setCurrent] = useState<PlayerTrack>(() => ({
    title: nowPlaying.track,
    subtitle: nowPlaying.artist,
    code: nowPlaying.code,
    cover: null,
    duration: nowPlaying.duration,
    plays: nowPlaying.plays,
  }));
  const [isPlaying, setIsPlaying] = useState(true);
  const togglePlay = () => setIsPlaying((p) => !p);
  const playMix = (mix: Mix) => {
    if (current.code === mix.code) togglePlay();
    else { setCurrent(mixToNowPlaying(mix)); setIsPlaying(true); }
  };
  const playRec = (r: Transmission) => {
    if (current.code === r.id) togglePlay();
    else { setCurrent(recToNowPlaying(r)); setIsPlaying(true); }
  };

  const sidebarMotion   = useCascadeProps(0);
  const headerMotion    = useCascadeProps(1);
  const nowMotion       = useCascadeProps(2);
  const statsMotion     = useCascadeProps(3);
  const mixesMotion     = useCascadeProps(4);
  const splitMotion     = useCascadeProps(5);
  const transportMotion = useCascadeProps(6);

  const handleNavChange = (id: string) => { setActiveNav(id); setNavOpen(false); };

  return (
    <div
      className="sr-shell"
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        // A transparent shell lets a white host page bleed through every gutter.
        background: themeColor.surface.base,
        fontFamily: tokens.typography.fontSans,
        color: themeColor.text.primary,
        overflow: 'hidden',
        gap: tokens.spacing[4],
        padding: tokens.spacing[4],
        boxSizing: 'border-box',
      }}
    >
      <Sidebar
        className="sr-sidebar"
        activeNav={activeNav}
        onNavChange={handleNavChange}
        motionProps={sidebarMotion}
      />

      <div
        className="sr-main-col"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,
          gap: tokens.spacing[4],
        }}
      >
        <MobileTopBar
          templateName="Signal Room"
          onMenuOpen={() => setNavOpen(true)}
          menuOpen={navOpen}
        />
        <Header
          sectionTitle="Library"
          motionProps={headerMotion}
        />

        <main
          className="sr-main"
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: tokens.spacing[5],
            paddingRight: tokens.spacing[2],
            boxSizing: 'border-box',
          }}
        >
          <motion.div {...nowMotion}>
            <NowTransmitting />
          </motion.div>

          <motion.div {...statsMotion}>
            <TransmitStats />
          </motion.div>

          <motion.div {...mixesMotion}>
            <MixesRow onPlay={playMix} currentCode={current.code} isPlaying={isPlaying} />
          </motion.div>

          <motion.div
            {...splitMotion}
            className="sr-split"
            style={{ display: 'flex', gap: tokens.spacing[5], alignItems: 'stretch' }}
          >
            <RecentTransmissions onPlay={playRec} currentCode={current.code} isPlaying={isPlaying} />
            <div className="sr-levels" style={{ flex: '0 0 360px', display: 'flex', minWidth: 0 }}>
              <LevelsPanel />
            </div>
          </motion.div>
        </main>

        <Transport
          motionProps={transportMotion}
          current={current}
          isPlaying={isPlaying}
          onTogglePlay={togglePlay}
        />
      </div>

      <MobileDrawer
        open={navOpen}
        onOpenChange={setNavOpen}
        templateName="Signal Room"
        user={{
          name: 'Kerem Alkan',
          role: 'Engineer · Premium',
          src: 'https://images.unsplash.com/photo-1669287731461-bd8ce3126710?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
          status: 'online',
        }}
      >
        <SidebarNav
          activeNav={activeNav}
          onNavChange={handleNavChange}
          layoutGroupId="signal-room-drawer-nav"
        />
      </MobileDrawer>

      <style>{`
        /* Standalone hosts (a CLI install into a fresh app): pin the shell to the
           viewport exactly like the on-site preview does — the dashboard owns the
           screen, panels scroll internally, the sidebar stays full-height, and
           the host page never shows through. The AI Canvas preview opts out via
           .aic-tpl-host: there the surrounding shell sizes this element. The
           mobile block below still releases the pin on phones. */
        .sr-shell { height: 100dvh !important; min-height: 100dvh; }
        .aic-tpl-host .sr-shell { height: 100% !important; min-height: 0; }
        ${mq.md} {
          /* Stack the shell AND release its desktop 100vh pin: below md the
             page grows to its stacked height and the route column scrolls it as
             one (no nested inner scroller, no blank strip). The Transport floats
             at the bottom via position:fixed with a 12px inset on every edge,
             and renders its own in-flow measured spacer for clearance (see
             Transport.tsx) — so nothing here needs to reserve bottom room. */
          .sr-shell {
            flex-direction: column !important;
            height: auto !important;
            min-height: 100dvh !important;
            overflow: visible !important;
            gap: ${tokens.spacing[3]} !important;
            padding: ${tokens.spacing[3]} !important;
          }
          /* The on-site opt-out above is more specific than .sr-shell, so the
             phone release must be repeated at that specificity or the site's
             mobile preview would stay pinned. */
          .aic-tpl-host .sr-shell { height: auto !important; }
          /* Desktop sidebar hidden — its content lives in the Drawer. */
          .sr-sidebar { display: none !important; }
          .sr-main-col { overflow: visible !important; gap: ${tokens.spacing[3]} !important; }
          /* Clearance for the fixed mobile player is NOT reserved here with a
             guessed padding — the Transport renders its own in-flow spacer
             sized to the player's real measured height (see Transport.tsx), so
             the last row scrolls to just above the floating player with no
             overlap and no oversized gap. */
          .sr-main { flex: 0 0 auto !important; overflow-y: visible !important; padding-right: 0 !important; }
          /* Recent/Levels dual-pane collapses to one column; the levels panel
             releases its fixed 360px column and flows full-width below the
             transmissions table. */
          .sr-split { flex-direction: column !important; gap: ${tokens.spacing[4]} !important; }
          .sr-levels { flex: 1 1 auto !important; }
        }
      `}</style>
    </div>
  );
}
