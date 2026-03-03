/**
 * ╔═══════════════════════════════════════════════════════════════════╗
 * ║  SHU Service Layer — Backend Integration Entry Point             ║
 * ╠═══════════════════════════════════════════════════════════════════╣
 * ║                                                                  ║
 * ║  FILE INI ADALAH SATU-SATUNYA FILE YANG PERLU DIUBAH            ║
 * ║  OLEH TIM BACKEND UNTUK INTEGRASI API.                          ║
 * ║                                                                  ║
 * ║  Setiap fungsi di bawah saat ini mengembalikan data dummy.       ║
 * ║  Ganti isi fungsi dengan fetch() / axios ke endpoint backend.    ║
 * ║  JANGAN ubah nama fungsi atau tipe return-nya.                   ║
 * ║                                                                  ║
 * ╚═══════════════════════════════════════════════════════════════════╝
 */

import {
  type ShuKpi,
  type ShuTrendPoint,
  type ShuIncomeExpenseRow,
  type ShuAllocationRow,
  type ShuMemberDistributionRow,
  type ShuActivity,
  makeShuKpisForYear,
  makeShuTrend5Years,
  makeShuIncomeStatementRows,
  makeDefaultAllocationRows,
  makeDummyMemberDistributions,
  makeDummyShuActivities,
} from './shuDummy'

// Re-export types so pages only import from shuService
export type {
  ShuKpi,
  ShuTrendPoint,
  ShuIncomeExpenseRow,
  ShuAllocationRow,
  ShuMemberDistributionRow,
  ShuActivity,
}

/* ─────────────────── Additional Types ─────────────────── */

export type ShuStatus = 'calculated' | 'pending' | 'locked'

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export type ShuComparisonRow = {
  labelKey: string
  values: number[]
  higher: boolean
  best: number
  hl?: boolean
}

export type ShuOrganizationProfile = {
  fullName: string
  legalNumber: string
  address: string
  contact: string
  chairmanName: string
  city: string
}

export type HistoryItem = {
  id: string
  atIso: string
  actorKey: string
  messageKey: string
  messageParams?: Record<string, string | number>
}

/* ─────────────────── Simulate API delay ─────────────────── */

function delay(ms = 0): Promise<void> {
  if (ms <= 0) return Promise.resolve()
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/* ═══════════════════════════════════════════════════════════
   DASHBOARD
   ═══════════════════════════════════════════════════════════ */

export async function fetchShuKpis(year: number): Promise<ShuKpi[]> {
  await delay()
  return makeShuKpisForYear(year)
}

export async function fetchShuTrend(year: number): Promise<ShuTrendPoint[]> {
  await delay()
  return makeShuTrend5Years(year)
}

export async function fetchShuStatus(year: number): Promise<ShuStatus> {
  await delay(200)
  void year
  return 'calculated'
}

/* ═══════════════════════════════════════════════════════════
   PERHITUNGAN (Income Statement)
   ═══════════════════════════════════════════════════════════ */

export async function fetchIncomeStatement(year: number): Promise<ShuIncomeExpenseRow[]> {
  await delay()
  return makeShuIncomeStatementRows(year)
}

export async function calculateShu(year: number): Promise<{ success: boolean; message: string }> {
  await delay(300)
  void year
  return { success: true, message: 'SHU berhasil dihitung' }
}

export async function lockShuCalculation(year: number): Promise<{ success: boolean; message: string }> {
  await delay(200)
  void year
  return { success: true, message: 'Perhitungan berhasil dikunci' }
}

/* ═══════════════════════════════════════════════════════════
   KONFIGURASI ALOKASI
   ═══════════════════════════════════════════════════════════ */

export async function fetchAllocationConfig(year: number): Promise<ShuAllocationRow[]> {
  await delay()
  void year
  return makeDefaultAllocationRows()
}

export async function saveAllocationConfig(
  year: number,
  rows: ShuAllocationRow[],
): Promise<{ success: boolean; message: string }> {
  await delay(200)
  void year
  void rows
  return { success: true, message: 'Konfigurasi berhasil disimpan' }
}

export async function fetchAllocationHistory(year: number): Promise<HistoryItem[]> {
  await delay(300)
  return [
    {
      id: 'h1',
      atIso: '2024-12-28T11:30:00.000Z',
      actorKey: 'shu.roles.superAdmin',
      messageKey: 'shu.allocation.history.savedConfig',
      messageParams: { year } as Record<string, string | number>,
    },
    {
      id: 'h2',
      atIso: '2024-12-20T09:10:00.000Z',
      actorKey: 'shu.roles.chairman',
      messageKey: 'shu.allocation.history.reviewedConfig',
      messageParams: { year } as Record<string, string | number>,
    },
    {
      id: 'h3',
      atIso: '2024-12-12T14:05:00.000Z',
      actorKey: 'shu.roles.treasurer',
      messageKey: 'shu.allocation.history.updatedPercent',
      messageParams: { from: 20, to: 25 } as Record<string, string | number>,
    },
  ]
}

/* ═══════════════════════════════════════════════════════════
   DISTRIBUSI ANGGOTA
   ═══════════════════════════════════════════════════════════ */

export async function fetchMemberDistributions(year: number): Promise<ShuMemberDistributionRow[]> {
  await delay()
  void year
  return makeDummyMemberDistributions()
}

export async function processDistribution(year: number): Promise<{ success: boolean; message: string }> {
  await delay(300)
  void year
  return { success: true, message: 'Distribusi berhasil diproses' }
}

export async function exportDistributions(year: number, format: 'pdf' | 'xlsx'): Promise<Blob> {
  await delay(200)
  void year
  void format
  return new Blob(['dummy'], { type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

/* ═══════════════════════════════════════════════════════════
   LAPORAN
   ═══════════════════════════════════════════════════════════ */

export async function fetchShuComparison(years: number[]): Promise<{ years: number[]; rows: ShuComparisonRow[] }> {
  await delay()
  void years
  return {
    years: [2021, 2022, 2023, 2024],
    rows: [
      { labelKey: 'shu.report.comp.totalIncome', values: [165_000_000, 178_500_000, 195_000_000, 209_500_000], higher: true, best: 3 },
      { labelKey: 'shu.report.comp.totalExpense', values: [42_500_000, 45_200_000, 48_800_000, 52_000_000], higher: false, best: 0 },
      { labelKey: 'shu.report.comp.shuBruto', values: [122_500_000, 133_300_000, 146_200_000, 157_500_000], higher: true, best: 3 },
      { labelKey: 'shu.report.comp.tax', values: [0, 0, 0, 0], higher: false, best: 0 },
      { labelKey: 'shu.report.comp.shuNeto', values: [122_500_000, 133_300_000, 146_200_000, 157_500_000], higher: true, best: 3, hl: true },
    ],
  }
}

export async function fetchOrganizationProfile(): Promise<ShuOrganizationProfile> {
  await delay(200)
  return {
    fullName: 'Koperasi Simpan Pinjam Sejahtera Bersama',
    legalNumber: 'Badan Hukum No. 518/BH/KWK.13/XII/2012',
    address: 'Jl. Merdeka Raya No. 45, Kota Semarang, Jawa Tengah 50139',
    contact: 'Telp: (024) 8312-345 | Email: info@ksp-sejahtera.co.id',
    chairmanName: 'Ir. H. Ahmad Sudrajat, M.M.',
    city: 'Semarang',
  }
}

export async function exportMemberSlip(memberId: string, year: number): Promise<Blob> {
  await delay(200)
  void memberId
  void year
  return new Blob(['dummy-slip'], { type: 'application/pdf' })
}

export async function exportReport(
  type: 'calculation' | 'distribution' | 'allocation' | 'comparison',
  year: number,
  format: 'pdf' | 'xlsx',
): Promise<Blob> {
  await delay(200)
  void type
  void year
  void format
  return new Blob(['dummy-report'], { type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

/* ═══════════════════════════════════════════════════════════
   RIWAYAT & AUDIT
   ═══════════════════════════════════════════════════════════ */

export async function fetchAuditLog(year: number): Promise<ShuActivity[]> {
  await delay()
  void year
  return makeDummyShuActivities()
}

export async function fetchFiscalYears(): Promise<number[]> {
  await delay(200)
  return [2022, 2023, 2024, 2025, 2026]
}
