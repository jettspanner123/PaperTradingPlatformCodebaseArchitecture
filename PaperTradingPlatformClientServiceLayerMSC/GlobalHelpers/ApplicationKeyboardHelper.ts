import { Keyboard, Platform, TextInput } from "react-native";

/**
 * Singleton helper for cross-platform keyboard control.
 */
export default class ApplicationKeyboardHelper {
  private static _current: ApplicationKeyboardHelper | null = null;

  private constructor() {}

  public static get Current(): ApplicationKeyboardHelper {
    if (!ApplicationKeyboardHelper._current) {
      ApplicationKeyboardHelper._current = new ApplicationKeyboardHelper();
    }
    return ApplicationKeyboardHelper._current;
  }

  /**
   * Dismisses the active software keyboard.
   */
  public DismissKeyboard(animated: boolean = true): void {
    if (Platform.OS === "web") {
      return;
    }

    if (!animated) {
      const focusedInput = TextInput.State.currentlyFocusedInput?.();
      focusedInput?.blur();
    }

    Keyboard.dismiss();
  }
}
