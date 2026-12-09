'use client';

import { useState } from 'react';
import { Refresh } from '@/app/_icons/icons/refresh';
import { CircleCheck } from '@/app/_icons/icons/circle-check';
import { EyeOff } from '@/app/_icons/icons/eye-off';
import { Gear } from '@/app/_icons/icons/gear';
import { KeyboardIcon } from '@/app/_icons/icons/keyboard';
import { LogOut } from '@/app/_icons/icons/log-out';
import { CircleUser } from '@/app/_icons/icons/circle-user';
import { TriangleAlert } from '@/app/_icons/icons/triangle-alert';
import { CircleX } from '@/app/_icons/icons/circle-x';
import { motion, LayoutGroup } from 'framer-motion';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import { mq } from '../../components/lib/responsive';
import { CornerMarkers } from '../../components/CornerMarkers';
import { Badge } from '../../components/Badge';
import { IconButton } from '../../components/IconButton';
import { NavItem } from '../../components/NavItem';
import { Tooltip } from '../../components/Tooltip';
import { UserMenu } from '../../components/UserMenu';
import type { UserMenuItem } from '../../components/UserMenu';
import { MobileTopBar, MobileDrawer } from '../_shared/TemplateMobileChrome';
import { useCascadeProps } from '../../components/lib/motion';
import { AndromedaIcon } from '../../AndromedaIcon';
import { OrderMetadataPanel } from './OrderMetadataPanel';
import { SlaPanel } from './SlaPanel';
import { ItemsPanel } from './ItemsPanel';
import { order, pageMetrics, navItems } from './data';

function HoverStyles() {
  return (
    <style>{`
      /* off-token: 'ease' keyword (no matching Andromeda easing token) — left literal */
      .so-nav        { transition: color 140ms ease; }
      .so-nav:hover  { color: ${themeColor.text.primary} !important; }
    `}</style>
  );
}

function SoDrawerNav({ onNavigate }: { onNavigate: () => void }) {
  return (
    <LayoutGroup id="so-drawer-nav">
      <nav style={{ display: 'flex', flexDirection: 'column' }}>
        {navItems.map((label, i) => (
          <NavItem key={label} label={label} active={i === 0} onClick={onNavigate} />
        ))}
      </nav>
    </LayoutGroup>
  );
}

function NavLinks({ orientation = 'horizontal', onNavigate }: {
  orientation?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
}) {
  const vertical = orientation === 'vertical';
  return (
    <nav
      style={{
        display: 'flex',
        flexDirection: vertical ? 'column' : 'row',
        alignItems: vertical ? 'stretch' : 'center',
        gap: vertical ? tokens.spacing[1] : tokens.spacing[5],
      }}
    >
      {navItems.map((label, i) => {
        const active = i === 0;
        return (
          <button
            key={label}
            type="button"
            className="so-nav"
            onClick={onNavigate}
            style={{
              position: 'relative',
              padding: vertical
                ? `${tokens.spacing[3]} ${tokens.spacing[4]}`
                : `${tokens.spacing[2]} 0`,
              background: vertical && active ? themeColor.surface.active : 'transparent',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.sm,
              fontWeight: active ? tokens.typography.weight.semibold : tokens.typography.weight.regular,
              color: active ? themeColor.text.primary : themeColor.text.muted,
              textTransform: 'uppercase',
              letterSpacing: tokens.typography.tracking.wider,
            }}
          >
            {label}
            {active ? (
              <span
                aria-hidden
                style={
                  vertical
                    ? {
                        position: 'absolute',
                        left: 0,
                        top: tokens.spacing[2],
                        bottom: tokens.spacing[2],
                        width: '2px',
                        background: themeColor.accent[300],
                      }
                    : {
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: '-2px',
                        height: '2px',
                        background: themeColor.accent[300],
                      }
                }
              />
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

const userMenuItems: UserMenuItem[] = [
  { id: 'profile',     label: 'Profile',             icon: CircleUser },
  { id: 'preferences', label: 'Preferences',         icon: Gear },
  { id: 'shortcuts',   label: 'Keyboard Shortcuts',  icon: KeyboardIcon },
  { id: 'sep1',        type: 'separator' },
  { id: 'signout',     label: 'Sign Out',            icon: LogOut },
];

function TopBar() {
  return (
    <header
      className="so-topbar"
      style={{
        position: 'relative',
        height: tokens.layout.headerHeight,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacing[5],
        padding: `0 ${tokens.spacing[6]}`,
        background: themeColor.surface.raised,
      }}
    >
      <CornerMarkers />

      <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[3], flexShrink: 0 }}>
        <AndromedaIcon size={tokens.iconSize.xl} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
          <span
            style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.xs,
              color: themeColor.text.primary,
              textTransform: 'uppercase',
              letterSpacing: tokens.typography.tracking.widest,
              fontWeight: tokens.typography.weight.semibold,
            }}
          >
            Andromeda
          </span>
          <span
            style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.xs,
              color: themeColor.text.muted,
              textTransform: 'uppercase',
              letterSpacing: tokens.typography.tracking.widest,
            }}
          >
            Service Order
          </span>
        </div>
      </div>

      <span className="so-nav-divider" aria-hidden style={{ width: 'var(--andromeda-border-width, 1px)', height: tokens.spacing[6], background: themeColor.border.base, flexShrink: 0 }} />

      <div className="so-inline-nav" style={{ display: 'flex', alignItems: 'center' }}>
        <NavLinks orientation="horizontal" />
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[3] }}>
        <Badge variant="accent">Live Connection</Badge>
        <span
          className="so-connection"
          style={{
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.sm,
            color: themeColor.text.secondary,
            letterSpacing: tokens.typography.tracking.wider,
          }}
        >
          {order.connection}
        </span>
        <UserMenu
          name="OPS-01"
          src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          status="online"
          items={userMenuItems}
          placement="bottom"
          align="end"
        />
      </div>

      <style>{`
        ${mq.md} {
          /* Below md the desktop TopBar is replaced entirely by the shared
             MobileTopBar (brand + hamburger); hide it so the mobile chrome
             matches the other Andromeda templates. */
          .so-topbar { display: none !important; }
        }
      `}</style>
    </header>
  );
}

function PageHeaderStrip() {
  return (
    <div
      className="so-page-header"
      style={{
        position: 'relative',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: tokens.spacing[3],
        padding: `${tokens.spacing[3]} ${tokens.spacing[6]}`,
        background: themeColor.surface.raised,
      }}
    >
      <CornerMarkers />

      <span
        style={{
          fontFamily: tokens.typography.fontMono,
          fontSize: tokens.typography.size.md,
          fontWeight: tokens.typography.weight.semibold,
          color: themeColor.text.primary,
          letterSpacing: tokens.typography.tracking.wider,
          textTransform: 'uppercase',
        }}
      >
        Contract Registry
      </span>

      <div className="so-page-header-spacer" style={{ flex: 1 }} />

      <div className="so-page-header-cluster" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: tokens.spacing[5] }}>
        {[
          { label: 'Issues',    value: pageMetrics[0].value, icon: TriangleAlert,      color: themeColor.orange[300] },
          { label: 'Accidents', value: pageMetrics[2].value, icon: CircleX,      color: themeColor.red[300]    },
          { label: 'Resolved',  value: pageMetrics[1].value, icon: CircleCheck,  color: themeColor.accent[300] },
        ].map(({ label, value, icon: Icon, color }) => (
          <span
            key={label}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: tokens.spacing[2],
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.sm,
              color,
              letterSpacing: tokens.typography.tracking.wider,
              textTransform: 'uppercase',
            }}
          >
            <Icon size={14} style={{ color }} />
            {label}
            <span style={{ color }}>{value}</span>
          </span>
        ))}

        <span aria-hidden style={{ width: 'var(--andromeda-border-width, 1px)', height: tokens.spacing[5], background: themeColor.border.base }} />

        <Tooltip label="Refresh"><IconButton aria-label="Refresh" variant="ghost" size="sm" icon={Refresh} /></Tooltip>
        <Tooltip label="Hide"><IconButton aria-label="Hide"    variant="ghost" size="sm" icon={EyeOff} /></Tooltip>
      </div>

      <style>{`
        ${mq.md} {
          /* Tighten the inline padding + KPI gaps so the wrapped cluster
             doesn't run past the panel edges on a narrow row. */
          .so-page-header { padding: ${tokens.spacing[3]} ${tokens.spacing[4]} !important; }
          .so-page-header-cluster { gap: ${tokens.spacing[3]} !important; }
        }
        ${mq.sm} {
          /* Title takes the full first line; the KPI/action cluster drops
             to its own line and starts from the left instead of pinning
             right, so it reads as a tidy stacked block on a phone. */
          .so-page-header-spacer { display: none !important; }
          .so-page-header-cluster { flex-basis: 100% !important; }
        }
      `}</style>
    </div>
  );
}

export default function ServiceOrder() {
  const topBarMotion         = useCascadeProps(0);
  const pageHeaderMotion     = useCascadeProps(1);
  const orderMetaMotion      = useCascadeProps(2);
  const slaMotion            = useCascadeProps(3);
  const itemsMotion          = useCascadeProps(4);

  const [navOpen, setNavOpen] = useState(false);

  return (
    <div
      className="so-shell"
      style={{
        display: 'flex',
        flexDirection: 'column',
        // Not 100vh: the shell fills its parent, and 100vh overflows below a top bar.
        height: '100%',
        // Not 100vw: it includes the scrollbar gutter and clips the right padding.
        width: '100%',
        background: themeColor.surface.base,
        fontFamily: tokens.typography.fontSans,
        color: themeColor.text.primary,
        overflow: 'hidden',
        gap: tokens.spacing[3],
        padding: tokens.spacing[6],
        boxSizing: 'border-box',
      }}
    >
      <HoverStyles />
      <MobileTopBar templateName="Service Order" onMenuOpen={() => setNavOpen(true)} menuOpen={navOpen} />
      <motion.div {...topBarMotion} style={{ flexShrink: 0 }}>
        <TopBar />
      </motion.div>
      <motion.div {...pageHeaderMotion} style={{ flexShrink: 0 }}>
        <PageHeaderStrip />
      </motion.div>

      <main
        className="so-main"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: tokens.spacing[3],
          minHeight: 0,
          overflowY: 'auto',
        }}
      >
        <div
          className="so-bento"
          style={{
            display: 'grid',
            // minmax(0, …): without the 0 wide content pushes its track past the frame.
            gridTemplateColumns: 'minmax(0, 1fr) 400px',
            gap: tokens.spacing[3],
          }}
        >
          <motion.div {...orderMetaMotion} style={{ minWidth: 0 }}>
            <OrderMetadataPanel />
          </motion.div>
          <motion.div {...slaMotion} style={{ minWidth: 0 }}>
            <SlaPanel />
          </motion.div>
        </div>

        <motion.div {...itemsMotion} style={{ minWidth: 0 }}>
          <ItemsPanel />
        </motion.div>
      </main>

      <MobileDrawer
        open={navOpen}
        onOpenChange={setNavOpen}
        templateName="Service Order"
        user={{
          name: 'OPS-01',
          role: 'Service Desk',
          src: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
          items: userMenuItems,
        }}
      >
        <SoDrawerNav onNavigate={() => setNavOpen(false)} />
      </MobileDrawer>

      <style>{`
        /* Standalone hosts (a CLI install into a fresh app): pin the shell to the
           viewport exactly like the on-site preview does — the dashboard owns the
           screen, panels scroll internally, the sidebar stays full-height, and
           the host page never shows through. The AI Canvas preview opts out via
           .aic-tpl-host: there the surrounding shell sizes this element. The
           mobile block below still releases the pin on phones. */
        .so-shell { height: 100dvh !important; min-height: 100dvh; }
        .aic-tpl-host .so-shell { height: 100% !important; min-height: 0; }
        ${mq.md} {
          /* Below md the shell releases its desktop pin: it grows to content
             height and the ROUTE COLUMN scrolls the page as one document
             (matches resource-planning). The inner <main> stops being a
             fixed-height scroller so there's no nested scroller on a phone. */
          .so-shell {
            height: auto !important;
            min-height: 100dvh !important;
            overflow: visible !important;
          }
          /* The on-site opt-out above is more specific than .so-shell, so the
             phone release must be repeated at that specificity or the site's
             mobile preview would stay pinned. */
          .aic-tpl-host .so-shell { height: auto !important; }
          .so-main { overflow-y: visible !important; }
          /* Bento collapses to a single column; the two panels stack
             top-to-bottom (metadata, then SLA) in source order. */
          .so-bento { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}
