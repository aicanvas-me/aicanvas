'use client'

const BLUE_BALL = 'radial-gradient(circle at 34% 28%, #D6F5FF, #4FA8FF 38%, #0A34F0 88%)'
const WHITE_BALL = 'radial-gradient(circle at 34% 28%, #FFFFFF 30%, #CFE4FF 68%, #8DB8FF)'

/** The 3D icon page's first control: a still icon or a moving one. */
export function AnimatedSwitch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex h-10 cursor-pointer select-none items-center justify-between gap-3 rounded-full border border-sand-200 bg-sand-50 pl-3 pr-2 transition-colors hover:border-sand-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 dark:border-sand-800 dark:bg-sand-950 dark:hover:border-sand-700">
      <span className="text-xs font-semibold text-sand-900 dark:text-sand-50">Animated</span>
      <input type="checkbox" role="switch" checked={on} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      <span
        aria-hidden
        className={`relative h-[22px] w-10 rounded-full shadow-[inset_0_1px_3px_rgba(0,0,0,0.35)] transition-colors duration-200 motion-reduce:transition-none ${on ? 'bg-[#1F57F5]' : 'bg-sand-300 dark:bg-sand-800'}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 size-[18px] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.4)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${on ? 'translate-x-[18px]' : ''}`}
          style={{ background: on ? WHITE_BALL : BLUE_BALL }}
        />
      </span>
    </label>
  )
}
