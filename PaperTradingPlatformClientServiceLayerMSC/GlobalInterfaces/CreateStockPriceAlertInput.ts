import { AlertNotifyFrequency } from "../GlobalTypes/AlertNotifyFrequency";

/**
 * Input payload for creating a new stock price alert.
 */
export interface CreateStockPriceAlertInput {
  ticker: string;
  stockName: string;
  targetPrice: number;
  frequency: AlertNotifyFrequency;
}
