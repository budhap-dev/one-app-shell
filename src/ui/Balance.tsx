import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { money } from '../config';
import { countUpMs } from '../theme/motion';
import { Text } from './Text';

/** Counts up to a new amount. Screen readers only ever hear the final one. */
export function Balance({ amount, tint, size = 'title' }: { amount: number; tint?: string; size?: 'title' | 'heading' }) {
  const still = useReducedMotion();
  const [part, setPart] = useState<number>();
  const last = useRef(amount);
  useEffect(() => {
    const first = last.current;
    last.current = amount;
    if (still || first >= amount) return;
    const began = Date.now();
    let frame = requestAnimationFrame(function step() {
      const t = Math.min(1, (Date.now() - began) / countUpMs);
      setPart(t < 1 ? first + (amount - first) * (1 - (1 - t) ** 3) : undefined);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      setPart(undefined);
    };
  }, [amount, still]);
  return <Text strong size={size} tint={tint} accessibilityLabel={money(amount)}>{money(part ?? amount)}</Text>;
}
