'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface AllocationItem {
  id: string;
  label: string;
  percentage: number;
}

const defaultAllocations: AllocationItem[] = [
  { id: 'dana_cadangan', label: 'Dana Cadangan', percentage: 25 },
  {
    id: 'jasa_modal',
    label: 'Jasa Modal Anggota (Jasa Simpanan)',
    percentage: 20,
  },
  {
    id: 'jasa_usaha',
    label: 'Jasa Usaha Anggota (Jasa Pinjaman)',
    percentage: 25,
  },
  { id: 'dana_pengurus', label: 'Dana Pengurus', percentage: 10 },
  { id: 'dana_karyawan', label: 'Dana Karyawan', percentage: 5 },
  {
    id: 'dana_pendidikan',
    label: 'Dana Pendidikan Koperasi',
    percentage: 5,
  },
  { id: 'dana_sosial', label: 'Dana Sosial', percentage: 5 },
  {
    id: 'dana_pembangunan',
    label: 'Dana Pembangunan Daerah Kerja',
    percentage: 5,
  },
];

interface SHUAllocationFormProps {
  shuNeto?: number;
}

const SHUAllocationForm = ({
  shuNeto = 157_500_000,
}: SHUAllocationFormProps) => {
  const [allocations, setAllocations] =
    useState<AllocationItem[]>(defaultAllocations);

  const totalPercentage = allocations.reduce(
    (sum, item) => sum + item.percentage,
    0,
  );

  const isValid = totalPercentage === 100;

  const handlePercentageChange = (id: string, value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value);
    if (isNaN(numValue)) return;

    setAllocations(prev =>
      prev.map(item =>
        item.id === id ? { ...item, percentage: numValue } : item,
      ),
    );
  };

  const handleSave = () => {
    if (!isValid) return;
    // TODO: Implement save logic
    console.log('Saving allocations:', allocations);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Tabel Alokasi SHU</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[60px] text-center'>No</TableHead>
              <TableHead>Pos Alokasi</TableHead>
              <TableHead className='w-[160px] text-center'>
                Persentase (%)
              </TableHead>
              <TableHead className='w-[200px] text-right'>
                Jumlah (Rp)
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allocations.map((item, index) => {
              const amount = (item.percentage / 100) * shuNeto;
              return (
                <TableRow key={item.id}>
                  <TableCell className='text-center font-medium'>
                    {index + 1}
                  </TableCell>
                  <TableCell>{item.label}</TableCell>
                  <TableCell className='text-center'>
                    <Input
                      type='number'
                      min='0'
                      max='100'
                      step='0.5'
                      value={item.percentage}
                      onChange={e =>
                        handlePercentageChange(item.id, e.target.value)
                      }
                      className='w-full text-center'
                    />
                  </TableCell>
                  <TableCell className='text-right font-mono'>
                    {formatRupiah(amount)}
                  </TableCell>
                </TableRow>
              );
            })}
            <TableRow className='bg-stone-50 font-semibold dark:bg-stone-800'>
              <TableCell colSpan={2} className='text-right'>
                Total
              </TableCell>
              <TableCell className='text-center'>{totalPercentage}%</TableCell>
              <TableCell className='text-right font-mono'>
                {formatRupiah((totalPercentage / 100) * shuNeto)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div className='mt-4 flex items-center justify-between'>
          <div>
            {isValid ? (
              <p className='text-sm font-medium text-green-600'>
                Total alokasi valid (100%)
              </p>
            ) : (
              <p className='text-sm font-medium text-red-600'>
                Total alokasi harus 100% (saat ini: {totalPercentage}%)
              </p>
            )}
          </div>
          <Button onClick={handleSave} disabled={!isValid}>
            Simpan Konfigurasi
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default SHUAllocationForm;
