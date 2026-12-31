export type StockTimeframeKey =
  | "1D"
  | "1W"
  | "1M"
  | "3M"
  | "6M"
  | "1Y"
  | "5Y"
  | "ALL";

export interface StockTimeframeChip {
  key: StockTimeframeKey;
  label: string;
}

export interface StockTimeframeData {
  price: number;
  changeAmount: number;
  changePercent: number;
  isPositive: boolean;
  refY: number;
  points: { x: number; y: number }[];
}

export interface StockDetailsProfile {
  ticker: string;
  name: string;
  todaysLow: number;
  todaysHigh: number;
  week52Low: number;
  week52High: number;
  openPrice: number;
  previousClose: number;
  liveVolume: number;
  lowerCircuit: number;
  upperCircuit: number;
  nav: number;
  timeframes: Record<StockTimeframeKey, StockTimeframeData>;
}

export const STOCK_DETAILS_CONSTANTS = {
  POSITIVE_ACCENT: "#52C46A",
  POSITIVE_SOFT: "#6CE084",
  NEGATIVE_ACCENT: "#FF6B6B",
  NEGATIVE_SOFT: "#FF8A8A",
  DIVIDER_COLOR: "rgba(255, 255, 255, 0.08)",
  PERFORMANCE_TITLE: "Performance",
  PERFORMANCE_SUBTITLE: "Price range",
  TIMEFRAME_CHIPS: [
    { key: "1D", label: "1 Day" },
    { key: "1W", label: "1 Week" },
    { key: "1M", label: "1 Month" },
    { key: "3M", label: "3 Months" },
    { key: "6M", label: "6 Months" },
    { key: "1Y", label: "1 Year" },
    { key: "5Y", label: "5 Years" },
    { key: "ALL", label: "All Time" },
  ] as readonly StockTimeframeChip[],
} as const;

function buildTimeframes(
  basePrice: number,
  isPositive1D: boolean,
  pct1D: number
): Record<StockTimeframeKey, StockTimeframeData> {
  const make = (
    pct: number,
    positive: boolean,
    refY: number,
    ys: number[]
  ): StockTimeframeData => {
    const changeAmount = Number(((basePrice * pct) / 100).toFixed(2));
    return {
      price: basePrice,
      changeAmount: positive ? changeAmount : -changeAmount,
      changePercent: positive ? pct : -pct,
      isPositive: positive,
      refY,
      points: ys.map((y, idx) => ({
        x: 8 + idx * 38,
        y,
      })),
    };
  };

  return {
    "1D": make(
      pct1D,
      isPositive1D,
      isPositive1D ? 68 : 48,
      isPositive1D
        ? [92, 80, 88, 66, 72, 54, 58, 36, 30]
        : [28, 38, 34, 54, 62, 74, 68, 86, 94]
    ),
    "1W": make(3.45, true, 72, [96, 86, 76, 80, 62, 58, 46, 38, 28]),
    "1M": make(6.18, true, 64, [94, 88, 70, 74, 52, 60, 44, 34, 24]),
    "3M": make(11.42, true, 66, [98, 82, 86, 68, 56, 48, 52, 30, 22]),
    "6M": make(16.85, true, 70, [102, 92, 78, 64, 70, 52, 40, 32, 20]),
    "1Y": make(24.6, true, 74, [104, 90, 84, 72, 62, 48, 44, 28, 18]),
    "5Y": make(86.4, true, 82, [106, 98, 88, 76, 68, 56, 42, 26, 16]),
    ALL: make(142.8, true, 88, [108, 100, 92, 80, 68, 54, 40, 24, 14]),
  };
}

const STOCK_PROFILES: Record<string, StockDetailsProfile> = {
  RELIANCE: {
    ticker: "RELIANCE",
    name: "Reliance Ind.",
    todaysLow: 2894.2,
    todaysHigh: 2962.8,
    week52Low: 2220.3,
    week52High: 3217.9,
    openPrice: 2905.0,
    previousClose: 2895.2,
    liveVolume: 6482910,
    lowerCircuit: 2605.7,
    upperCircuit: 3184.7,
    nav: 1642.35,
    timeframes: buildTimeframes(2948.5, true, 1.84),
  },
  TCS: {
    ticker: "TCS",
    name: "Tata Consultancy",
    todaysLow: 4090.0,
    todaysHigh: 4198.4,
    week52Low: 3591.5,
    week52High: 4592.25,
    openPrice: 4102.5,
    previousClose: 4084.3,
    liveVolume: 2341820,
    lowerCircuit: 3675.9,
    upperCircuit: 4492.7,
    nav: 1218.4,
    timeframes: buildTimeframes(4182.75, true, 2.41),
  },
  INFY: {
    ticker: "INFY",
    name: "Infosys Ltd.",
    todaysLow: 1858.4,
    todaysHigh: 1906.0,
    week52Low: 1358.35,
    week52High: 1991.4,
    openPrice: 1866.0,
    previousClose: 1864.1,
    liveVolume: 5190440,
    lowerCircuit: 1677.7,
    upperCircuit: 2050.5,
    nav: 842.15,
    timeframes: buildTimeframes(1894.3, true, 1.62),
  },
  TATAMOTORS: {
    ticker: "TATAMOTORS",
    name: "Tata Motors",
    todaysLow: 936.5,
    todaysHigh: 964.2,
    week52Low: 718.0,
    week52High: 1179.0,
    openPrice: 958.0,
    previousClose: 955.05,
    liveVolume: 9842110,
    lowerCircuit: 859.55,
    upperCircuit: 1050.55,
    nav: 486.9,
    timeframes: buildTimeframes(942.18, false, 1.35),
  },
};

/**
 * Resolves a stock profile by ticker or display name, falling back to RELIANCE.
 */
export function getStockDetailsProfile(
  stockName: string,
  ticker?: string
): StockDetailsProfile {
  if (ticker && STOCK_PROFILES[ticker]) {
    return STOCK_PROFILES[ticker];
  }
  const byName = Object.values(STOCK_PROFILES).find(
    (p) => p.name.toLowerCase() === stockName.toLowerCase()
  );
  if (byName) {
    return byName;
  }
  return {
    ...STOCK_PROFILES.RELIANCE,
    ticker: ticker ?? "NSE",
    name: stockName,
  };
}
