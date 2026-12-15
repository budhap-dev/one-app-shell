import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, readingWidth, space } from '../theme/tokens';
import { IconButton } from './Button';
import { Text } from './Text';

/** A panel from the bottom. Modal keeps the screen reader inside, and the back button closes it. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const still = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType={still ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
        <Pressable aria-hidden tabIndex={-1} importantForAccessibility="no" onPress={onClose} style={{ position: 'absolute', inset: 0, backgroundColor: color.scrim }} />
        <View
          accessibilityViewIsModal
          style={{ width: '100%', maxWidth: readingWidth, maxHeight: '85%', backgroundColor: color.surface, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l, paddingBottom: bottom }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: space.xl, paddingRight: space.s, paddingTop: space.s }}>
            <Text heading size="heading" style={{ flex: 1 }}>{title}</Text>
            <IconButton icon="close" say="Close" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ padding: space.xl, paddingTop: space.s, gap: space.l }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
