'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import SimulatorForm from './SimulatorForm';
import SimulatorResultTable from './SimulatorResultTable';
import SimulatorChart from './SimulatorChart';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface SimulationData {
  principal: number;
  tenor: number;
  rate: number;
  method: 'flat' | 'menurun' | 'anuitas';
}

interface ScenarioResult {
  label: string;
  method: string;
  methodLabel: string;
  totalBunga: number;
  totalBayar: number;
  angsuranPerBulan: number;
}

const methodLabels: Record<string, string> = {
  flat: 'Flat',
  menurun: 'Menurun (Efektif)',
  anuitas: 'Anuitas',
};

function calcScenario(
  principal: number,
  tenor: number,
  annualRate: number,
  method: string,
): { totalBunga: number; totalBayar: number; angsuranPerBulan: number } {
  let totalBunga = 0;
  let angsuranPerBulan = 0;
  let remaining = principal;

  if (method === 'flat') {
    const monthlyPrincipal = principal / tenor;
    const monthlyInterest = (principal * annualRate) / 100 / 12;
    totalBunga = monthlyInterest * tenor;
    angsuranPerBulan = monthlyPrincipal + monthlyInterest;
  } else if (method === 'menurun') {
    const monthlyPrincipal = principal / tenor;
    const monthlyRate = annualRate / 100 / 12;
    for (let i = 0; i < tenor; i++) {
      const interest = remaining * monthlyRate;
      totalBunga += interest;
      if (i === 0) angsuranPerBulan = monthlyPrincipal + interest;
      remaining -= monthlyPrincipal;
    }
  } else if (method === 'anuitas') {
    const r = annualRate / 100 / 12;
    const n = tenor;
    const pmt =
      (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    angsuranPerBulan = pmt;
    for (let i = 0; i < tenor; i++) {
      const interest = remaining * r;
      totalBunga += interest;
      remaining -= pmt - interest;
    }
  }

  return {
    totalBunga,
    totalBayar: principal + totalBunga,
    angsuranPerBulan,
  };
}

export default function LoanSimulatorPage() {
  const [simulation, setSimulation] = useState<SimulationData>({
    principal: 25000000,
    tenor: 24,
    rate: 12,
    method: 'flat',
  });

  const handleSimulate = (data: {
    principal: number;
    tenor: number;
    rate: number;
    method: string;
  }) => {
    setSimulation({
      principal: data.principal,
      tenor: data.tenor,
      rate: data.rate,
      method: data.method as 'flat' | 'menurun' | 'anuitas',
    });
  };

  const quickSummary = useMemo(() => {
    return calcScenario(
      simulation.principal,
      simulation.tenor,
      simulation.rate,
      simulation.method,
    );
  }, [simulation]);

  // Hardcoded 3 comparison scenarios
  const scenarios: ScenarioResult[] = useMemo(() => {
    const scenarioDefs = [
      {
        label: 'Skenario 1',
        method: 'flat',
        principal: simulation.principal,
        tenor: simulation.tenor,
        rate: simulation.rate,
      },
      {
        label: 'Skenario 2',
        method: 'menurun',
        principal: simulation.principal,
        tenor: simulation.tenor,
        rate: simulation.rate,
      },
      {
        label: 'Skenario 3',
        method: 'anuitas',
        principal: simulation.principal,
        tenor: simulation.tenor,
        rate: simulation.rate,
      },
    ];

    return scenarioDefs.map(s => {
      const result = calcScenario(s.principal, s.tenor, s.rate, s.method);
      return {
        label: s.label,
        method: s.method,
        methodLabel: methodLabels[s.method] || s.method,
        totalBunga: result.totalBunga,
        totalBayar: result.totalBayar,
        angsuranPerBulan: result.angsuranPerBulan,
      };
    });
  }, [simulation]);

  const lowestBungaIdx = useMemo(() => {
    let minIdx = 0;
    let minVal = scenarios[0].totalBunga;
    scenarios.forEach((s, i) => {
      if (s.totalBunga < minVal) {
        minVal = s.totalBunga;
        minIdx = i;
      }
    });
    return minIdx;
  }, [scenarios]);

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>Simulasi Pinjaman</h1>
        <p className='text-muted-foreground'>Kalkulator Angsuran Pinjaman</p>
      </div>

      {/* Two Column Layout */}
      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Left: Form */}
        <div className='lg:col-span-1'>
          <SimulatorForm onSimulate={handleSimulate} />
        </div>

        {/* Right: Quick Summary */}
        <div className='lg:col-span-2'>
          <Card className='h-full'>
            <CardHeader>
              <CardTitle className='text-lg'>Ringkasan Simulasi</CardTitle>
              <CardDescription>
                Hasil perhitungan simulasi pinjaman Anda
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='grid grid-cols-2 gap-4'>
                <div className='rounded-lg border bg-blue-50 p-5 dark:bg-blue-950'>
                  <p className='text-xs font-medium text-blue-600 dark:text-blue-400'>
                    Jumlah Pinjaman
                  </p>
                  <p className='mt-2 text-2xl font-bold text-blue-900 dark:text-blue-100'>
                    {formatRupiah(simulation.principal)}
                  </p>
                </div>
                <div className='rounded-lg border bg-orange-50 p-5 dark:bg-orange-950'>
                  <p className='text-xs font-medium text-orange-600 dark:text-orange-400'>
                    Total Bunga
                  </p>
                  <p className='mt-2 text-2xl font-bold text-orange-900 dark:text-orange-100'>
                    {formatRupiah(quickSummary.totalBunga)}
                  </p>
                </div>
                <div className='rounded-lg border bg-green-50 p-5 dark:bg-green-950'>
                  <p className='text-xs font-medium text-green-600 dark:text-green-400'>
                    Total Bayar
                  </p>
                  <p className='mt-2 text-2xl font-bold text-green-900 dark:text-green-100'>
                    {formatRupiah(quickSummary.totalBayar)}
                  </p>
                </div>
                <div className='rounded-lg border bg-purple-50 p-5 dark:bg-purple-950'>
                  <p className='text-xs font-medium text-purple-600 dark:text-purple-400'>
                    Angsuran per Bulan
                  </p>
                  <p className='mt-2 text-2xl font-bold text-purple-900 dark:text-purple-100'>
                    {formatRupiah(quickSummary.angsuranPerBulan)}
                  </p>
                  {simulation.method === 'menurun' && (
                    <p className='mt-1 text-xs text-purple-600 dark:text-purple-400'>
                      * Angsuran bulan pertama
                    </p>
                  )}
                </div>
              </div>

              <div className='grid grid-cols-3 gap-4 text-center'>
                <div className='rounded-lg border p-3'>
                  <p className='text-xs text-muted-foreground'>Metode</p>
                  <p className='mt-1 text-sm font-semibold'>
                    {methodLabels[simulation.method]}
                  </p>
                </div>
                <div className='rounded-lg border p-3'>
                  <p className='text-xs text-muted-foreground'>Tenor</p>
                  <p className='mt-1 text-sm font-semibold'>
                    {simulation.tenor} bulan
                  </p>
                </div>
                <div className='rounded-lg border p-3'>
                  <p className='text-xs text-muted-foreground'>Suku Bunga</p>
                  <p className='mt-1 text-sm font-semibold'>
                    {simulation.rate}% / tahun
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Full Width: Result Table */}
      <SimulatorResultTable
        principal={simulation.principal}
        tenor={simulation.tenor}
        rate={simulation.rate}
        method={simulation.method}
      />

      {/* Full Width: Chart */}
      <SimulatorChart
        principal={simulation.principal}
        tenor={simulation.tenor}
        rate={simulation.rate}
        method={simulation.method}
      />

      {/* Bandingkan Skenario Section */}
      <Card>
        <CardHeader>
          <CardTitle className='text-lg'>Bandingkan Skenario</CardTitle>
          <CardDescription>
            Perbandingan 3 metode bunga untuk parameter pinjaman yang sama
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid gap-4 md:grid-cols-3'>
            {scenarios.map((scenario, idx) => (
              <div
                key={scenario.label}
                className={`rounded-lg border p-5 ${
                  idx === lowestBungaIdx
                    ? 'border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-950'
                    : 'bg-muted/20'
                }`}
              >
                <div className='flex items-center justify-between'>
                  <h3 className='text-sm font-semibold'>{scenario.label}</h3>
                  {idx === lowestBungaIdx && (
                    <span className='rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900 dark:text-green-300'>
                      Bunga Terendah
                    </span>
                  )}
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  Metode: {scenario.methodLabel}
                </p>
                <div className='mt-4 space-y-3'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs text-muted-foreground'>
                      Total Bunga
                    </span>
                    <span
                      className={`text-sm font-semibold ${idx === lowestBungaIdx ? 'text-green-700 dark:text-green-400' : ''}`}
                    >
                      {formatRupiah(scenario.totalBunga)}
                    </span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs text-muted-foreground'>
                      Total Bayar
                    </span>
                    <span className='text-sm font-semibold'>
                      {formatRupiah(scenario.totalBayar)}
                    </span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs text-muted-foreground'>
                      Angsuran/Bulan
                    </span>
                    <span className='text-sm font-semibold'>
                      {formatRupiah(scenario.angsuranPerBulan)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className='flex gap-3'>
        <Button variant='outline' onClick={() => window.print()}>
          Cetak Hasil
        </Button>
        <Button
          variant='outline'
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: 'Simulasi Pinjaman',
                text: `Simulasi pinjaman ${formatRupiah(simulation.principal)} tenor ${simulation.tenor} bulan, bunga ${simulation.rate}% metode ${methodLabels[simulation.method]}`,
              });
            }
          }}
        >
          Bagikan
        </Button>
      </div>
    </div>
  );
}
