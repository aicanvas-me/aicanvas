import type { Metadata } from 'next'
import { PageShell } from '../../../components/PageKit'
import { OptionA, OptionB } from '../Explain'

// ponytail: a side-by-side for choosing; deleted once one option moves into the page.
export const metadata: Metadata = { title: 'AI Canvas Icons: section options', robots: { index: false, follow: false } }

const Label = ({ children }: { children: string }) => (
  <div className="mx-auto mt-16 max-w-6xl border-t border-sand-300 pt-6 dark:border-sand-700">
    <p className="font-mono text-sm font-semibold tracking-wide text-sand-900 dark:text-sand-50">{children}</p>
  </div>
)

export default function IconsOptionsPage() {
  return (
    <PageShell>
      <Label>Option A: every card shows what it says</Label>
      <OptionA />
      <Label>Option B: one request, answered step by step, then the skill opened up</Label>
      <OptionB />
    </PageShell>
  )
}
