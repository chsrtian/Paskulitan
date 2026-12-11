/**
 * Haptics are never the only feedback: many Android phones have weak motors or
 * vibration turned off. Always pair with a visual.
 */
import * as Haptics from 'expo-haptics';

let enabled = true;
const ignore = () => undefined;

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

export const haptics = {
  tap() {
    if (enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore);
  },
  heavy() {
    if (enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignore);
  },
  success() {
    if (enabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
  },
  warning() {
    if (enabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore);
  },
};
