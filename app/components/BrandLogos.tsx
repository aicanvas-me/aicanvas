import type { SVGProps } from 'react'

// The icon set draws no brand marks, so the ones the site links to live here.
type LogoProps = Omit<SVGProps<SVGSVGElement>, 'ref'> & { size?: number | string }

export function GithubLogo({ size = 24, ...rest }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden {...rest}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

export function XLogo({ size = 24, ...rest }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...rest}>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  )
}

// In its own colours, the one form the brand is drawn in.
export function CookiesLogo({ size = 24, ...rest }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden {...rest}>
      <path
        d="M6 5.97403C6 5.94635 5.99971 5.91875 5.99915 5.89121C8.15862 5.52924 9.92706 4.01379 10.6493 2C14.7639 2.33051 18 5.77435 18 9.97403C18 14.3923 14.4183 17.974 10 17.974C5.58172 17.974 2 14.3923 2 9.97403C4.20914 9.97403 6 8.18317 6 5.97403Z"
        fill="#5650E0"
      />
      <rect x="14" y="7.02734" width="2" height="6" rx="1" fill="white" />
      <rect x="9" y="6.97266" width="2" height="6" rx="1" fill="white" />
    </svg>
  )
}
