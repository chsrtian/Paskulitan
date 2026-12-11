import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radius, space, touch } from '@/theme';
import { Txt } from './txt';

interface ToastOptions {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'info' | 'warning';
}

const ToastContext = createContext<(t: ToastOptions) => void>(() => undefined);

const DURATION_MS = 5000;

/** Feedback strip with an optional Undo. Prefer this to confirmation dialogs for reversible actions. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastOptions & { key: number }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const show = useCallback((t: ToastOptions) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ...t, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), DURATION_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <Animated.View
          key={toast.key}
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(150)}
          style={[styles.wrap, { bottom: insets.bottom + space.md }]}
          pointerEvents="box-none"
        >
          <View
            style={[styles.toast, toast.tone === 'warning' && styles.warning]}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            <Txt variant="body" style={styles.message}>
              {toast.message}
            </Txt>
            {toast.actionLabel && toast.onAction && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  toast.onAction?.();
                  setToast(null);
                }}
                style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
              >
                <Txt variant="label" display style={styles.actionLabel}>
                  {toast.actionLabel}
                </Txt>
              </Pressable>
            )}
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: space.md, right: space.md },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: touch.primary,
    paddingLeft: space.md,
    paddingRight: space.xs,
    borderRadius: radius.md,
    backgroundColor: palette.capiz,
    borderLeftWidth: 8,
    borderLeftColor: palette.dahon,
  },
  warning: { borderLeftColor: palette.sili },
  message: { flex: 1, color: palette.tinta, paddingVertical: space.sm },
  action: { minHeight: touch.min, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.sm },
  actionPressed: { backgroundColor: palette.capizPressed },
  actionLabel: { color: palette.sili },
});
