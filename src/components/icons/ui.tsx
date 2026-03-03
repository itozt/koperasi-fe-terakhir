

import type { IconProps } from './_Svg'
import { Svg } from './_Svg'
export type { IconProps }

/* ═══════════════════ Chevrons ═══════════════════ */

export function IconChevronDown(props: IconProps) {
  return <Svg {...props}><path d="m6 9 6 6 6-6" /></Svg>
}

export function IconChevronLeft(props: IconProps) {
  return <Svg {...props}><polyline points="15 18 9 12 15 6" /></Svg>
}

export function IconChevronRight(props: IconProps) {
  return <Svg {...props}><polyline points="9 18 15 12 9 6" /></Svg>
}

/* ═══════════════════ Basic Actions ═══════════════════ */

export function IconCheck(props: IconProps) {
  return <Svg {...props}><path d="M20 6 9 17l-5-5" /></Svg>
}

export function IconX(props: IconProps) {
  return (
    <Svg {...props}>
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </Svg>
  )
}

export function IconXCircle(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" x2="9" y1="9" y2="15" />
      <line x1="9" x2="15" y1="9" y2="15" />
    </Svg>
  )
}

export function IconPlus(props: IconProps) {
  return <Svg {...props}><path d="M12 4v16m8-8H4" /></Svg>
}

export function IconMinus(props: IconProps) {
  return <Svg {...props}><path d="M20 12H4" /></Svg>
}

/* ═══════════════════ Status / Feedback ═══════════════════ */

/** Circle with exclamation (alert) */
export function IconAlertCircle(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </Svg>
  )
}

/* ═══════════════════ Search & Filter ═══════════════════ */

/** Magnifying glass */
export function IconSearch(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </Svg>
  )
}

/** Magnifying glass with minus — 404 illustration */
export function IconSearchMinus(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
      <line x1="8" x2="14" y1="11" y2="11" />
    </Svg>
  )
}

/** Funnel / filter */
export function IconFilter(props: IconProps) {
  return <Svg {...props}><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z" /></Svg>
}

/** Bidirectional up-down sort arrows */
export function IconSortUpDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </Svg>
  )
}

/** Eye icon for view action */
export function IconEye(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  )
}

/** Double chevron left (pagination first) */
export function IconChevronsLeft(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m11 17-5-5 5-5" />
      <path d="m18 17-5-5 5-5" />
    </Svg>
  )
}

/** Double chevron right (pagination last) */
export function IconChevronsRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 17 5-5-5-5" />
      <path d="m13 17 5-5-5-5" />
    </Svg>
  )
}

/* ═══════════════════ People ═══════════════════ */

/** Single person */
export function IconUser(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Svg>
  )
}

/** Multiple persons */
export function IconUsers(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  )
}

/** Person with plus sign */
export function IconUserPlus(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M17 11h6" />
    </Svg>
  )
}

/* ═══════════════════ File & Document ═══════════════════ */

/** Document with text lines */
export function IconFileText(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </Svg>
  )
}

/** Document with corner fold (export) */
export function IconFileExport(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
    </Svg>
  )
}

/** Download arrow into tray */
export function IconDownload(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </Svg>
  )
}

/** Printer */
export function IconPrinter(props: IconProps) {
  return (
    <Svg {...props}>
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect width="12" height="8" x="6" y="14" />
    </Svg>
  )
}

/* ═══════════════════ CRUD / Action ═══════════════════ */

/** Padlock */
export function IconLock(props: IconProps) {
  return (
    <Svg {...props}>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </Svg>
  )
}

/** Trash can / delete */
export function IconTrash(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </Svg>
  )
}

/** Pencil / edit */
export function IconEdit(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </Svg>
  )
}

/** Camera */
export function IconCamera(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4l2-2h6l2 2h4a2 2 0 0 1 2 2v12z" />
      <circle cx="12" cy="13" r="4" />
    </Svg>
  )
}

/** Sign out / logout arrow */
export function IconLogout(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M21 21V3" />
    </Svg>
  )
}

/* ═══════════════════ System ═══════════════════ */

/** Gear / settings */
export function IconSettings(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82A1.65 1.65 0 0 0 3 12.6H3a2 2 0 0 1 2-2h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82L6.27 6.51A2 2 0 0 1 9.1 3.68l.06.06A1.65 1.65 0 0 0 11 4.07c.57 0 1.09.22 1.48.61.39.39 1 .9 1.48.9h0c.48 0 1.09-.51 1.48-.9.39-.39.91-.61 1.48-.61.55 0 1.08.22 1.49.61l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06c-.39.39-.61 1-.61 1.49 0 .57.22 1.09.61 1.48.39.39.9 1 0 1.48z" />
    </Svg>
  )
}

/** Sun (light theme) */
export function IconSun(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      <circle cx="12" cy="12" r="4" />
    </Svg>
  )
}

/** Moon (dark theme) */
export function IconMoon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </Svg>
  )
}

/** Notification bell */
export function IconBell(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18.6 14.6V11a6 6 0 1 0-12 0v3.6c0 .538-.214 1.055-.595 1.44L4 17h5m6 0v1a3 3 0 0 1-6 0v-1" />
    </Svg>
  )
}

/** Three horizontal lines (hamburger menu) */
export function IconHamburger(props: IconProps) {
  return <Svg {...props}><path d="M3 6h18M3 12h18M3 18h18" /></Svg>
}

/** Document with text — language/locale */
export function IconLanguage(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 5h14v14H5V5z" />
      <path d="M8 9h8" />
      <path d="M8 13h6" />
    </Svg>
  )
}

/** Circular arrows — refresh / retry */
export function IconRefresh(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M21 21v-5h-5" />
    </Svg>
  )
}

/* ═══════════════════ Layout ═══════════════════ */

/** House — home / beranda */
export function IconHome(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </Svg>
  )
}

/* ═══════════════════ Financial ═══════════════════ */

/** Dollar / currency sign */
export function IconDollarSign(props: IconProps) {
  return (
    <Svg {...props}>
      <line x1="12" x2="12" y1="2" y2="22" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </Svg>
  )
}

/** Receipt */
export function IconReceipt(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 17.5v-11" />
    </Svg>
  )
}

/** Calculator */
export function IconCalculator(props: IconProps) {
  return (
    <Svg {...props}>
      <rect width="16" height="20" x="4" y="2" rx="2" />
      <line x1="8" x2="16" y1="6" y2="6" />
      <line x1="16" x2="16" y1="14" y2="18" />
      <path d="M16 10h.01" />
      <path d="M12 10h.01" />
      <path d="M8 10h.01" />
      <path d="M12 14h.01" />
      <path d="M8 14h.01" />
      <path d="M12 18h.01" />
      <path d="M8 18h.01" />
    </Svg>
  )
}

/** Bank / landmark */
export function IconLandmark(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 18v-7" />
      <path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z" />
      <path d="M14 18v-7" />
      <path d="M18 18v-7" />
      <path d="M3 22h18" />
      <path d="M6 18v-7" />
    </Svg>
  )
}

/** Wallet */
export function IconWallet(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </Svg>
  )
}

/** Trend up arrow */
export function IconTrendUp(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M16 7h6v6" />
      <path d="m22 7-8.5 8.5-5-5L2 17" />
    </Svg>
  )
}

/** Trend down arrow */
export function IconTrendDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M16 17h6v-6" />
      <path d="m22 17-8.5-8.5-5 5L2 7" />
    </Svg>
  )
}

/** Clock with back-arrow (history) */
export function IconHistory(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </Svg>
  )
}
