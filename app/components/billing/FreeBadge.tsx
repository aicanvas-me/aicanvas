import { BadgeCheck } from '@/app/_icons/icons/badge-check'

/** The "Free" pill beside a free item's title, the counterpart of the Premium one. */
export function FreeBadge({ small = false, className = '' }: { small?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-free/10 font-semibold text-free ring-1 ring-inset ring-free/30 ${small ? 'gap-1 px-2 py-0.5 text-[11px]' : 'gap-1.5 px-3 py-1 text-sm'} ${className}`}
    >
      <BadgeCheck size={small ? 11 : 14} />
      Free
    </span>
  )
}
