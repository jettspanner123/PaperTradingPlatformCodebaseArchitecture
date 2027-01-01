import { create } from "zustand";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "./ApplicationHapticFeedbackService";

export type ApplicationToastType = "success" | "error" | "message";

export interface ApplicationToastItem {
  id: string;
  type: ApplicationToastType;
  message: string;
  durationMs: number;
}

export interface ApplicationToastOptions {
  durationMs?: number;
  playHaptic?: boolean;
}

interface ToastStoreState {
  toasts: ApplicationToastItem[];
  enqueue: (item: ApplicationToastItem) => void;
  dismiss: (id: string) => void;
  clearAll: () => void;
}

const MAX_VISIBLE_TOASTS = 4;
const DEFAULT_DURATION_MS = 2800;

export const useApplicationToastStore = create<ToastStoreState>((set) => ({
  toasts: [],
  enqueue: (item) =>
    set((state) => ({
      toasts: [item, ...state.toasts].slice(0, MAX_VISIBLE_TOASTS),
    })),
  dismiss: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
  clearAll: () => set({ toasts: [] }),
}));

const HAPTIC_BY_TOAST_TYPE: Record<
  ApplicationToastType,
  ApplicationHapticFeedbackType
> = {
  success: ApplicationHapticFeedbackType.SUCCESS,
  error: ApplicationHapticFeedbackType.ERROR,
  message: ApplicationHapticFeedbackType.LIGHT,
};

/**
 * Global singleton service for presenting stackable floating top pill toasts
 * with type-matched haptic feedback.
 */
export default class ApplicationToastService {
  private static _current: ApplicationToastService | null = null;
  private _sequence = 0;
  private _timers = new Map<string, ReturnType<typeof setTimeout>>();

  private constructor() {}

  public static get Current(): ApplicationToastService {
    if (!ApplicationToastService._current) {
      ApplicationToastService._current = new ApplicationToastService();
    }
    return ApplicationToastService._current;
  }

  public Show(
    type: ApplicationToastType,
    message: string,
    options?: ApplicationToastOptions
  ): string {
    const durationMs = options?.durationMs ?? DEFAULT_DURATION_MS;
    const playHaptic = options?.playHaptic ?? true;

    this._sequence += 1;
    const id = `toast-${Date.now()}-${this._sequence}`;

    if (playHaptic) {
      ApplicationHapticFeedbackService.Current.Haptic(
        HAPTIC_BY_TOAST_TYPE[type]
      );
    }

    useApplicationToastStore.getState().enqueue({
      id,
      type,
      message,
      durationMs,
    });

    const timer = setTimeout(() => {
      this.Dismiss(id);
    }, durationMs);
    this._timers.set(id, timer);

    return id;
  }

  public ShowSuccess(
    message: string,
    options?: ApplicationToastOptions
  ): string {
    return this.Show("success", message, options);
  }

  public ShowError(
    message: string,
    options?: ApplicationToastOptions
  ): string {
    return this.Show("error", message, options);
  }

  public ShowMessage(
    message: string,
    options?: ApplicationToastOptions
  ): string {
    return this.Show("message", message, options);
  }

  public Dismiss(id: string): void {
    const existingTimer = this._timers.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      this._timers.delete(id);
    }
    useApplicationToastStore.getState().dismiss(id);
  }

  public ClearAll(): void {
    this._timers.forEach((timer) => clearTimeout(timer));
    this._timers.clear();
    useApplicationToastStore.getState().clearAll();
  }
}
