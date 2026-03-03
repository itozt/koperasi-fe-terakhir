/**
 * Format a number as Indonesian Rupiah currency string.
 * @example formatRupiah(1000000) => "Rp 1.000.000"
 */
export function formatRupiah(amount: number): string {
  const formatted = Math.abs(amount)
    .toFixed(0)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Calculate flat-method installment.
 * Monthly interest is constant: (principal * annualRate / 100) / 12
 * Monthly principal is constant: principal / tenorMonths
 */
export function calculateFlatInstallment(
  principal: number,
  annualRate: number,
  tenorMonths: number,
): { pokok: number; bunga: number; total: number } {
  const monthlyPrincipal = principal / tenorMonths;
  const monthlyInterest = (principal * annualRate) / 100 / 12;
  return {
    pokok: Math.round(monthlyPrincipal),
    bunga: Math.round(monthlyInterest),
    total: Math.round(monthlyPrincipal + monthlyInterest),
  };
}

/**
 * Calculate effective (declining balance) installment.
 * Interest is calculated on the remaining balance.
 */
export function calculateEffectiveInstallment(
  sisaPokok: number,
  annualRate: number,
  tenorMonths: number,
  angsuranKe: number,
  totalPrincipal: number,
): { pokok: number; bunga: number; total: number } {
  const monthlyPrincipal = totalPrincipal / tenorMonths;
  const monthlyInterest = (sisaPokok * annualRate) / 100 / 12;
  return {
    pokok: Math.round(monthlyPrincipal),
    bunga: Math.round(monthlyInterest),
    total: Math.round(monthlyPrincipal + monthlyInterest),
  };
}

/**
 * Calculate annuity installment.
 * Fixed total payment each month with changing principal/interest composition.
 * Uses the PMT (Payment) formula.
 */
export function calculateAnnuityInstallment(
  principal: number,
  annualRate: number,
  tenorMonths: number,
  angsuranKe: number,
): { pokok: number; bunga: number; total: number } {
  const monthlyRate = annualRate / 100 / 12;

  if (monthlyRate === 0) {
    const monthlyPrincipal = principal / tenorMonths;
    return {
      pokok: Math.round(monthlyPrincipal),
      bunga: 0,
      total: Math.round(monthlyPrincipal),
    };
  }

  // PMT formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
  const factor = Math.pow(1 + monthlyRate, tenorMonths);
  const totalPayment = (principal * (monthlyRate * factor)) / (factor - 1);

  // Calculate remaining balance before this installment
  // B(k-1) = P * [(1+r)^n - (1+r)^(k-1)] / [(1+r)^n - 1]
  const prevFactor = Math.pow(1 + monthlyRate, angsuranKe - 1);
  const remainingBalance = (principal * (factor - prevFactor)) / (factor - 1);

  const monthlyInterest = remainingBalance * monthlyRate;
  const monthlyPrincipal = totalPayment - monthlyInterest;

  return {
    pokok: Math.round(monthlyPrincipal),
    bunga: Math.round(monthlyInterest),
    total: Math.round(totalPayment),
  };
}

/**
 * Generate a full amortization schedule for a loan.
 * @param method - 'flat' | 'menurun' (effective/declining) | 'anuitas' (annuity)
 */
export function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  tenorMonths: number,
  method: 'flat' | 'menurun' | 'anuitas',
): Array<{
  no: number;
  pokok: number;
  bunga: number;
  total: number;
  sisaPokok: number;
}> {
  const schedule: Array<{
    no: number;
    pokok: number;
    bunga: number;
    total: number;
    sisaPokok: number;
  }> = [];

  let remainingBalance = principal;

  for (let i = 1; i <= tenorMonths; i++) {
    let installment: { pokok: number; bunga: number; total: number };

    switch (method) {
      case 'flat':
        installment = calculateFlatInstallment(
          principal,
          annualRate,
          tenorMonths,
        );
        break;
      case 'menurun':
        installment = calculateEffectiveInstallment(
          remainingBalance,
          annualRate,
          tenorMonths,
          i,
          principal,
        );
        break;
      case 'anuitas':
        installment = calculateAnnuityInstallment(
          principal,
          annualRate,
          tenorMonths,
          i,
        );
        break;
    }

    // For the last installment, adjust principal to clear remaining balance exactly
    if (i === tenorMonths) {
      installment.pokok = remainingBalance;
      installment.total = installment.pokok + installment.bunga;
    }

    remainingBalance = Math.max(0, remainingBalance - installment.pokok);

    schedule.push({
      no: i,
      pokok: installment.pokok,
      bunga: installment.bunga,
      total: installment.total,
      sisaPokok: remainingBalance,
    });
  }

  return schedule;
}

/**
 * Determine collectibility classification based on days overdue.
 * Following Indonesian banking regulations (POJK).
 * - 0 days: 'lancar' (current)
 * - 1-90 days: 'kurang_lancar' (substandard)
 * - 91-180 days: 'diragukan' (doubtful)
 * - >180 days: 'macet' (loss)
 */
export function getCollectibilityLabel(daysOverdue: number): string {
  if (daysOverdue <= 0) return 'lancar';
  if (daysOverdue <= 90) return 'kurang_lancar';
  if (daysOverdue <= 180) return 'diragukan';
  return 'macet';
}

/**
 * Calculate late payment penalty with a maximum cap.
 * @param amount - The overdue payment amount
 * @param daysLate - Number of days late
 * @param ratePerDay - Daily penalty rate (e.g., 0.001 for 0.1% per day)
 * @param maxPercent - Maximum penalty as a percentage of amount (e.g., 0.1 for 10%)
 * @returns The penalty amount, capped at maxPercent * amount
 */
export function calculatePenalty(
  amount: number,
  daysLate: number,
  ratePerDay: number,
  maxPercent: number,
): number {
  if (daysLate <= 0) return 0;
  const penalty = amount * ratePerDay * daysLate;
  const maxPenalty = amount * maxPercent;
  return Math.round(Math.min(penalty, maxPenalty));
}
