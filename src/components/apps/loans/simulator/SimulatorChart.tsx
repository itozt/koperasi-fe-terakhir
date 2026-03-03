'use client';

import React, { useMemo, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface SimulatorChartProps {
  principal: number;
  tenor: number;
  rate: number;
  method: 'flat' | 'menurun' | 'anuitas';
}

interface ChartData {
  categories: string[];
  principalData: number[];
  interestData: number[];
}

function generateChartData(
  principal: number,
  tenor: number,
  annualRate: number,
  method: 'flat' | 'menurun' | 'anuitas',
): ChartData {
  const categories: string[] = [];
  const principalData: number[] = [];
  const interestData: number[] = [];
  let remaining = principal;

  for (let i = 1; i <= tenor; i++) {
    categories.push(`Bln ${i}`);

    if (method === 'flat') {
      const monthlyPrincipal = principal / tenor;
      const monthlyInterest = (principal * annualRate) / 100 / 12;
      principalData.push(Math.round(monthlyPrincipal));
      interestData.push(Math.round(monthlyInterest));
      remaining -= monthlyPrincipal;
    } else if (method === 'menurun') {
      const monthlyPrincipal = principal / tenor;
      const monthlyRate = annualRate / 100 / 12;
      const interest = remaining * monthlyRate;
      principalData.push(Math.round(monthlyPrincipal));
      interestData.push(Math.round(interest));
      remaining -= monthlyPrincipal;
    } else if (method === 'anuitas') {
      const r = annualRate / 100 / 12;
      const n = tenor;
      const pmt =
        (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
      const interest = remaining * r;
      const principalPayment = pmt - interest;
      principalData.push(Math.round(principalPayment));
      interestData.push(Math.round(interest));
      remaining -= principalPayment;
    }

    if (remaining < 0) remaining = 0;
  }

  return { categories, principalData, interestData };
}

const methodLabels: Record<string, string> = {
  flat: 'Flat',
  menurun: 'Menurun (Efektif)',
  anuitas: 'Anuitas',
};

export default function SimulatorChart({
  principal,
  tenor,
  rate,
  method,
}: SimulatorChartProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartData = useMemo(
    () => generateChartData(principal, tenor, rate, method),
    [principal, tenor, rate, method],
  );

  const series = [
    {
      name: 'Pokok',
      data: chartData.principalData,
    },
    {
      name: 'Bunga',
      data: chartData.interestData,
    },
  ];

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      stacked: true,
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: false,
          zoom: false,
          zoomin: false,
          zoomout: false,
          pan: false,
          reset: false,
        },
      },
      fontFamily: 'inherit',
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: tenor > 36 ? '90%' : '65%',
        borderRadius: 2,
      },
    },
    colors: ['#3b82f6', '#f97316'],
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 1,
      colors: ['transparent'],
    },
    xaxis: {
      categories: chartData.categories,
      labels: {
        rotate: -45,
        rotateAlways: tenor > 24,
        style: {
          fontSize: '11px',
        },
      },
    },
    yaxis: {
      labels: {
        formatter: (val: number) => {
          if (val >= 1000000) {
            return `${(val / 1000000).toFixed(1)}jt`;
          } else if (val >= 1000) {
            return `${(val / 1000).toFixed(0)}rb`;
          }
          return String(val);
        },
      },
    },
    tooltip: {
      y: {
        formatter: (val: number) => formatRupiah(val),
      },
    },
    fill: {
      opacity: 1,
    },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
    },
    grid: {
      borderColor: '#e5e7eb',
      strokeDashArray: 4,
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Komposisi Pokok vs Bunga</CardTitle>
        <CardDescription>
          Grafik komposisi pembayaran pokok dan bunga per bulan - Metode{' '}
          {methodLabels[method]}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isMounted ? (
          <Chart
            options={options}
            series={series}
            type='bar'
            height={400}
            width='100%'
          />
        ) : (
          <div className='flex h-[400px] items-center justify-center'>
            <p className='text-sm text-muted-foreground'>Memuat grafik...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
