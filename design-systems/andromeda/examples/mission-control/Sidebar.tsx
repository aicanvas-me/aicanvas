import { motion, LayoutGroup } from 'framer-motion';
import { CircleUser } from '@/app/_icons/icons/circle-user';
import { Gear } from '@/app/_icons/icons/gear';
import { KeyboardIcon } from '@/app/_icons/icons/keyboard';
import { LogOut } from '@/app/_icons/icons/log-out';
import { tokens } from '../../tokens';
import { themeColor } from '../../components/lib/utils';
import type { useCascadeProps } from '../../components/lib/motion';
import { CornerMarkers } from '../../components/CornerMarkers';
import { NavItem } from '../../components/NavItem';
import { UserCard } from '../../components/UserCard';
import type { UserMenuItem } from '../../components/UserMenu';
import { AndromedaIcon } from '../../AndromedaIcon';
import { navItems } from './data';

function InsetDivider({ side = 'bottom' }: { side?: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        left: tokens.spacing[3],
        right: tokens.spacing[3],
        [side]: 0,
        height: '1px',
        background: themeColor.border.subtle,
        pointerEvents: 'none',
      }}
    />
  );
}

type SidebarNavProps = {
  activeNav: string;
  onNavChange: (id: string) => void;
  layoutGroupId?: string;
};

const userMenuItems: UserMenuItem[] = [
  { id: 'profile',     label: 'Profile',             icon: CircleUser },
  { id: 'preferences', label: 'Preferences',         icon: Gear },
  { id: 'shortcuts',   label: 'Keyboard Shortcuts',  icon: KeyboardIcon },
  { id: 'sep1',        type: 'separator' },
  { id: 'signout',     label: 'Sign Out',            icon: LogOut },
];

// The aside and the drawer need distinct layoutGroupIds, or the hidden copy takes the animation.
export function SidebarNav({ activeNav, onNavChange, layoutGroupId = 'mission-control-sidebar' }: SidebarNavProps) {
  return (
    <>
      <div style={{
        padding: `${tokens.spacing[3]} ${tokens.spacing[3]} ${tokens.spacing[2]}`,
        fontFamily: tokens.typography.fontMono,
        fontSize: tokens.typography.size.xs,
        color: themeColor.text.faint,
        textTransform: 'uppercase',
        letterSpacing: tokens.typography.tracking.widest,
      }}>
        {'/// Console'}
      </div>

      <nav style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
      }}>
        <LayoutGroup id={layoutGroupId}>
          {navItems.map(item => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={activeNav === item.id}
              onClick={() => onNavChange(item.id)}
            />
          ))}
        </LayoutGroup>
      </nav>
    </>
  );
}

export function Sidebar({ activeNav, onNavChange, motionProps, className }: Omit<SidebarNavProps, 'layoutGroupId'> & {
  motionProps?: ReturnType<typeof useCascadeProps>;
  className?: string;
}) {
  return (
    <motion.aside
      {...(motionProps ?? {})}
      className={className}
      style={{
        position: 'relative',
        width: tokens.layout.sidebarWidth,
        flexShrink: 0,
        background: themeColor.surface.raised,
        display: 'flex',
        flexDirection: 'column',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
      }}
    >
      <CornerMarkers />

      <div style={{
        position: 'relative',
        padding: `${tokens.spacing[6]} ${tokens.spacing[3]} ${tokens.spacing[3]}`,
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacing[3],
      }}>
        <InsetDivider />
        <AndromedaIcon size={28} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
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
          }}>
            Mission Control
          </span>
        </div>
      </div>

      <SidebarNav activeNav={activeNav} onNavChange={onNavChange} />

      <div style={{ position: 'relative' }}>
        <InsetDivider side="top" />
        <UserCard
          name="Reza Quinn"
          role="Flight Director"
          src="https://images.unsplash.com/photo-1669287731461-bd8ce3126710?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          status="online"
          items={userMenuItems}
          placement="top"
          align="stretch"
        />
      </div>
    </motion.aside>
  );
}
