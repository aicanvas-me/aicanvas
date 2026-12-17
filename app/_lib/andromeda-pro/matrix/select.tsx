import { Select } from '../../../lib/andromeda-pro.generated'
import { CONTROL_STATES, type MatrixSpec } from './types'

// One option is disabled, so the dimmed row shows in every open list.
export const SELECT_OPTIONS = [
  { value: 'fra', label: 'Frankfurt' },
  { value: 'lis', label: 'Lisbon' },
  { value: 'iad', label: 'Virginia' },
  { value: 'gru', label: 'São Paulo' },
  { value: 'nrt', label: 'Tokyo' },
  { value: 'syd', label: 'Sydney', disabled: true },
]

export const select: MatrixSpec = {
  slug: 'select',
  Component: Select,
  sizes: ['sm', 'md', 'lg'],
  // A field is w-full by design, laid out like Input: one card per row, and a
  // state beside its rest in two equal columns.
  fill: true,
  wide: true,
  statePairColumns: true,
  baseProps: { label: 'Region', placeholder: 'Select a region', options: SELECT_OPTIONS },
  variants: [
    { label: 'Default', props: {} },
    { label: 'Picked', props: { defaultValue: 'fra' } },
    { label: 'With hint', props: { hint: 'Data stays in this region.' } },
    { label: 'Required', props: { required: true } },
    { label: 'Error', props: { error: 'Select a region to continue' } },
  ],
  states: [...CONTROL_STATES],
  gaps: {
    Open: 'the list opens from React state, and there is no open prop; press any field above to open it',
    'Cursor row':
      'the highlighted option follows the arrow keys and the pointer from React state, and exists only while the list is open',
  },
}
