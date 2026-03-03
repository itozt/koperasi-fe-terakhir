'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

interface Transaction {
  id: string;
  tanggal: string;
  type: 'setor' | 'tarik';
  jumlah: number;
  saldo: number;
  keterangan: string;
}

interface SavingTransactionHistoryProps {
  transactions: Transaction[];
  title?: string;
}

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

export default function SavingTransactionHistory({
  transactions,
  title = 'Riwayat Transaksi',
}: SavingTransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <div className='rounded-lg border p-8 text-center text-muted-foreground'>
        Belum ada transaksi
      </div>
    );
  }

  return (
    <div className='space-y-3'>
      <h3 className='text-lg font-semibold'>{title}</h3>
      <div className='rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead className='text-right'>Jumlah</TableHead>
              <TableHead className='text-right'>Saldo</TableHead>
              <TableHead>Keterangan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map(tx => (
              <TableRow key={tx.id}>
                <TableCell>{tx.tanggal}</TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                      tx.type === 'setor'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                    )}
                  >
                    {tx.type === 'setor' ? 'Setoran' : 'Penarikan'}
                  </span>
                </TableCell>
                <TableCell
                  className={cn(
                    'text-right font-medium',
                    tx.type === 'setor' ? 'text-green-600' : 'text-red-600',
                  )}
                >
                  {tx.type === 'setor' ? '+' : '-'}
                  {formatRupiah(tx.jumlah)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(tx.saldo)}
                </TableCell>
                <TableCell className='text-muted-foreground'>
                  {tx.keterangan}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
