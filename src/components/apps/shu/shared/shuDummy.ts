export type ShuYear = number

export type ShuTrendPoint = {
  year: ShuYear
  bruto: number
  neto: number
}

export type ShuKpi = {
  key: 'pendapatan' | 'biaya' | 'bruto' | 'pajak' | 'neto'
  labelKey: string
  value: number
  deltaPct: number
}

export type ShuIncomeExpenseRow = {
  kind: 'section' | 'item' | 'subtotal' | 'highlight'
  labelKey: string
  amount: number
  negative?: boolean
}

export type ShuAllocationRow = {
  id: string
  nameKey: string
  percent: number
}

export type ShuMemberDistributionRow = {
  id: string
  memberNo: string
  name: string
  simpPokok: number
  simpWajib: number
  simpSukarela: number
  totalSimpanan: number
  totalPinjaman: number
  jma: number
  jua: number
  totalShu: number
  status: 'paid' | 'unpaid' | 'partial'
}

export type ShuActivity = {
  id: string
  category: 'audit' | 'payment' | 'distribution' | 'calculation' | 'configuration'
  actorRoleKey: string
  messageKey: string
  messageParams?: Record<string, string | number>
  atIso: string
}

export function makeShuTrend5Years(baseYear: ShuYear): ShuTrendPoint[] {
  const years = [baseYear - 4, baseYear - 3, baseYear - 2, baseYear - 1, baseYear]
  const bruto0 = 120_000_000
  const step = 12_500_000
  return years.map((y, idx) => {
    const bruto = bruto0 + step * idx
    const tax = Math.round(bruto * 0.1)
    const neto = bruto - tax
    return { year: y, bruto, neto }
  })
}

export function makeShuKpisForYear(year: ShuYear): ShuKpi[] {
  const pendapatan = 485_000_000
  const biaya = 310_000_000
  const bruto = 175_000_000
  const pajak = 17_500_000
  const neto = 157_500_000

  const delta = {
    pendapatan: 12.5,
    biaya: -3.2,
    bruto: 18.7,
    pajak: 0,
    neto: 15.3,
  } as const

  return [
    { key: 'pendapatan', labelKey: 'shu.kpi.totalIncome', value: pendapatan, deltaPct: delta.pendapatan },
    { key: 'biaya', labelKey: 'shu.kpi.totalExpense', value: biaya, deltaPct: delta.biaya },
    { key: 'bruto', labelKey: 'shu.kpi.shuBruto', value: bruto, deltaPct: delta.bruto },
    { key: 'pajak', labelKey: 'shu.kpi.tax', value: pajak, deltaPct: delta.pajak },
    { key: 'neto', labelKey: 'shu.kpi.shuNeto', value: neto, deltaPct: delta.neto },
  ]
}

export function makeShuIncomeStatementRows(_year: ShuYear): ShuIncomeExpenseRow[] {
  return [
    { kind: 'section', labelKey: 'shu.statement.incomeSection', amount: 0 },
    { kind: 'item', labelKey: 'shu.statement.income.interestLoan', amount: 320_000_000 },
    { kind: 'item', labelKey: 'shu.statement.income.admin', amount: 45_000_000 },
    { kind: 'item', labelKey: 'shu.statement.income.other', amount: 120_000_000 },
    { kind: 'subtotal', labelKey: 'shu.statement.income.total', amount: 485_000_000 },
    { kind: 'section', labelKey: 'shu.statement.expenseSection', amount: 0 },
    { kind: 'item', labelKey: 'shu.statement.expense.savingInterest', amount: 85_000_000 },
    { kind: 'item', labelKey: 'shu.statement.expense.operational', amount: 135_000_000 },
    { kind: 'item', labelKey: 'shu.statement.expense.depreciation', amount: 42_000_000 },
    { kind: 'item', labelKey: 'shu.statement.expense.other', amount: 48_000_000 },
    { kind: 'subtotal', labelKey: 'shu.statement.expense.total', amount: 310_000_000 },
    { kind: 'highlight', labelKey: 'shu.statement.shuBruto', amount: 175_000_000 },
    { kind: 'item', labelKey: 'shu.statement.taxCorporate', amount: 17_500_000, negative: true },
    { kind: 'highlight', labelKey: 'shu.statement.shuNeto', amount: 157_500_000 },
  ]
}

export function makeDefaultAllocationRows(): ShuAllocationRow[] {
  return [
    { id: 'dana-cadangan', nameKey: 'shu.allocation.items.reserveFund', percent: 25 },
    { id: 'jasa-modal', nameKey: 'shu.allocation.items.memberCapitalService', percent: 20 },
    { id: 'jasa-usaha', nameKey: 'shu.allocation.items.memberBusinessService', percent: 25 },
    { id: 'dana-pengurus', nameKey: 'shu.allocation.items.managementFund', percent: 10 },
    { id: 'dana-karyawan', nameKey: 'shu.allocation.items.employeeFund', percent: 5 },
    { id: 'dana-pendidikan', nameKey: 'shu.allocation.items.educationFund', percent: 5 },
    { id: 'dana-sosial', nameKey: 'shu.allocation.items.socialFund', percent: 5 },
    { id: 'dana-pembangunan', nameKey: 'shu.allocation.items.developmentFund', percent: 5 },
  ]
}

export function makeDummyMemberDistributions(): ShuMemberDistributionRow[] {
  const baseMembers = [
    { memberNo: 'A-001', name: 'Budi Santoso', status: 'paid' as const },
    { memberNo: 'A-002', name: 'Siti Rahayu', status: 'paid' as const },
    { memberNo: 'A-003', name: 'Agus Widodo', status: 'paid' as const },
    { memberNo: 'A-004', name: 'Dewi Lestari', status: 'unpaid' as const },
    { memberNo: 'A-005', name: 'Hendra Gunawan', status: 'paid' as const },
    { memberNo: 'A-006', name: 'Sri Wahyuni', status: 'partial' as const },
    { memberNo: 'A-007', name: 'Bambang Purnomo', status: 'paid' as const },
    { memberNo: 'A-008', name: 'Rina Marlina', status: 'unpaid' as const },
    { memberNo: 'A-009', name: 'Joko Prasetyo', status: 'paid' as const },
    { memberNo: 'A-010', name: 'Ani Suryani', status: 'partial' as const },
  ]

  return baseMembers.map((m, idx) => {
    const simpPokok = 500_000
    const simpWajib = 1_200_000 + idx * 400_000
    const simpSukarela = 3_000_000 + idx * 2_000_000
    const totalSimpanan = simpPokok + simpWajib + simpSukarela
    const totalPinjaman = 5_000_000 + idx * 5_000_000
    const jma = Math.round(totalSimpanan * 0.12)
    const jua = Math.round(totalPinjaman * 0.09)
    const totalShu = jma + jua

    return {
      id: m.memberNo, memberNo: m.memberNo, name: m.name,
      simpPokok, simpWajib, simpSukarela, totalSimpanan, totalPinjaman,
      jma, jua, totalShu, status: m.status,
    }
  })
}

export function makeDummyShuActivities(): ShuActivity[] {
  return [
    { id: 'a0', category: 'configuration', actorRoleKey: 'shu.roles.superAdmin', messageKey: 'shu.audit.activity.updatedAllocationConfig', messageParams: { year: 2024 }, atIso: '2024-12-31T18:10:00.000Z' },
    { id: 'a1', category: 'audit', actorRoleKey: 'shu.roles.superAdmin', messageKey: 'shu.audit.activity.completedDistribution', messageParams: { year: 2024 }, atIso: '2024-12-31T16:00:00.000Z' },
    { id: 'a2', category: 'payment', actorRoleKey: 'shu.roles.treasurer', messageKey: 'shu.audit.activity.paidMember', messageParams: { memberNo: 'A-005', name: 'Eko Prasetyo', amount: 1_700_000 }, atIso: '2024-12-30T10:00:00.000Z' },
    { id: 'a3', category: 'payment', actorRoleKey: 'shu.roles.treasurer', messageKey: 'shu.audit.activity.paidMember', messageParams: { memberNo: 'A-004', name: 'Dewi Lestari', amount: 3_338_000 }, atIso: '2024-12-30T09:45:00.000Z' },
    { id: 'a4', category: 'distribution', actorRoleKey: 'shu.roles.superAdmin', messageKey: 'shu.audit.activity.processedDistribution', messageParams: { members: 150 }, atIso: '2024-12-30T08:00:00.000Z' },
    { id: 'a5', category: 'calculation', actorRoleKey: 'shu.roles.chairman', messageKey: 'shu.audit.activity.lockedCalculation', messageParams: { year: 2024 }, atIso: '2024-12-29T10:30:00.000Z' },
    { id: 'a6', category: 'audit', actorRoleKey: 'shu.roles.chairman', messageKey: 'shu.audit.activity.reviewedCalculation', messageParams: { year: 2024 }, atIso: '2024-12-29T09:00:00.000Z' },
    { id: 'a7', category: 'calculation', actorRoleKey: 'shu.roles.superAdmin', messageKey: 'shu.audit.activity.recalculatedAfterConfig', messageParams: { year: 2024 }, atIso: '2024-12-28T15:15:00.000Z' },
  ]
}
