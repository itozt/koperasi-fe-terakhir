/**
 * ╔═══════════════════════════════════════════════════════════════════╗
 * ║  Simpanan — Types, mock data & helpers                          ║
 * ╠═══════════════════════════════════════════════════════════════════╣
 * ║  Tipe data dan data dummy untuk halaman Simpanan Wajib &        ║
 * ║  Simpanan Sukarela. Nanti bisa diganti dengan fetch API.        ║
 * ╚═══════════════════════════════════════════════════════════════════╝
 */

// ─── Simpanan Wajib ──────────────────────────────────────────────

export interface SimpananWajibRow {
  id: number
  noAnggota: string
  nama: string
  simpPokok: number
  wajibPerBulan: number
  totalWajib: number
  tunggakanBulan: number // 0 = lunas
}

export interface SimpananWajibSummary {
  totalTerkumpul: number
  anggotaLunas: number
  jumlahTunggakan: number
  totalTunggakan: number
}

export const SIMPANAN_WAJIB_DATA: SimpananWajibRow[] = [
  { id: 1, noAnggota: 'KOP-001', nama: 'Budi Santoso', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 2, noAnggota: 'KOP-002', nama: 'Siti Rahayu', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_400_000, tunggakanBulan: 2 },
  { id: 3, noAnggota: 'KOP-003', nama: 'Ahmad Hidayat', simpPokok: 500_000, wajibPerBulan: 250_000, totalWajib: 6_000_000, tunggakanBulan: 0 },
  { id: 4, noAnggota: 'KOP-004', nama: 'Dewi Lestari', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 5, noAnggota: 'KOP-005', nama: 'Eko Prasetyo', simpPokok: 500_000, wajibPerBulan: 300_000, totalWajib: 6_600_000, tunggakanBulan: 1 },
  { id: 6, noAnggota: 'KOP-006', nama: 'Fitri Handayani', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 7, noAnggota: 'KOP-007', nama: 'Gunawan Wibowo', simpPokok: 500_000, wajibPerBulan: 250_000, totalWajib: 5_500_000, tunggakanBulan: 3 },
  { id: 8, noAnggota: 'KOP-008', nama: 'Hesti Purnama', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 9, noAnggota: 'KOP-009', nama: 'Irfan Hakim', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_600_000, tunggakanBulan: 1 },
  { id: 10, noAnggota: 'KOP-010', nama: 'Joko Widodo', simpPokok: 500_000, wajibPerBulan: 300_000, totalWajib: 7_200_000, tunggakanBulan: 0 },
  { id: 11, noAnggota: 'KOP-011', nama: 'Kartini Sari', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 12, noAnggota: 'KOP-012', nama: 'Lukman Hakim', simpPokok: 500_000, wajibPerBulan: 250_000, totalWajib: 6_000_000, tunggakanBulan: 0 },
  { id: 13, noAnggota: 'KOP-013', nama: 'Maya Utami', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 2 },
  { id: 14, noAnggota: 'KOP-014', nama: 'Nanda Pratama', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 15, noAnggota: 'KOP-015', nama: 'Oki Setiawan', simpPokok: 500_000, wajibPerBulan: 300_000, totalWajib: 7_200_000, tunggakanBulan: 0 },
  { id: 16, noAnggota: 'KOP-016', nama: 'Putri Ayu', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 17, noAnggota: 'KOP-017', nama: 'Rahmat Hidayat', simpPokok: 500_000, wajibPerBulan: 250_000, totalWajib: 6_000_000, tunggakanBulan: 1 },
  { id: 18, noAnggota: 'KOP-018', nama: 'Sari Dewi', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 19, noAnggota: 'KOP-019', nama: 'Taufik Rahman', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 20, noAnggota: 'KOP-020', nama: 'Umar Fauzi', simpPokok: 500_000, wajibPerBulan: 300_000, totalWajib: 7_200_000, tunggakanBulan: 0 },
  { id: 21, noAnggota: 'KOP-021', nama: 'Vera Anggraini', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 22, noAnggota: 'KOP-022', nama: 'Wahyu Nugroho', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_600_000, tunggakanBulan: 1 },
  { id: 23, noAnggota: 'KOP-023', nama: 'Xena Paramita', simpPokok: 500_000, wajibPerBulan: 250_000, totalWajib: 6_000_000, tunggakanBulan: 0 },
  { id: 24, noAnggota: 'KOP-024', nama: 'Yudi Hermawan', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_800_000, tunggakanBulan: 0 },
  { id: 25, noAnggota: 'KOP-025', nama: 'Zainal Abidin', simpPokok: 500_000, wajibPerBulan: 200_000, totalWajib: 4_600_000, tunggakanBulan: 0 },
]

export function getSimpananWajibSummary(data: SimpananWajibRow[]): SimpananWajibSummary {
  const anggotaLunas = data.filter(r => r.tunggakanBulan === 0).length
  const tunggakan = data.filter(r => r.tunggakanBulan > 0)
  return {
    totalTerkumpul: data.reduce((s, r) => s + r.totalWajib, 0),
    anggotaLunas,
    jumlahTunggakan: tunggakan.length,
    totalTunggakan: tunggakan.reduce((s, r) => s + r.wajibPerBulan * r.tunggakanBulan, 0),
  }
}

// ─── Simpanan Sukarela ───────────────────────────────────────────

export interface SimpananSukarelaRow {
  id: number
  noAnggota: string
  nama: string
  saldo: number
  totalSetor: number
  totalTarik: number
  transaksiTerakhir: string // ISO date or display string
}

export interface SimpananSukarelaSummary {
  totalSaldo: number
  setorBulanIni: number
  tarikBulanIni: number
  anggotaAktif: number
}

export const SIMPANAN_SUKARELA_DATA: SimpananSukarelaRow[] = [
  { id: 1, noAnggota: 'KOP-001', nama: 'Budi Santoso', saldo: 15_500_000, totalSetor: 18_000_000, totalTarik: 2_500_000, transaksiTerakhir: '15 Des 2024' },
  { id: 2, noAnggota: 'KOP-002', nama: 'Siti Rahayu', saldo: 8_200_000, totalSetor: 10_500_000, totalTarik: 2_300_000, transaksiTerakhir: '20 Des 2024' },
  { id: 3, noAnggota: 'KOP-003', nama: 'Ahmad Hidayat', saldo: 22_000_000, totalSetor: 25_000_000, totalTarik: 3_000_000, transaksiTerakhir: '18 Des 2024' },
  { id: 4, noAnggota: 'KOP-004', nama: 'Dewi Lestari', saldo: 12_300_000, totalSetor: 14_000_000, totalTarik: 1_700_000, transaksiTerakhir: '22 Des 2024' },
  { id: 5, noAnggota: 'KOP-005', nama: 'Eko Prasetyo', saldo: 31_500_000, totalSetor: 35_000_000, totalTarik: 3_500_000, transaksiTerakhir: '10 Des 2024' },
  { id: 6, noAnggota: 'KOP-006', nama: 'Fitri Handayani', saldo: 7_800_000, totalSetor: 9_000_000, totalTarik: 1_200_000, transaksiTerakhir: '25 Des 2024' },
  { id: 7, noAnggota: 'KOP-007', nama: 'Gunawan Wibowo', saldo: 18_700_000, totalSetor: 22_000_000, totalTarik: 3_300_000, transaksiTerakhir: '14 Des 2024' },
  { id: 8, noAnggota: 'KOP-008', nama: 'Hesti Purnama', saldo: 9_500_000, totalSetor: 11_000_000, totalTarik: 1_500_000, transaksiTerakhir: '19 Des 2024' },
  { id: 9, noAnggota: 'KOP-009', nama: 'Irfan Hakim', saldo: 14_200_000, totalSetor: 16_500_000, totalTarik: 2_300_000, transaksiTerakhir: '21 Des 2024' },
  { id: 10, noAnggota: 'KOP-010', nama: 'Joko Widodo', saldo: 45_000_000, totalSetor: 50_000_000, totalTarik: 5_000_000, transaksiTerakhir: '23 Des 2024' },
  { id: 11, noAnggota: 'KOP-011', nama: 'Kartini Sari', saldo: 6_500_000, totalSetor: 7_500_000, totalTarik: 1_000_000, transaksiTerakhir: '17 Des 2024' },
  { id: 12, noAnggota: 'KOP-012', nama: 'Lukman Hakim', saldo: 19_800_000, totalSetor: 23_000_000, totalTarik: 3_200_000, transaksiTerakhir: '12 Des 2024' },
  { id: 13, noAnggota: 'KOP-013', nama: 'Maya Utami', saldo: 11_200_000, totalSetor: 13_000_000, totalTarik: 1_800_000, transaksiTerakhir: '16 Des 2024' },
  { id: 14, noAnggota: 'KOP-014', nama: 'Nanda Pratama', saldo: 8_900_000, totalSetor: 10_200_000, totalTarik: 1_300_000, transaksiTerakhir: '24 Des 2024' },
  { id: 15, noAnggota: 'KOP-015', nama: 'Oki Setiawan', saldo: 27_300_000, totalSetor: 31_000_000, totalTarik: 3_700_000, transaksiTerakhir: '11 Des 2024' },
  { id: 16, noAnggota: 'KOP-016', nama: 'Putri Ayu', saldo: 5_200_000, totalSetor: 6_000_000, totalTarik: 800_000, transaksiTerakhir: '26 Des 2024' },
  { id: 17, noAnggota: 'KOP-017', nama: 'Rahmat Hidayat', saldo: 16_100_000, totalSetor: 19_000_000, totalTarik: 2_900_000, transaksiTerakhir: '13 Des 2024' },
  { id: 18, noAnggota: 'KOP-018', nama: 'Sari Dewi', saldo: 10_500_000, totalSetor: 12_000_000, totalTarik: 1_500_000, transaksiTerakhir: '20 Des 2024' },
  { id: 19, noAnggota: 'KOP-019', nama: 'Taufik Rahman', saldo: 13_800_000, totalSetor: 16_000_000, totalTarik: 2_200_000, transaksiTerakhir: '15 Des 2024' },
  { id: 20, noAnggota: 'KOP-020', nama: 'Umar Fauzi', saldo: 21_500_000, totalSetor: 25_000_000, totalTarik: 3_500_000, transaksiTerakhir: '18 Des 2024' },
  { id: 21, noAnggota: 'KOP-021', nama: 'Vera Anggraini', saldo: 7_100_000, totalSetor: 8_200_000, totalTarik: 1_100_000, transaksiTerakhir: '22 Des 2024' },
  { id: 22, noAnggota: 'KOP-022', nama: 'Wahyu Nugroho', saldo: 14_600_000, totalSetor: 17_000_000, totalTarik: 2_400_000, transaksiTerakhir: '19 Des 2024' },
]

export function getSimpananSukarelaSummary(data: SimpananSukarelaRow[]): SimpananSukarelaSummary {
  return {
    totalSaldo: data.reduce((s, r) => s + r.saldo, 0),
    setorBulanIni: 12_350_000,
    tarikBulanIni: 3_200_000,
    anggotaAktif: data.length,
  }
}

// ─── Shared helpers ──────────────────────────────────────────────

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}
