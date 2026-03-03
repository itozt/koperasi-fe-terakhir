/**
 * Mock Data: Unrealized Gain/Loss Report
 *
 * This report shows unrealized gains/losses from asset revaluation
 * at month-end. Even in single currency (IDR), this can apply to:
 * - Investment revaluation (stocks, bonds)
 * - Commodity assets (gold, etc.)
 * - Fair value adjustments
 */

export interface UnrealizedGainLossDetail {
  accountName: string;
  period: string; // Format: "Januari 2026"
  foreignValue: number; // Units/Shares/Grams
  bookValue: number; // Book value at beginning of period
  closingRate: number; // Market rate/price at period end
  marketValue: number; // Fair value = foreignValue * closingRate
  unrealizedGainLoss: number; // marketValue - bookValue
}

export interface UnrealizedGainLossCurrency {
  currencyName: string;
  currencyCode: string;
  details: UnrealizedGainLossDetail[];
  subTotalUnrealized: number;
}

export interface UnrealizedGainLossData {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  groupedData: UnrealizedGainLossCurrency[];
  grandTotalUnrealized: number;
}

// Mock data seed
export const mockUnrealizedGainLossData: UnrealizedGainLossData = {
  reportInfo: {
    reportName: 'Laba/Rugi Tidak Terealisasi',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: 'Dari Periode Januari 2025 s/d Januari 2026',
    currency: 'IDR',
  },
  groupedData: [
    {
      currencyName: 'Singapore Dollar',
      currencyCode: 'SGD',
      details: [
        {
          accountName: 'Bank BCA SGD Jakarta (157-375-3993)',
          period: 'Oktober 2025',
          foreignValue: 57680,
          bookValue: 540288560,
          closingRate: 9450.67,
          marketValue: 545114645.6,
          unrealizedGainLoss: 4826085.6,
        },
        {
          accountName: 'Bank BCA SGD Surabaya (102-263-7587)',
          period: 'Oktober 2025',
          foreignValue: 10782,
          bookValue: 100698132.84,
          closingRate: 9450.67,
          marketValue: 101897123.94,
          unrealizedGainLoss: 1198991.1,
        },
        {
          accountName: 'Piutang Usaha Jakarta - SGD',
          period: 'Oktober 2025',
          foreignValue: 76610,
          bookValue: 717605870,
          closingRate: 9450.67,
          marketValue: 724015828.7,
          unrealizedGainLoss: 6409958.7,
        },
        {
          accountName: 'Piutang Usaha Surabaya - SGD',
          period: 'Oktober 2025',
          foreignValue: 146270,
          bookValue: 1380492947.9,
          closingRate: 9450.67,
          marketValue: 1382349500.9,
          unrealizedGainLoss: 1856553,
        },
        {
          accountName: 'Hutang Usaha Jakarta - SGD',
          period: 'Oktober 2025',
          foreignValue: 1133420,
          bookValue: 10736266208,
          closingRate: 9450.67,
          marketValue: 10711578391.4,
          unrealizedGainLoss: 24687816.6,
        },
        {
          accountName: 'Hutang Usaha Surabaya - SGD',
          period: 'November 2025',
          foreignValue: 56000,
          bookValue: 524416499.1,
          closingRate: 9450.67,
          marketValue: 529237520,
          unrealizedGainLoss: -4821020.9,
        },
        {
          accountName: 'Bank BCA SGD Jakarta (157-375-3993)',
          period: 'Desember 2025',
          foreignValue: 57680,
          bookValue: 540288560,
          closingRate: 9543,
          marketValue: 550440240,
          unrealizedGainLoss: 10151680,
        },
        {
          accountName: 'Bank BCA SGD Surabaya (102-263-7587)',
          period: 'Desember 2025',
          foreignValue: 10782,
          bookValue: 100698132.84,
          closingRate: 9543,
          marketValue: 102892626,
          unrealizedGainLoss: 2194493.16,
        },
        {
          accountName: 'Piutang Usaha Jakarta - SGD',
          period: 'Desember 2025',
          foreignValue: 76610,
          bookValue: 717605870,
          closingRate: 9543,
          marketValue: 731089230,
          unrealizedGainLoss: 13483360,
        },
        {
          accountName: 'Piutang Usaha Surabaya - SGD',
          period: 'Desember 2025',
          foreignValue: 48540,
          bookValue: 454674180,
          closingRate: 9543,
          marketValue: 463217220,
          unrealizedGainLoss: 8543040,
        },
        {
          accountName: 'Hutang Usaha Jakarta - SGD',
          period: 'Desember 2025',
          foreignValue: 81020,
          bookValue: 758914340,
          closingRate: 9543,
          marketValue: 773173860,
          unrealizedGainLoss: -14259520,
        },
        {
          accountName: 'Piutang Usaha Jakarta - SGD',
          period: 'Januari 2026',
          foreignValue: 190610,
          bookValue: 1758229230,
          closingRate: 9543,
          marketValue: 1818991230,
          unrealizedGainLoss: 60762000,
        },
        {
          accountName: 'Hutang Usaha Jakarta - SGD',
          period: 'Januari 2026',
          foreignValue: 260420,
          bookValue: 2438817060,
          closingRate: 9543,
          marketValue: 2485188060,
          unrealizedGainLoss: -46371000,
        },
      ],
      subTotalUnrealized: 68662437.26,
    },
    {
      currencyName: 'US Dollar',
      currencyCode: 'USD',
      details: [
        {
          accountName: 'Bank BCA USD Jakarta (273-846-4723)',
          period: 'Desember 2025',
          foreignValue: 73953,
          bookValue: 939203100,
          closingRate: 13475,
          marketValue: 996516675,
          unrealizedGainLoss: 57313575,
        },
        {
          accountName: 'Bank BCA USD Surabaya (247-878-6241)',
          period: 'Desember 2025',
          foreignValue: 19143,
          bookValue: 242885700,
          closingRate: 13475,
          marketValue: 257951925,
          unrealizedGainLoss: 15066225,
        },
        {
          accountName: 'Piutang Usaha Jakarta - USD',
          period: 'Desember 2025',
          foreignValue: 88680,
          bookValue: 1126236000,
          closingRate: 13475,
          marketValue: 1194963000,
          unrealizedGainLoss: 68727000,
        },
        {
          accountName: 'Piutang Usaha Surabaya - USD',
          period: 'Desember 2025',
          foreignValue: 26900,
          bookValue: 341630000,
          closingRate: 13475,
          marketValue: 362477500,
          unrealizedGainLoss: 20847500,
        },
        {
          accountName: 'Hutang Usaha Jakarta - USD',
          period: 'Desember 2025',
          foreignValue: 36250,
          bookValue: 460375000,
          closingRate: 13475,
          marketValue: 488468750,
          unrealizedGainLoss: -28093750,
        },
        {
          accountName: 'Bank BCA USD Jakarta (273-846-4723)',
          period: 'Januari 2026',
          foreignValue: 73953,
          bookValue: 1033493175,
          closingRate: 12700,
          marketValue: 939203100,
          unrealizedGainLoss: -94290075,
        },
        {
          accountName: 'Bank BCA USD Surabaya (247-878-6241)',
          period: 'Januari 2026',
          foreignValue: 19143,
          bookValue: 267523425,
          closingRate: 12700,
          marketValue: 243116100,
          unrealizedGainLoss: -24407325,
        },
        {
          accountName: 'Piutang Usaha Jakarta - USD',
          period: 'Januari 2026',
          foreignValue: 232530,
          bookValue: 3202990500,
          closingRate: 12700,
          marketValue: 2953131000,
          unrealizedGainLoss: -249859500,
        },
        {
          accountName: 'Piutang Usaha Surabaya - USD',
          period: 'Januari 2026',
          foreignValue: 26900,
          bookValue: 375927500,
          closingRate: 12700,
          marketValue: 341630000,
          unrealizedGainLoss: -34297500,
        },
        {
          accountName: 'Hutang Usaha Jakarta - USD',
          period: 'Januari 2026',
          foreignValue: 487440,
          bookValue: 6811974000,
          closingRate: 12700,
          marketValue: 6190488000,
          unrealizedGainLoss: 621486000,
        },
      ],
      subTotalUnrealized: 352492150,
    },
  ],
  grandTotalUnrealized: 421154587.26,
};

/**
 * Filter function for unrealized gain/loss data
 */
export function filterUnrealizedGainLoss(
  data: UnrealizedGainLossData,
  filters: {
    startPeriod?: Date;
    endPeriod?: Date;
    currencyCode?: string;
  },
): UnrealizedGainLossData {
  const { startPeriod, endPeriod, currencyCode } = filters;

  let filteredGroups = data.groupedData.map(group => {
    let filteredDetails = group.details;

    // Filter by period range
    if (startPeriod || endPeriod) {
      filteredDetails = filteredDetails.filter(detail => {
        // Parse period string (e.g., "Januari 2026")
        const monthMap: { [key: string]: number } = {
          Januari: 0,
          Februari: 1,
          Maret: 2,
          April: 3,
          Mei: 4,
          Juni: 5,
          Juli: 6,
          Agustus: 7,
          September: 8,
          Oktober: 9,
          November: 10,
          Desember: 11,
        };

        const [monthStr, yearStr] = detail.period.split(' ');
        const detailDate = new Date(
          parseInt(yearStr),
          monthMap[monthStr] || 0,
          1,
        );

        const matchStart =
          !startPeriod ||
          detailDate >=
            new Date(startPeriod.getFullYear(), startPeriod.getMonth(), 1);
        const matchEnd =
          !endPeriod ||
          detailDate <=
            new Date(endPeriod.getFullYear(), endPeriod.getMonth(), 1);

        return matchStart && matchEnd;
      });
    }

    // Recalculate subtotal
    const subTotalUnrealized = filteredDetails.reduce(
      (sum, detail) => sum + detail.unrealizedGainLoss,
      0,
    );

    return {
      ...group,
      details: filteredDetails,
      subTotalUnrealized,
    };
  });

  // Filter by currency
  if (currencyCode && currencyCode !== 'ALL') {
    filteredGroups = filteredGroups.filter(
      group => group.currencyCode === currencyCode,
    );
  }

  // Remove empty groups
  filteredGroups = filteredGroups.filter(group => group.details.length > 0);

  // Calculate grand total
  const grandTotalUnrealized = filteredGroups.reduce(
    (sum, group) => sum + group.subTotalUnrealized,
    0,
  );

  return {
    ...data,
    groupedData: filteredGroups,
    grandTotalUnrealized,
  };
}
