import ApplicationSurfaceElevationConstants from "../../GlobalConstants/ApplicationSurfaceElevationConstants";

export type PortfolioHoldingCategory = "stocks" | "us_stocks" | "bonds";

export interface PortfolioHoldingCategoryChip {
  key: PortfolioHoldingCategory;
  label: string;
}

export interface PortfolioHoldingSummary {
  totalHoldings: string;
  totalReturns: string;
  invested: string;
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
      totalReturns: "+₹14,820.50 (+14.82%)",
      invested: "₹1,00,000.00",
      isPositive: true,
    },
    us_stocks: {
      totalHoldings: "$4,280.40",
      totalReturns: "+$480.40 (+12.64%)",
      invested: "$3,800.00",
      isPositive: true,
    },
    bonds: {
      totalHoldings: "₹52,400.00",
      totalReturns: "+₹2,400.00 (+4.80%)",
      invested: "₹50,000.00",
      isPositive: true,
    },
  } as Record<PortfolioHoldingCategory, PortfolioHoldingSummary>,
} as const;
