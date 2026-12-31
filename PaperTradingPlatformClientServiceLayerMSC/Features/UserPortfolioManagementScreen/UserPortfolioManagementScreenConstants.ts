import ApplicationSurfaceElevationConstants from "../../GlobalConstants/ApplicationSurfaceElevationConstants";

export type PortfolioHoldingCategory = "stocks" | "us_stocks" | "bonds";

export interface PortfolioHoldingCategoryChip {
  key: PortfolioHoldingCategory;
  label: string;
}

export interface PortfolioHoldingSummary {
  totalHoldings: string;
  totalHoldingsAmount: number;
  currencyPrefix: string;
  locale: string;
  totalReturns: string;
  totalReturnsAmount: number;
  totalReturnsSuffix: string;
  invested: string;
  investedAmount: number;
  isPositive: boolean;
}

export interface PortfolioHoldingItem {
  monogram: string;
  badgeColors: readonly [string, string];
  ticker: string;
  subtitle: string;
  currentValue: string;
  investedValue: string;
  profitLoss: string;
  isPositive: boolean;
}

/**
 * Display constants for the User Portfolio Management screen.
 */
export const USER_PORTFOLIO_MANAGEMENT_CONSTANTS = {
  SCREEN_TITLE: "Portfolio Holdings",
  TOTAL_HOLDINGS_LABEL: "Total holdings",
  TOTAL_RETURNS_LABEL: "Total returns",
  INVESTED_LABEL: "Invested",
  HOLDINGS_SECTION_TITLE: "Your holdings",
  POSITIVE_ACCENT: "#52C46A",
  NEGATIVE_ACCENT: "#FF6B6B",
  DIVIDER_COLOR: "rgba(255, 255, 255, 0.08)",
  ELEVATION: ApplicationSurfaceElevationConstants.Z1_ELEVATED,
  HOLDING_CATEGORY_CHIPS: [
    { key: "stocks", label: "Stocks" },
    { key: "us_stocks", label: "US Stocks" },
    { key: "bonds", label: "Bonds" },
  ] as readonly PortfolioHoldingCategoryChip[],
  HOLDING_SUMMARIES: {
    stocks: {
      totalHoldings: "₹1,14,820.50",
      totalHoldingsAmount: 114820.5,
      currencyPrefix: "₹",
      locale: "en-IN",
      totalReturns: "+₹14,820.50 (+14.82%)",
      totalReturnsAmount: 14820.5,
      totalReturnsSuffix: " (+14.82%)",
      invested: "₹1,00,000.00",
      investedAmount: 100000,
      isPositive: true,
    },
    us_stocks: {
      totalHoldings: "$4,280.40",
      totalHoldingsAmount: 4280.4,
      currencyPrefix: "$",
      locale: "en-US",
      totalReturns: "+$480.40 (+12.64%)",
      totalReturnsAmount: 480.4,
      totalReturnsSuffix: " (+12.64%)",
      invested: "$3,800.00",
      investedAmount: 3800,
      isPositive: true,
    },
    bonds: {
      totalHoldings: "₹52,400.00",
      totalHoldingsAmount: 52400,
      currencyPrefix: "₹",
      locale: "en-IN",
      totalReturns: "+₹2,400.00 (+4.80%)",
      totalReturnsAmount: 2400,
      totalReturnsSuffix: " (+4.80%)",
      invested: "₹50,000.00",
      investedAmount: 50000,
      isPositive: true,
    },
  } as Record<PortfolioHoldingCategory, PortfolioHoldingSummary>,
  HOLDINGS_BY_CATEGORY: {
    stocks: [
      {
        monogram: "R",
        badgeColors: ["#FF6B2C", "#D9381E"],
        ticker: "RELIANCE",
        subtitle: "12 shares · Avg ₹2,710.00",
        currentValue: "₹35,382.00",
        investedValue: "₹32,520.00",
        profitLoss: "+₹2,862.00 (+8.80%)",
        isPositive: true,
      },
      {
        monogram: "TCS",
        badgeColors: ["#3B82F6", "#1D4ED8"],
        ticker: "TCS",
        subtitle: "10 shares · Avg ₹3,520.00",
        currentValue: "₹41,827.50",
        investedValue: "₹35,200.00",
        profitLoss: "+₹6,627.50 (+18.83%)",
        isPositive: true,
      },
      {
        monogram: "TM",
        badgeColors: ["#EF4444", "#B91C1C"],
        ticker: "TATAMOTORS",
        subtitle: "15 shares · Avg ₹995.00",
        currentValue: "₹14,132.70",
        investedValue: "₹14,925.00",
        profitLoss: "-₹792.30 (-5.31%)",
        isPositive: false,
      },
      {
        monogram: "H",
        badgeColors: ["#A855F7", "#7E22CE"],
        ticker: "HDFCBANK",
        subtitle: "14 shares · Avg ₹1,239.64",
        currentValue: "₹23,478.30",
        investedValue: "₹17,355.00",
        profitLoss: "+₹6,123.30 (+35.28%)",
        isPositive: true,
      },
    ],
    us_stocks: [
      {
        monogram: "NV",
        badgeColors: ["#22C55E", "#15803D"],
        ticker: "NVDA",
        subtitle: "14 shares · Avg $118.00",
        currentValue: "$1,932.00",
        investedValue: "$1,652.00",
        profitLoss: "+$280.00 (+16.95%)",
        isPositive: true,
      },
      {
        monogram: "AA",
        badgeColors: ["#64748B", "#334155"],
        ticker: "AAPL",
        subtitle: "6 shares · Avg $205.00",
        currentValue: "$1,468.40",
        investedValue: "$1,230.00",
        profitLoss: "+$238.40 (+19.38%)",
        isPositive: true,
      },
      {
        monogram: "TS",
        badgeColors: ["#E11D48", "#9F1239"],
        ticker: "TSLA",
        subtitle: "4 shares · Avg $229.50",
        currentValue: "$880.00",
        investedValue: "$918.00",
        profitLoss: "-$38.00 (-4.14%)",
        isPositive: false,
      },
    ],
    bonds: [
      {
        monogram: "GS",
        badgeColors: ["#0EA5E9", "#0369A1"],
        ticker: "GSEC 2034",
        subtitle: "25 units · 7.18% Yield",
        currentValue: "₹26,420.00",
        investedValue: "₹25,000.00",
        profitLoss: "+₹1,420.00 (+5.68%)",
        isPositive: true,
      },
      {
        monogram: "NH",
        badgeColors: ["#F59E0B", "#B45309"],
        ticker: "NHAI 2029",
        subtitle: "15 units · 7.65% Yield",
        currentValue: "₹15,610.00",
        investedValue: "₹15,000.00",
        profitLoss: "+₹610.00 (+4.07%)",
        isPositive: true,
      },
      {
        monogram: "SG",
        badgeColors: ["#EAB308", "#A16207"],
        ticker: "SGB 2031",
        subtitle: "10 units · Sovereign Gold",
        currentValue: "₹10,370.00",
        investedValue: "₹10,000.00",
        profitLoss: "+₹370.00 (+3.70%)",
        isPositive: true,
      },
    ],
  } as Record<PortfolioHoldingCategory, readonly PortfolioHoldingItem[]>,
} as const;
