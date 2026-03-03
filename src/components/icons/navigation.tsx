/**
 * ╔═══════════════════════════════════════════════════════════════════╗
 * ║  Navigation Menu Icons                                          ║
 * ╠═══════════════════════════════════════════════════════════════════╣
 * ║  Ikon-ikon khusus untuk sidebar/navigation menu.                ║
 * ║  Menggunakan strokeWidth lebih tipis untuk tampilan menu.       ║
 * ╚═══════════════════════════════════════════════════════════════════╝
 */

import type { IconProps } from './_Svg'
import { Svg } from './_Svg'

/** Beranda — simplified house */
export function IconNavHome(props: IconProps) {
  return (
    <Svg strokeWidth="1.6" {...props}>
      <path d="M3 11.5L12 4l9 7.5" />
      <path d="M5 21V12h14v9" />
    </Svg>
  )
}

/** Point of Sale — terminal/register */
export function IconNavPos(props: IconProps) {
  return (
    <Svg strokeWidth="1.6" {...props}>
      <path d="M4 7h16v10H4V7z" strokeLinejoin="round" />
      <path d="M7 11h10" />
      <path d="M7 14h6" />
    </Svg>
  )
}

/** Penjualan / Sales — shopping cart */
export function IconNavSales(props: IconProps) {
  return (
    <Svg strokeWidth="1.6" {...props}>
      <path d="M3 3h2l.4 2M7 13h10l4-8H6.4" />
      <circle cx="10" cy="20" r="1" fill="currentColor" stroke="none" />
      <circle cx="18" cy="20" r="1" fill="currentColor" stroke="none" />
    </Svg>
  )
}

/** Persediaan / Inventory — 3D box/cube */
export function IconNavInventory(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <path d="M3 7l9-4 9 4v9l-9 4-9-4V7z" />
    </Svg>
  )
}

/** Pembelian / Purchasing — overlapping documents */
export function IconNavPurchasing(props: IconProps) {
  return (
    <Svg strokeWidth="1.6" {...props}>
      <path d="M21 15V7a2 2 0 0 0-2-2H7" />
      <path d="M3 7v8a2 2 0 0 0 2 2h10" />
      <path d="M16 11h.01" />
    </Svg>
  )
}

/** SDM / HRM — single person */
export function IconNavHrm(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Svg>
  )
}

/** Manajemen Anggota / Members — person with plus */
export function IconNavMembers(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M17 11h6" />
    </Svg>
  )
}

/** Aset / Assets — briefcase */
export function IconNavAssets(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M7 7V4h10v3" />
    </Svg>
  )
}

/** Simpanan / Savings — piggy bank */
export function IconNavSimpanan(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <ellipse cx="12" cy="13" rx="8" ry="6" />
      <path d="M8 7c1-2 3-3 5-3s3.5 1 4.5 3" />
      <path d="M12 7v3" />
      <path d="M10 10h4" />
      <path d="M5.5 16l-1.5 3" />
      <path d="M18.5 16l1.5 3" />
    </Svg>
  )
}

/** SHU — currency S sign */
export function IconNavShu(props: IconProps) {
  return (
    <Svg strokeWidth="1.6" {...props}>
      <path d="M12 2v20" />
      <path d="M7 6h9" />
      <path d="M7 18h10" />
      <path d="M8.5 10.2c0-1.1 1-2 2.2-2h2.1c1.2 0 2.2.9 2.2 2 0 1-0.7 1.6-1.7 1.9l-3.3 1c-1 .3-1.7.9-1.7 1.9 0 1.1 1 2 2.2 2h2.6c1.2 0 2.2-.9 2.2-2" />
    </Svg>
  )
}

/** Tenant — building icon */
export function IconNavTenant(props: IconProps) {
  return (
    <Svg strokeWidth="1.5" {...props}>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </Svg>
  )
}

/** General Ledger — book/ledger */
export function IconNavLedger(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      <path d="M9 7h6" />
      <path d="M9 11h4" />
    </Svg>
  )
}

/** Cash/Bank — wallet */
export function IconNavCashBank(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M16 12h.01" />
      <path d="M2 10h20" />
    </Svg>
  )
}

/** Receivable — incoming arrow + document */
export function IconNavReceivable(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M9 15l3 3 3-3" />
      <path d="M12 12v6" />
    </Svg>
  )
}

/** Payable — outgoing arrow + document */
export function IconNavPayable(props: IconProps) {
  return (
    <Svg strokeWidth="1.4" {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M15 15l-3-3-3 3" />
      <path d="M12 18v-6" />
    </Svg>
  )
}
