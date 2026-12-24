'use client'

const BLUE_BALL = 'radial-gradient(circle at 34% 28%, #D6F5FF, #4FA8FF 38%, #0A34F0 88%)'
const WHITE_BALL = 'radial-gradient(circle at 34% 28%, #FFFFFF 30%, #CFE4FF 68%, #8DB8FF)'

/** Sits on the preview, across from the surface pill and as tall: a still 3D icon or a moving one. */
export function AnimatedSwitch({ on, onChange, surface }: { on: boolean; onChange: (on: boolean) => void; surface: 'dark' | 'light' }) {
  return (
    <label
      className={`flex h-[34px] cursor-pointer select-none items-center gap-1.5 rounded-full border pl-2.5 pr-1.5 min-[360px]:gap-2.5 min-[360px]:pl-3.5 text-xs font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 ${
        surface === 'dark' ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-black/10 bg-black/5 text-sand-900 hover:bg-black/10'
      }`}
    >
      Animated
      <input type="checkbox" role="switch" checked={on} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      <span
        aria-hidden
        className={`relative h-[22px] w-10 rounded-full shadow-[inset_0_1px_3px_rgba(0,0,0,0.35)] transition-colors duration-200 motion-reduce:transition-none ${on ? 'bg-[#1F57F5]' : surface === 'dark' ? 'bg-sand-800' : 'bg-sand-300'}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 size-[18px] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.4)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${on ? 'translate-x-[18px]' : ''}`}
          style={{ background: on ? WHITE_BALL : BLUE_BALL }}
        />
      </span>
    </label>
  )
}
