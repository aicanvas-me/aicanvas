import { describe, expect, it } from 'vitest'
import { previewMap, previewSrc } from './preview'

describe('previewSrc', () => {
  it('picks the Duotone preview drawn at the chosen weight', () => {
    const duo = previewMap('duotone').search
    expect(previewSrc(duo)).toBe('/icons-preview/duotone/search.png')
    expect(previewSrc(duo, false, 'bold')).toBe('/icons-preview/duotone/bold/search.png')
    expect(previewSrc(duo, true, 'thin')).toBe('/icons-preview/duotone/thin/search.large.webp')
  })

  it('keeps one preview for the solid styles whatever the weight', () => {
    expect(previewSrc(previewMap('solid').search, false, 'bold')).toBe('/icons-preview/solid/search.png')
    expect(previewSrc(previewMap('solid-duotone').search, true, 'thin')).toBe('/icons-preview/solid-duotone/search.large.webp')
  })
})
