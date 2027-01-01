import { create } from "zustand";
import { ApplicationPriceAlertStoreState } from "../GlobalInterfaces/ApplicationPriceAlertStoreState";
import { StockPriceAlert } from "../GlobalInterfaces/StockPriceAlert";

const EMPTY_ALERTS: readonly StockPriceAlert[] = [];

/**
 * Global Zustand store for stock price alerts keyed by stock ticker.
 * Exposes `replaceAlertsForTicker` for future TanStack Query sync and
 * optimistic rollback.
 */
export const useApplicationPriceAlertStore =
  create<ApplicationPriceAlertStoreState>((set) => ({
    alertsByTicker: {},

    createAlert: ({ ticker, stockName, targetPrice, frequency }) => {
      const now = Date.now();
      const newAlert: StockPriceAlert = {
        id: `alert-${now}-${Math.random().toString(36).slice(2, 7)}`,
        ticker,
        stockName,
        targetPrice,
        frequency,
        createdAt: now,
        updatedAt: now,
      };
      set((state) => ({
        alertsByTicker: {
          ...state.alertsByTicker,
          [ticker]: [newAlert, ...(state.alertsByTicker[ticker] ?? [])],
        },
      }));
      return newAlert;
    },

    updateAlert: ({ ticker, id, targetPrice, frequency }) => {
      let updated: StockPriceAlert | null = null;
      set((state) => {
        const current = state.alertsByTicker[ticker] ?? [];
        const next = current.map((item) => {
          if (item.id !== id) {
            return item;
          }
          updated = {
            ...item,
            targetPrice,
            frequency,
            updatedAt: Date.now(),
          };
          return updated;
        });
        return {
          alertsByTicker: {
            ...state.alertsByTicker,
            [ticker]: next,
          },
        };
      });
      return updated;
    },

    deleteAlert: (ticker, id) =>
      set((state) => ({
        alertsByTicker: {
          ...state.alertsByTicker,
          [ticker]: (state.alertsByTicker[ticker] ?? []).filter(
            (item) => item.id !== id
          ),
        },
      })),

    replaceAlertsForTicker: (ticker, alerts) =>
      set((state) => ({
        alertsByTicker: {
          ...state.alertsByTicker,
          [ticker]: alerts,
        },
      })),
  }));

export const selectAlertsForTicker =
  (ticker: string) =>
  (state: ApplicationPriceAlertStoreState): readonly StockPriceAlert[] =>
    state.alertsByTicker[ticker] ?? EMPTY_ALERTS;
