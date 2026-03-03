'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const formatRupiah = (amount: number): string => {
  return 'Rp ' + amount.toLocaleString('id-ID');
};

interface IncomeStatementData {
  pendapatanUsaha: {
    bungaPinjaman: number;
    pendapatanAdministrasi: number;
    pendapatanLainnya: number;
  };
  bebanUsaha: {
    bungaSimpanan: number;
    bebanOperasional: number;
    bebanPenyusutan: number;
    bebanLainnya: number;
  };
  pajakRate: number;
}

const dataByYear: Record<string, IncomeStatementData> = {
  '2024': {
    pendapatanUsaha: {
      bungaPinjaman: 320_000_000,
      pendapatanAdministrasi: 45_000_000,
      pendapatanLainnya: 120_000_000,
    },
    bebanUsaha: {
      bungaSimpanan: 85_000_000,
      bebanOperasional: 135_000_000,
      bebanPenyusutan: 42_000_000,
      bebanLainnya: 48_000_000,
    },
    pajakRate: 0.1,
  },
  '2023': {
    pendapatanUsaha: {
      bungaPinjaman: 290_000_000,
      pendapatanAdministrasi: 40_000_000,
      pendapatanLainnya: 105_000_000,
    },
    bebanUsaha: {
      bungaSimpanan: 78_000_000,
      bebanOperasional: 125_000_000,
      bebanPenyusutan: 38_000_000,
      bebanLainnya: 44_000_000,
    },
    pajakRate: 0.1,
  },
  '2022': {
    pendapatanUsaha: {
      bungaPinjaman: 265_000_000,
      pendapatanAdministrasi: 36_000_000,
      pendapatanLainnya: 95_000_000,
    },
    bebanUsaha: {
      bungaSimpanan: 72_000_000,
      bebanOperasional: 118_000_000,
      bebanPenyusutan: 35_000_000,
      bebanLainnya: 40_000_000,
    },
    pajakRate: 0.1,
  },
  '2021': {
    pendapatanUsaha: {
      bungaPinjaman: 240_000_000,
      pendapatanAdministrasi: 32_000_000,
      pendapatanLainnya: 88_000_000,
    },
    bebanUsaha: {
      bungaSimpanan: 65_000_000,
      bebanOperasional: 110_000_000,
      bebanPenyusutan: 32_000_000,
      bebanLainnya: 38_000_000,
    },
    pajakRate: 0.1,
  },
};

interface SHUIncomeStatementProps {
  year: string;
}

const SHUIncomeStatement = ({ year }: SHUIncomeStatementProps) => {
  const data = dataByYear[year] ?? dataByYear['2024'];

  const subtotalPendapatan =
    data.pendapatanUsaha.bungaPinjaman +
    data.pendapatanUsaha.pendapatanAdministrasi +
    data.pendapatanUsaha.pendapatanLainnya;

  const subtotalBeban =
    data.bebanUsaha.bungaSimpanan +
    data.bebanUsaha.bebanOperasional +
    data.bebanUsaha.bebanPenyusutan +
    data.bebanUsaha.bebanLainnya;

  const shuBruto = subtotalPendapatan - subtotalBeban;
  const pajak = Math.round(shuBruto * data.pajakRate);
  const shuNeto = shuBruto - pajak;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Laporan Laba Rugi</CardTitle>
        <CardDescription>
          Perhitungan Sisa Hasil Usaha (SHU) Tahun {year}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[60%]'>Keterangan</TableHead>
              <TableHead className='w-[40%] text-right'>Jumlah</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className='font-bold'>Pendapatan Usaha</TableCell>
              <TableCell />
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Bunga Pinjaman</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.pendapatanUsaha.bungaPinjaman)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Pendapatan Administrasi</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.pendapatanUsaha.pendapatanAdministrasi)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Pendapatan Lainnya</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.pendapatanUsaha.pendapatanLainnya)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='border-t font-bold'>
                Total Pendapatan Usaha
              </TableCell>
              <TableCell className='border-t text-right font-bold'>
                {formatRupiah(subtotalPendapatan)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='h-2' />
              <TableCell className='h-2' />
            </TableRow>
            <TableRow>
              <TableCell className='font-bold'>Beban Usaha</TableCell>
              <TableCell />
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Bunga Simpanan</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.bebanUsaha.bungaSimpanan)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Beban Operasional</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.bebanUsaha.bebanOperasional)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Beban Penyusutan</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.bebanUsaha.bebanPenyusutan)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>Beban Lainnya</TableCell>
              <TableCell className='text-right'>
                {formatRupiah(data.bebanUsaha.bebanLainnya)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='border-t font-bold'>
                Total Beban Usaha
              </TableCell>
              <TableCell className='border-t text-right font-bold'>
                {formatRupiah(subtotalBeban)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='h-2' />
              <TableCell className='h-2' />
            </TableRow>
            <TableRow className='bg-orange-50 dark:bg-orange-950/30'>
              <TableCell className='border-t-2 border-orange-200 font-bold text-orange-700 dark:border-orange-800 dark:text-orange-400'>
                SHU Bruto
              </TableCell>
              <TableCell className='border-t-2 border-orange-200 text-right font-bold text-orange-700 dark:border-orange-800 dark:text-orange-400'>
                {formatRupiah(shuBruto)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className='pl-8'>
                Pajak Penghasilan Badan ({data.pajakRate * 100}%)
              </TableCell>
              <TableCell className='text-right text-red-600 dark:text-red-400'>
                ({formatRupiah(pajak)})
              </TableCell>
            </TableRow>
            <TableRow className='bg-orange-50 dark:bg-orange-950/30'>
              <TableCell className='border-t-2 border-orange-300 text-base font-bold text-orange-800 dark:border-orange-700 dark:text-orange-300'>
                SHU Neto
              </TableCell>
              <TableCell className='border-t-2 border-orange-300 text-right text-base font-bold text-orange-800 dark:border-orange-700 dark:text-orange-300'>
                {formatRupiah(shuNeto)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default SHUIncomeStatement;
