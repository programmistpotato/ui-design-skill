import type React from 'react'
// One consistent line-icon set, drawn for this site: 24 grid, 1.6 stroke, round caps.
const paths: Record<string, React.ReactNode> = {
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM7.5 12h2.5l1.2-2.2 1.8 4.4 1.2-2.2h2.3" />,
  drop: <path d="M12 3.5s6 6.4 6 10.8a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5zM9.5 15a2.6 2.6 0 0 0 2.5 2.4" />,
  eye: <><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" /><circle cx="12" cy="12" r="2.8" /></>,
  bump: <><circle cx="12" cy="5.5" r="2.3" /><path d="M9 21v-5.5c0-2.4 1-4 3-4.5 2.8.4 4.6 2.4 4.6 5 0 1.9-1.4 3.1-3.2 3.1H12" /></>,
  brain: <path d="M12 5v14M9.2 4.5A3 3 0 0 0 6 7.3a3.2 3.2 0 0 0-1.3 5.3A3.2 3.2 0 0 0 8.5 18a2.4 2.4 0 0 0 3.5 1M14.8 4.5A3 3 0 0 1 18 7.3a3.2 3.2 0 0 1 1.3 5.3 3.2 3.2 0 0 1-3.8 5.4A2.4 2.4 0 0 1 12 19M12 5a2.5 2.5 0 0 0-2.8-.5M12 5a2.5 2.5 0 0 1 2.8-.5" />,
  ribbon: <path d="M12 4a3.2 3.2 0 0 1 3.2 3.2c0 3.3-5.3 9.3-6.8 13.3M12 4a3.2 3.2 0 0 0-3.2 3.2c0 3.3 5.3 9.3 6.8 13.3" />,
  bone: <path d="M8 5.2a2.2 2.2 0 1 0-3 2.9 2.2 2.2 0 1 0 2.9 2.9l6 6a2.2 2.2 0 1 0 2.9 2.9 2.2 2.2 0 1 0 2.9-2.9 2.2 2.2 0 1 0-2.9-2.9l-6-6A2.2 2.2 0 0 0 8 5.2z" />,
  smile: <><circle cx="12" cy="12" r="8" /><path d="M9 14.2s1.1 1.5 3 1.5 3-1.5 3-1.5M9.5 10h.01M14.5 10h.01" /></>,
  move: <><circle cx="14.5" cy="4.8" r="1.9" /><path d="M8 21l2.4-5.6 3 2.4V21M6.5 12.2 9.8 9h4.4l2.8 3.4M10.4 15.4 12.8 9" /></>,
  scan: <><path d="M4 8.5V5h3.5M16.5 5H20v3.5M20 15.5V19h-3.5M7.5 19H4v-3.5" /><rect x="8.5" y="8.5" width="7" height="7" rx="1.6" /></>,
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
  search: <><circle cx="11" cy="11" r="6" /><path d="m19.5 19.5-4.2-4.2" /></>,
  phone: <path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7L16 13l4 1.5v3a2 2 0 0 1-2.1 2A15.6 15.6 0 0 1 4.5 6.1 2 2 0 0 1 6.5 4z" />,
  pin: <><path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  car: <path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5M5 16.5h14M5 16.5V19M19 16.5V19M5 12h14M8 14.2h.01M16 14.2h.01" />,
  cross: <path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  bed: <path d="M3.5 18V6.5M3.5 14h17v4M20.5 14v-2.5a3 3 0 0 0-3-3H11V14M7.3 11.2h.01" />,
}

export type IconName = keyof typeof paths

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
