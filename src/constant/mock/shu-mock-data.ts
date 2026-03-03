export interface SHUMember {
  id: string;
  memberId: string;
  name: string;
  simpananPokok: number;
  simpananWajib: number;
  simpananSukarela: number;
  totalSimpanan: number;
  totalPinjaman: number;
  jma: number;
  jua: number;
  totalShu: number;
  status: 'belum_dibayar' | 'sudah_dibayar' | 'sebagian';
}

export interface SHUPeriod {
  year: number;
  totalPendapatan: number;
  totalBeban: number;
  shuBruto: number;
  pajak: number;
  shuNeto: number;
  status: 'draft' | 'dihitung' | 'disetujui' | 'didistribusikan';
  tanggalRAT: string;
  isLocked: boolean;
}

export interface SHUIncomeStatement {
  year: number;
  pendapatan: {
    bungaPinjaman: number;
    administrasi: number;
    pendapatanLainnya: number;
    total: number;
  };
  beban: {
    bungaSimpanan: number;
    operasional: number;
    penyusutan: number;
    bebanLainnya: number;
    total: number;
  };
  shuBruto: number;
  pajak: number;
  shuNeto: number;
}

export interface SHUAllocationItem {
  name: string;
  percentage: number;
  amount: number;
}

export interface SHUAllocation {
  year: number;
  shuNeto: number;
  items: SHUAllocationItem[];
}

export interface SHUAuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  description: string;
  year: number;
  type: 'perhitungan' | 'distribusi' | 'konfigurasi' | 'pembayaran' | 'audit';
}

export const shuMembers: SHUMember[] = [
  {
    id: '1',
    memberId: 'A-001',
    name: 'Budi Santoso',
    simpananPokok: 500000,
    simpananWajib: 3600000,
    simpananSukarela: 15000000,
    totalSimpanan: 19100000,
    totalPinjaman: 25000000,
    jma: 892453,
    jua: 1245678,
    totalShu: 2138131,
    status: 'sudah_dibayar',
  },
  {
    id: '2',
    memberId: 'A-002',
    name: 'Siti Rahayu',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 8000000,
    totalSimpanan: 10700000,
    totalPinjaman: 15000000,
    jma: 500123,
    jua: 747407,
    totalShu: 1247530,
    status: 'sudah_dibayar',
  },
  {
    id: '3',
    memberId: 'A-003',
    name: 'Ahmad Hidayat',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 20000000,
    totalSimpanan: 25300000,
    totalPinjaman: 30000000,
    jma: 1182107,
    jua: 1494813,
    totalShu: 2676920,
    status: 'belum_dibayar',
  },
  {
    id: '4',
    memberId: 'A-004',
    name: 'Dewi Lestari',
    simpananPokok: 200000,
    simpananWajib: 1800000,
    simpananSukarela: 5000000,
    totalSimpanan: 7000000,
    totalPinjaman: 10000000,
    jma: 326933,
    jua: 498271,
    totalShu: 825204,
    status: 'sudah_dibayar',
  },
  {
    id: '5',
    memberId: 'A-005',
    name: 'Eko Prasetyo',
    simpananPokok: 500000,
    simpananWajib: 3000000,
    simpananSukarela: 12000000,
    totalSimpanan: 15500000,
    totalPinjaman: 20000000,
    jma: 723968,
    jua: 996542,
    totalShu: 1720510,
    status: 'sebagian',
  },
  {
    id: '6',
    memberId: 'A-006',
    name: 'Fitriani Wulandari',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 6000000,
    totalSimpanan: 8700000,
    totalPinjaman: 0,
    jma: 406432,
    jua: 0,
    totalShu: 406432,
    status: 'belum_dibayar',
  },
  {
    id: '7',
    memberId: 'A-007',
    name: 'Gunawan Setiawan',
    simpananPokok: 400000,
    simpananWajib: 3600000,
    simpananSukarela: 10000000,
    totalSimpanan: 14000000,
    totalPinjaman: 35000000,
    jma: 653867,
    jua: 1743948,
    totalShu: 2397815,
    status: 'sudah_dibayar',
  },
  {
    id: '8',
    memberId: 'A-008',
    name: 'Hesti Purnamasari',
    simpananPokok: 500000,
    simpananWajib: 4200000,
    simpananSukarela: 18000000,
    totalSimpanan: 22700000,
    totalPinjaman: 50000000,
    jma: 1060659,
    jua: 2491356,
    totalShu: 3552015,
    status: 'sudah_dibayar',
  },
  {
    id: '9',
    memberId: 'A-009',
    name: 'Irfan Hakim',
    simpananPokok: 200000,
    simpananWajib: 1200000,
    simpananSukarela: 3000000,
    totalSimpanan: 4400000,
    totalPinjaman: 8000000,
    jma: 205547,
    jua: 398617,
    totalShu: 604164,
    status: 'belum_dibayar',
  },
  {
    id: '10',
    memberId: 'A-010',
    name: 'Joko Widodo',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 25000000,
    totalSimpanan: 30300000,
    totalPinjaman: 45000000,
    jma: 1415564,
    jua: 2242221,
    totalShu: 3657785,
    status: 'sudah_dibayar',
  },
  {
    id: '11',
    memberId: 'A-011',
    name: 'Kartini Soekarno',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 7000000,
    totalSimpanan: 9700000,
    totalPinjaman: 12000000,
    jma: 453177,
    jua: 597925,
    totalShu: 1051102,
    status: 'sudah_dibayar',
  },
  {
    id: '12',
    memberId: 'A-012',
    name: 'Lukman Hakim',
    simpananPokok: 400000,
    simpananWajib: 3600000,
    simpananSukarela: 11000000,
    totalSimpanan: 15000000,
    totalPinjaman: 18000000,
    jma: 700614,
    jua: 896888,
    totalShu: 1597502,
    status: 'sebagian',
  },
  {
    id: '13',
    memberId: 'A-013',
    name: 'Megawati Putri',
    simpananPokok: 500000,
    simpananWajib: 4200000,
    simpananSukarela: 16000000,
    totalSimpanan: 20700000,
    totalPinjaman: 22000000,
    jma: 966985,
    jua: 1096196,
    totalShu: 2063181,
    status: 'belum_dibayar',
  },
  {
    id: '14',
    memberId: 'A-014',
    name: 'Nugroho Budi',
    simpananPokok: 200000,
    simpananWajib: 1800000,
    simpananSukarela: 4000000,
    totalSimpanan: 6000000,
    totalPinjaman: 5000000,
    jma: 280228,
    jua: 249136,
    totalShu: 529364,
    status: 'sudah_dibayar',
  },
  {
    id: '15',
    memberId: 'A-015',
    name: 'Oktavia Sari',
    simpananPokok: 300000,
    simpananWajib: 3000000,
    simpananSukarela: 9000000,
    totalSimpanan: 12300000,
    totalPinjaman: 15000000,
    jma: 574594,
    jua: 747407,
    totalShu: 1322001,
    status: 'sudah_dibayar',
  },
  {
    id: '16',
    memberId: 'A-016',
    name: 'Purnomo Adi',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 22000000,
    totalSimpanan: 27300000,
    totalPinjaman: 40000000,
    jma: 1275422,
    jua: 1993084,
    totalShu: 3268506,
    status: 'belum_dibayar',
  },
  {
    id: '17',
    memberId: 'A-017',
    name: 'Ratna Dewi',
    simpananPokok: 400000,
    simpananWajib: 3000000,
    simpananSukarela: 8000000,
    totalSimpanan: 11400000,
    totalPinjaman: 0,
    jma: 532500,
    jua: 0,
    totalShu: 532500,
    status: 'sudah_dibayar',
  },
  {
    id: '18',
    memberId: 'A-018',
    name: 'Surya Darma',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 6000000,
    totalSimpanan: 8700000,
    totalPinjaman: 28000000,
    jma: 406432,
    jua: 1395159,
    totalShu: 1801591,
    status: 'sebagian',
  },
  {
    id: '19',
    memberId: 'A-019',
    name: 'Tri Wahyuni',
    simpananPokok: 200000,
    simpananWajib: 1800000,
    simpananSukarela: 3500000,
    totalSimpanan: 5500000,
    totalPinjaman: 7000000,
    jma: 256884,
    jua: 348790,
    totalShu: 605674,
    status: 'sudah_dibayar',
  },
  {
    id: '20',
    memberId: 'A-020',
    name: 'Umar Faruq',
    simpananPokok: 500000,
    simpananWajib: 4200000,
    simpananSukarela: 14000000,
    totalSimpanan: 18700000,
    totalPinjaman: 32000000,
    jma: 873762,
    jua: 1594467,
    totalShu: 2468229,
    status: 'belum_dibayar',
  },
  {
    id: '21',
    memberId: 'A-021',
    name: 'Vina Panduwinata',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 5000000,
    totalSimpanan: 7700000,
    totalPinjaman: 10000000,
    jma: 359616,
    jua: 498271,
    totalShu: 857887,
    status: 'sudah_dibayar',
  },
  {
    id: '22',
    memberId: 'A-022',
    name: 'Wahyu Hidayat',
    simpananPokok: 400000,
    simpananWajib: 3600000,
    simpananSukarela: 13000000,
    totalSimpanan: 17000000,
    totalPinjaman: 20000000,
    jma: 794339,
    jua: 996542,
    totalShu: 1790881,
    status: 'sudah_dibayar',
  },
  {
    id: '23',
    memberId: 'A-023',
    name: 'Yusuf Ibrahim',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 19000000,
    totalSimpanan: 24300000,
    totalPinjaman: 38000000,
    jma: 1135392,
    jua: 1893430,
    totalShu: 3028822,
    status: 'belum_dibayar',
  },
  {
    id: '24',
    memberId: 'A-024',
    name: 'Zahra Amelia',
    simpananPokok: 200000,
    simpananWajib: 1800000,
    simpananSukarela: 2000000,
    totalSimpanan: 4000000,
    totalPinjaman: 3000000,
    jma: 186866,
    jua: 149481,
    totalShu: 336347,
    status: 'sudah_dibayar',
  },
  {
    id: '25',
    memberId: 'A-025',
    name: 'Agus Supriyanto',
    simpananPokok: 400000,
    simpananWajib: 3000000,
    simpananSukarela: 10000000,
    totalSimpanan: 13400000,
    totalPinjaman: 15000000,
    jma: 625838,
    jua: 747407,
    totalShu: 1373245,
    status: 'sudah_dibayar',
  },
];

export const shuPeriods: SHUPeriod[] = [
  {
    year: 2024,
    totalPendapatan: 485000000,
    totalBeban: 310000000,
    shuBruto: 175000000,
    pajak: 17500000,
    shuNeto: 157500000,
    status: 'dihitung',
    tanggalRAT: '2025-03-15',
    isLocked: false,
  },
  {
    year: 2023,
    totalPendapatan: 430000000,
    totalBeban: 270000000,
    shuBruto: 160000000,
    pajak: 16000000,
    shuNeto: 144000000,
    status: 'didistribusikan',
    tanggalRAT: '2024-03-20',
    isLocked: true,
  },
  {
    year: 2022,
    totalPendapatan: 380000000,
    totalBeban: 232000000,
    shuBruto: 148000000,
    pajak: 14800000,
    shuNeto: 133200000,
    status: 'didistribusikan',
    tanggalRAT: '2023-03-18',
    isLocked: true,
  },
  {
    year: 2021,
    totalPendapatan: 350000000,
    totalBeban: 215000000,
    shuBruto: 135000000,
    pajak: 13500000,
    shuNeto: 121500000,
    status: 'didistribusikan',
    tanggalRAT: '2022-03-12',
    isLocked: true,
  },
];

export const shuIncomeStatements: SHUIncomeStatement[] = [
  {
    year: 2024,
    pendapatan: {
      bungaPinjaman: 320000000,
      administrasi: 45000000,
      pendapatanLainnya: 120000000,
      total: 485000000,
    },
    beban: {
      bungaSimpanan: 85000000,
      operasional: 135000000,
      penyusutan: 42000000,
      bebanLainnya: 48000000,
      total: 310000000,
    },
    shuBruto: 175000000,
    pajak: 17500000,
    shuNeto: 157500000,
  },
  {
    year: 2023,
    pendapatan: {
      bungaPinjaman: 285000000,
      administrasi: 40000000,
      pendapatanLainnya: 105000000,
      total: 430000000,
    },
    beban: {
      bungaSimpanan: 72000000,
      operasional: 120000000,
      penyusutan: 38000000,
      bebanLainnya: 40000000,
      total: 270000000,
    },
    shuBruto: 160000000,
    pajak: 16000000,
    shuNeto: 144000000,
  },
  {
    year: 2022,
    pendapatan: {
      bungaPinjaman: 248000000,
      administrasi: 35000000,
      pendapatanLainnya: 97000000,
      total: 380000000,
    },
    beban: {
      bungaSimpanan: 62000000,
      operasional: 105000000,
      penyusutan: 35000000,
      bebanLainnya: 30000000,
      total: 232000000,
    },
    shuBruto: 148000000,
    pajak: 14800000,
    shuNeto: 133200000,
  },
  {
    year: 2021,
    pendapatan: {
      bungaPinjaman: 225000000,
      administrasi: 32000000,
      pendapatanLainnya: 93000000,
      total: 350000000,
    },
    beban: {
      bungaSimpanan: 58000000,
      operasional: 98000000,
      penyusutan: 32000000,
      bebanLainnya: 27000000,
      total: 215000000,
    },
    shuBruto: 135000000,
    pajak: 13500000,
    shuNeto: 121500000,
  },
];

export const shuAllocations: SHUAllocation[] = [
  {
    year: 2024,
    shuNeto: 157500000,
    items: [
      { name: 'Dana Cadangan', percentage: 25, amount: 39375000 },
      {
        name: 'Jasa Modal Anggota (Jasa Simpanan)',
        percentage: 20,
        amount: 31500000,
      },
      {
        name: 'Jasa Usaha Anggota (Jasa Pinjaman)',
        percentage: 25,
        amount: 39375000,
      },
      { name: 'Dana Pengurus', percentage: 10, amount: 15750000 },
      { name: 'Dana Karyawan', percentage: 5, amount: 7875000 },
      { name: 'Dana Pendidikan Koperasi', percentage: 5, amount: 7875000 },
      { name: 'Dana Sosial', percentage: 5, amount: 7875000 },
      { name: 'Dana Pembangunan Daerah Kerja', percentage: 5, amount: 7875000 },
    ],
  },
];

export const shuTrendData = [
  { year: 2020, shuBruto: 120000000, shuNeto: 95000000 },
  { year: 2021, shuBruto: 135000000, shuNeto: 108000000 },
  { year: 2022, shuBruto: 148000000, shuNeto: 118000000 },
  { year: 2023, shuBruto: 160000000, shuNeto: 132000000 },
  { year: 2024, shuBruto: 175000000, shuNeto: 157500000 },
];

export const shuAuditLogs: SHUAuditLogEntry[] = [
  {
    id: '1',
    timestamp: '2024-12-15 14:30:00',
    user: 'Admin Koperasi',
    action: 'Menghitung SHU',
    description: 'Menghitung SHU tahun buku 2024',
    year: 2024,
    type: 'perhitungan',
  },
  {
    id: '2',
    timestamp: '2024-12-15 15:00:00',
    user: 'Bendahara',
    action: 'Review Perhitungan',
    description: 'Mereview hasil perhitungan SHU 2024',
    year: 2024,
    type: 'perhitungan',
  },
  {
    id: '3',
    timestamp: '2024-11-20 10:00:00',
    user: 'Admin Koperasi',
    action: 'Ubah Alokasi',
    description: 'Mengubah alokasi Dana Cadangan dari 20% menjadi 25%',
    year: 2024,
    type: 'konfigurasi',
  },
  {
    id: '4',
    timestamp: '2024-11-20 10:05:00',
    user: 'Admin Koperasi',
    action: 'Ubah Alokasi',
    description: 'Mengubah alokasi Jasa Modal dari 25% menjadi 20%',
    year: 2024,
    type: 'konfigurasi',
  },
  {
    id: '5',
    timestamp: '2024-03-25 09:00:00',
    user: 'Ketua Koperasi',
    action: 'Distribusi SHU',
    description: 'Memproses distribusi SHU tahun 2023',
    year: 2023,
    type: 'distribusi',
  },
  {
    id: '6',
    timestamp: '2024-03-25 10:30:00',
    user: 'Bendahara',
    action: 'Pembayaran SHU',
    description: 'Membayar SHU anggota A-001 Budi Santoso sebesar Rp 1.850.000',
    year: 2023,
    type: 'pembayaran',
  },
  {
    id: '7',
    timestamp: '2024-03-25 10:45:00',
    user: 'Bendahara',
    action: 'Pembayaran SHU',
    description: 'Membayar SHU anggota A-002 Siti Rahayu sebesar Rp 1.120.000',
    year: 2023,
    type: 'pembayaran',
  },
  {
    id: '8',
    timestamp: '2024-03-20 08:00:00',
    user: 'Ketua Koperasi',
    action: 'Persetujuan RAT',
    description: 'Menyetujui perhitungan SHU 2023 pada RAT',
    year: 2023,
    type: 'audit',
  },
  {
    id: '9',
    timestamp: '2024-03-18 14:00:00',
    user: 'Admin Koperasi',
    action: 'Kunci Perhitungan',
    description: 'Mengunci perhitungan SHU tahun 2023',
    year: 2023,
    type: 'perhitungan',
  },
  {
    id: '10',
    timestamp: '2023-12-10 11:00:00',
    user: 'Admin Koperasi',
    action: 'Menghitung SHU',
    description: 'Menghitung SHU tahun buku 2023',
    year: 2023,
    type: 'perhitungan',
  },
  {
    id: '11',
    timestamp: '2023-04-15 09:00:00',
    user: 'Bendahara',
    action: 'Simpan Konfigurasi',
    description: 'Menyimpan konfigurasi alokasi tahun buku 2023',
    year: 2023,
    type: 'konfigurasi',
  },
  {
    id: '12',
    timestamp: '2023-03-18 08:30:00',
    user: 'Ketua Koperasi',
    action: 'Distribusi SHU',
    description: 'Memproses distribusi SHU tahun 2022',
    year: 2022,
    type: 'distribusi',
  },
  {
    id: '13',
    timestamp: '2022-03-20 09:00:00',
    user: 'Admin Koperasi',
    action: 'Ubah Alokasi',
    description: 'Mengubah alokasi Dana Sosial dari 3% menjadi 5%',
    year: 2022,
    type: 'konfigurasi',
  },
  {
    id: '14',
    timestamp: '2021-04-05 10:00:00',
    user: 'Bendahara',
    action: 'Simpan Konfigurasi',
    description: 'Konfigurasi alokasi awal tahun buku 2021',
    year: 2021,
    type: 'konfigurasi',
  },
  {
    id: '15',
    timestamp: '2021-03-12 08:00:00',
    user: 'Ketua Koperasi',
    action: 'Persetujuan RAT',
    description: 'RAT tahun buku 2020 - persetujuan SHU',
    year: 2020,
    type: 'audit',
  },
];
