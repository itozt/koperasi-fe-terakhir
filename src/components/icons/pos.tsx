/**
 * ╔═══════════════════════════════════════════════════════════════════╗
 * ║  POS (Point of Sale) Icons                                      ║
 * ╠═══════════════════════════════════════════════════════════════════╣
 * ║  Ikon khusus modul kasir — metode pembayaran, keranjang, dll.   ║
 * ╚═══════════════════════════════════════════════════════════════════╝
 */

import type { IconProps } from './_Svg'
import { Svg } from './_Svg'

/** Tunai / Cash — banknote with coin */
export function IconCash(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
      <path d="M3 10h18" />
      <path d="M12 15a2 2 0 100-4 2 2 0 000 4z" />
    </Svg>
  )
}

/** Kartu / Card — credit card */
export function IconCard(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
      <path d="M3 10h18" />
      <path d="M7 15h4" />
    </Svg>
  )
}

/** Transfer — bidirectional arrows */
export function IconTransfer(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 7h10l-2-2m2 2l-2 2" />
      <path d="M17 17H7l2 2m-2-2l2-2" />
    </Svg>
  )
}

/** QRIS — QR code pattern */
export function IconQris(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 7h4v4H7V7zM13 7h4v4h-4V7zM7 13h4v4H7v-4z" />
      <path d="M13 13h2m2 0h0m-4 2h4m-4 2h1m3 0h0" />
    </Svg>
  )
}

/** Payment wallet (POS pay button) */
export function IconPaymentWallet(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
    </Svg>
  )
}

/** Large empty shopping cart (illustration) */
export function IconShoppingCartEmpty(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </Svg>
  )
}
