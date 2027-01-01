import { AlertNotifyFrequency } from "../GlobalTypes/AlertNotifyFrequency";

/**
 * Persisted or optimistically created price alert for a stock.
 */
export interface StockPriceAlert {
  id: string;
  ticker: string;
  stockName: string;
  targetPrice: number;
  frequency: AlertNotifyFrequency;
  createdAt: number;
  updatedAt: number;
}
