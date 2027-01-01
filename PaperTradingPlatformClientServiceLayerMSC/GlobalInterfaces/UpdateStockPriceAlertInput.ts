import { AlertNotifyFrequency } from "../GlobalTypes/AlertNotifyFrequency";

/**
 * Input payload for modifying an existing stock price alert.
 */
export interface UpdateStockPriceAlertInput {
  ticker: string;
  id: string;
  targetPrice: number;
  frequency: AlertNotifyFrequency;
}
