'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { MenuIcon } from '@/app/_icons/icons/menu';
import { CircleUser } from '@/app/_icons/icons/circle-user';
import { Gear } from '@/app/_icons/icons/gear';
import { KeyboardIcon } from '@/app/_icons/icons/keyboard';
import { LogOut } from '@/app/_icons/icons/log-out';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import { mq } from '../../components/lib/responsive';
import { useCascadeProps } from '../../components/lib/motion';
import { IconButton } from '../../components/IconButton';
import { Drawer, DrawerBody } from '../../components/Drawer';
import { UserCard } from '../../components/UserCard';
import type { UserCardProps } from '../../components/UserCard';
import type { UserMenuItem } from '../../components/UserMenu';
import { AndromedaIcon } from '../../AndromedaIcon';

const DEFAULT_USER_MENU_ITEMS: UserMenuItem[] = [
  { id: 'profile', label: 'Profile', icon: CircleUser },
  { id: 'preferences', label: 'Preferences', icon: Gear },
  { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: KeyboardIcon },
  { id: 'sep1', type: 'separator' },
  { id: 'signout', label: 'Sign Out', icon: LogOut },
];

function Brand({ templateName, iconSize }: { templateName: string; iconSize: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[3], minWidth: 0 }}>
      <AndromedaIcon size={iconSize} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1], minWidth: 0 }}>
        <span style={{
          fontFamily: tokens.typography.fontMono,
          fontSize: tokens.typography.size.xs,
          color: themeColor.text.primary,
          textTransform: 'uppercase',
          letterSpacing: tokens.typography.tracking.widest,
          fontWeight: tokens.typography.weight.semibold,
        }}>
          Andromeda
        </span>
        <span style={{
          fontFamily: tokens.typography.fontMono,
          fontSize: tokens.typography.size.xs,
          color: themeColor.text.muted,
          textTransform: 'uppercase',
          letterSpacing: tokens.typography.tracking.widest,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {templateName}
        </span>
      </div>
    </div>
  );
}

// Cascade index 0: outside the cascade the bar pops in alone before hydration.
export function MobileTopBar({ templateName, onMenuOpen, menuOpen = false }: {
  templateName: string;
  onMenuOpen?: () => void;
  menuOpen?: boolean;
}) {
  const cascade = useCascadeProps(0);
  return (
    <motion.div
      {...cascade}
      className="amc-topbar"
      style={{
        position: 'relative',
        height: tokens.layout.headerHeight,
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: tokens.spacing[3],
        padding: `0 ${tokens.spacing[4]}`,
        background: themeColor.surface.raised,
        borderBottom: `${tokens.border.thin} ${themeColor.border.subtle}`,
        display: 'none',
      }}
    >
      <Brand templateName={templateName} iconSize={22} />
      <IconButton
        variant="ghost"
        size="lg"
        icon={MenuIcon}
        aria-label="Open navigation"
        aria-expanded={menuOpen}
        data-state={menuOpen ? 'open' : 'closed'}
        onClick={onMenuOpen}
        style={{
          flexShrink: 0,
          ...(menuOpen
            ? { background: themeColor.surface.active, color: themeColor.text.primary }
            : null),
        }}
      />
      <style>{`
        ${mq.md} { .amc-topbar { display: flex !important; } }
      `}</style>
    </motion.div>
  );
}

type MobileDrawerUser = Pick<UserCardProps, 'name' | 'role' | 'src' | 'status'> & {
  items?: UserCardProps['items'];
};

export function MobileDrawer({ open, onOpenChange, templateName, user, children }: {
  open: boolean;
  onOpenChange?: (next: boolean) => void;
  templateName: string;
  user?: MobileDrawerUser;
  children?: ReactNode;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} side="left" size="70vw">
      <div style={{
        position: 'relative',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacing[3],
        padding: `${tokens.spacing[4]} ${tokens.spacing[3]}`,
        borderBottom: `${tokens.border.thin} ${themeColor.border.subtle}`,
      }}>
        <Brand templateName={templateName} iconSize={28} />
      </div>

      <DrawerBody style={{ padding: 0 }}>
        {children}
      </DrawerBody>

      {user ? (
        <div style={{
          position: 'relative',
          flexShrink: 0,
          borderTop: `${tokens.border.thin} ${themeColor.border.subtle}`,
        }}>
          <UserCard
            name={user.name}
            role={user.role}
            src={user.src}
            status={user.status ?? 'online'}
            items={user.items ?? DEFAULT_USER_MENU_ITEMS}
            placement="top"
            align="stretch"
          />
        </div>
      ) : null}
    </Drawer>
  );
}
