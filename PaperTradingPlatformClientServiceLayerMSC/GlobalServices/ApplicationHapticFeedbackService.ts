import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export enum ApplicationHapticFeedbackType {
  LIGHT = "LIGHT",
  MEDIUM = "MEDIUM",
  HEAVY = "HEAVY",
  SOFT = "SOFT",
  RIGID = "RIGID",
  SUCCESS = "SUCCESS",
  WARNING = "WARNING",
  ERROR = "ERROR",
  SELECTION = "SELECTION",
}

const IMPACT_STYLE_MAP: Partial<
  Record<ApplicationHapticFeedbackType, Haptics.ImpactFeedbackStyle>
> = {
  [ApplicationHapticFeedbackType.LIGHT]: Haptics.ImpactFeedbackStyle.Light,
  [ApplicationHapticFeedbackType.MEDIUM]: Haptics.ImpactFeedbackStyle.Medium,
  [ApplicationHapticFeedbackType.HEAVY]: Haptics.ImpactFeedbackStyle.Heavy,
  [ApplicationHapticFeedbackType.SOFT]: Haptics.ImpactFeedbackStyle.Soft,
  [ApplicationHapticFeedbackType.RIGID]: Haptics.ImpactFeedbackStyle.Rigid,
};

const NOTIFICATION_TYPE_MAP: Partial<
  Record<ApplicationHapticFeedbackType, Haptics.NotificationFeedbackType>
> = {
  [ApplicationHapticFeedbackType.SUCCESS]: Haptics.NotificationFeedbackType.Success,
  [ApplicationHapticFeedbackType.WARNING]: Haptics.NotificationFeedbackType.Warning,
  [ApplicationHapticFeedbackType.ERROR]: Haptics.NotificationFeedbackType.Error,
};

/**
 * Singleton service for triggering cross-platform haptic feedback via expo-haptics.
 */
export default class ApplicationHapticFeedbackService {
  private static _current: ApplicationHapticFeedbackService | null = null;

  public isEnabled: boolean = true;

  private constructor() {}

  public static get Current(): ApplicationHapticFeedbackService {
    if (!ApplicationHapticFeedbackService._current) {
      ApplicationHapticFeedbackService._current =
        new ApplicationHapticFeedbackService();
    }
    return ApplicationHapticFeedbackService._current;
  }

  /**
   * Triggers haptic feedback of the requested type. No-ops on web or when disabled.
   */
  public Haptic(
    type: ApplicationHapticFeedbackType = ApplicationHapticFeedbackType.LIGHT
  ): void {
    if (!this.isEnabled || Platform.OS === "web") {
      return;
    }

    try {
      const impactStyle = IMPACT_STYLE_MAP[type];
      if (impactStyle !== undefined) {
        void Haptics.impactAsync(impactStyle);
        return;
      }

      const notificationType = NOTIFICATION_TYPE_MAP[type];
      if (notificationType !== undefined) {
        void Haptics.notificationAsync(notificationType);
        return;
      }

      if (type === ApplicationHapticFeedbackType.SELECTION) {
        void Haptics.selectionAsync();
      }
    } catch {
      // Ignore haptic errors on unsupported devices/simulators
    }
  }
}
