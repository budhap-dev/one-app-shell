import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Text, type HostInstance } from 'react-native';

let show: ((message: string) => void) | undefined;

/** Tells screen reader users about a change that happened somewhere else on the screen. */
export function announce(message: string) {
  if (Platform.OS === 'web') show?.(message);
  else AccessibilityInfo.announceForAccessibility(message);
}

/** Browsers read out changes to this hidden line. Phones don't need it. */
export function LiveRegion() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    show = setMessage;
    return () => { show = undefined; };
  }, []);
  if (Platform.OS !== 'web') return null;
  return (
    <Text aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0.01 }}>{message}</Text>
  );
}

/** Returns focus to a control, such as the button that opened a menu. */
export function focusOn(view: HostInstance | null) {
  // Waits a moment, because a control behind the menu can't take focus until the menu has closed.
  setTimeout(() => {
    if (!view) return;
    if (Platform.OS === 'web') view.focus();
    else AccessibilityInfo.sendAccessibilityEvent(view, 'focus');
  }, 50);
}
