import type { CSSProperties } from 'react'

const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  chart: 'M3 20h18 M6 16v-5 M12 16V5 M18 16V9',
  database: 'M20 6c0 2-3.6 3.5-8 3.5S4 8 4 6s3.6-3.5 8-3.5S20 4 20 6z M4 6v6c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V6 M4 12v6c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-6',
  code: 'm8 6-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18',
  play: 'm8 5 11 7-11 7z',
  check: 'm5 12 4 4L19 6',
  bulb: 'M9 18h6 M10 21h4 M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7l-1 1H9z',
  lock: 'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3',
  layers: 'm12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  arrow: 'M4 12h15 m-6-6 6 6-6 6',
  table: 'M3 4h18v16H3z M3 9h18 M10 9v11',
  terminal: 'm4 7 5 5-5 5 M12 17h8',
  refresh: 'M20 8a8 8 0 1 0 0 8 M20 3v5h-5',
  book: 'M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2z M12 7v13',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 12h.01',
} as const
export type IconName = keyof typeof paths
export function Icon({ name, size = 20, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={style}><path d={paths[name]} /></svg>
}

export function BrandMark() {
  return <svg aria-hidden="true" viewBox="0 0 40 40" width="40" height="40" fill="none">
    <path d="M20 3 36 12 20 21 4 12 20 3Z" fill="#FFC568" />
    <path d="m4 17 16 9 16-9v6l-16 9L4 23v-6Z" fill="#F6A845" />
    <path d="m4 27 16 9 16-9v4l-16 9L4 31v-4Z" fill="#E78B2D" />
  </svg>
}
