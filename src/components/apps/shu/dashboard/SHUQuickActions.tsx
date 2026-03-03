'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calculator, Users, FileText, History } from 'lucide-react';

interface QuickAction {
  label: string;
  href: string;
  icon: React.ReactNode;
  variant: 'default' | 'outline' | 'ghost';
}

const actions: QuickAction[] = [
  {
    label: 'Hitung SHU',
    href: '/shu/calculation',
    icon: <Calculator className='h-4 w-4' />,
    variant: 'default',
  },
  {
    label: 'Lihat Distribusi',
    href: '/shu/distribution',
    icon: <Users className='h-4 w-4' />,
    variant: 'outline',
  },
  {
    label: 'Cetak Laporan',
    href: '/shu/reports',
    icon: <FileText className='h-4 w-4' />,
    variant: 'outline',
  },
  {
    label: 'Riwayat Audit',
    href: '/shu/history',
    icon: <History className='h-4 w-4' />,
    variant: 'ghost',
  },
];

export default function SHUQuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Aksi Cepat</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-2 gap-3'>
          {actions.map(action => (
            <Button
              key={action.label}
              variant={action.variant}
              className='h-auto flex-col gap-2 py-4'
              asChild
            >
              <Link href={action.href}>
                {action.icon}
                <span className='text-xs'>{action.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
