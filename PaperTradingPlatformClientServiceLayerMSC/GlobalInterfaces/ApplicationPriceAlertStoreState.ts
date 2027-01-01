import { CreateStockPriceAlertInput } from "./CreateStockPriceAlertInput";
import { StockPriceAlert } from "./StockPriceAlert";
import { UpdateStockPriceAlertInput } from "./UpdateStockPriceAlertInput";

/**
 * Global Zustand state shape for stock price alerts keyed by ticker.
 */
export interface ApplicationPriceAlertStoreState {
  alertsByTicker: Record<string, StockPriceAlert[]>;
  createAlert: (input: CreateStockPriceAlertInput) => StockPriceAlert;
  updateAlert: (input: UpdateStockPriceAlertInput) => StockPriceAlert | null;
  deleteAlert: (ticker: string, id: string) => void;
  replaceAlertsForTicker: (ticker: string, alerts: StockPriceAlert[]) => void;
}
