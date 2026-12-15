import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { customerById, products, tabs, tabTitle } from '../../config';
import { useStore } from '../../state/store';
import { steady } from '../../theme/motion';
import { useTheme } from '../../theme/theme';
import { appColour, appTint, color, space } from '../../theme/tokens';
import { announce } from '../../ui/announce';
import { AppIcon } from '../../ui/AppIcon';
import { Button, IconButton } from '../../ui/Button';
import { Loader } from '../../ui/Loader';
import { Text } from '../../ui/Text';
import type { FrameHandle } from './frameTypes';
import { readMessage } from './messages';
import { shopPage } from './page';
import { WebFrame } from './WebFrame';

// Expo only fills these in when they are written out in full.
const fromEnvironment: Record<string, string | undefined> = {
  food: process.env.EXPO_PUBLIC_FOOD_URL,
  style: process.env.EXPO_PUBLIC_STYLE_URL,
};

/** A website as a tab. A new customer or a fresh start gets a fresh page. */
export function WebMiniApp({ id }: { id: string }) {
  const { state } = useStore();
  return <WebTab key={state.run} id={id} />;
}

function WebTab({ id }: { id: string }) {
  const theme = useTheme();
  const { state, dispatch } = useStore();
  const title = tabTitle(id);
  const home = fromEnvironment[id] || tabs[id]?.webAddress || '';
  const frame = useRef<FrameHandle>(null);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(1);
  const html = useMemo(() => (home ? '' : shopPage(id, state.customerId, theme)), [home, id, state.customerId, theme]);
  const { firstName } = customerById(state.customerId);

  const onMessage = useCallback((raw: string, from: string) => {
    const message = readMessage(raw, from, home);
    if (message?.type === 'session-needed') frame.current?.send({ type: 'session', firstName, session: state.session });
    if (message?.type === 'added-to-list') {
      dispatch({ type: 'add', product: message.productId });
      announce(`${products[message.productId].name} added to your shopping list`);
    }
  }, [dispatch, firstName, home, state.session]);

  // Android's back button goes back in the page first, then leaves the tab.
  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => frame.current?.back() ?? false);
    return () => listener.remove();
  }, []));

  const tryAgain = () => {
    dispatch({ type: 'set', key: 'failWeb', on: false });
    setFailed(false);
    setReady(false);
    setAttempt(attempt + 1);
  };

  if (failed || state.failWeb) {
    return (
      <View style={{ flex: 1, backgroundColor: color.page, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.l }}>
        <AppIcon name="warning" size={64} tint={theme.brand} />
        <Text heading size="heading" style={{ textAlign: 'center' }}>{title} isn’t loading right now</Text>
        <Text muted style={{ textAlign: 'center', maxWidth: 360 }}>Check your connection, then try again. The rest of the app still works.</Text>
        <View>
          <Button label="Try again" icon="reload" onPress={tryAgain} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: space.l, backgroundColor: appTint(id) }}>
        <Text muted size="small" style={{ flex: 1 }}>{title} website, inside the app</Text>
        <IconButton icon="reload" say={`Reload ${title}`} onPress={() => frame.current?.reload()} />
      </View>
      <View style={{ flex: 1 }}>
        <WebFrame
          key={attempt}
          ref={frame}
          title={title}
          home={home}
          html={html}
          onMessage={onMessage}
          onProgress={setProgress}
          onReady={() => setReady(true)}
          onFail={() => setFailed(true)}
        />
        {ready && progress < 1 && (
          <View accessibilityRole="progressbar" accessibilityLabel={`Loading ${title}`} style={{ position: 'absolute', top: 0, left: 0, height: 3, width: `${progress * 100}%`, backgroundColor: appColour(id).main }} />
        )}
        {!ready && (
          // Taps pass through, so the fade never swallows one meant for the page.
          <Animated.View exiting={FadeOut.duration(steady.duration)} style={{ pointerEvents: 'none', position: 'absolute', inset: 0, backgroundColor: color.page, alignItems: 'center', justifyContent: 'center' }}>
            <Loader label={`Opening ${title}`} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}
