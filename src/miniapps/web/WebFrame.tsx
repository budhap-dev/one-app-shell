// The web view on phones and tablets. Browsers use WebFrame.web.tsx instead.
import { useImperativeHandle, useRef } from 'react';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { color } from '../../theme/tokens';
import type { FrameProps } from './frameTypes';
import { bundledAddress, isAllowed } from './messages';

export function WebFrame({ ref, title, home, html, onMessage, onProgress, onReady, onFail }: FrameProps) {
  const view = useRef<WebView<object>>(null);
  const canGoBack = useRef(false);

  useImperativeHandle(ref, () => ({
    reload: () => view.current?.reload(),
    back: () => {
      if (canGoBack.current) view.current?.goBack();
      return canGoBack.current;
    },
    send: (message) => view.current?.injectJavaScript(
      `window.dispatchEvent(new MessageEvent('message', { data: ${JSON.stringify(JSON.stringify(message))} })); true;`,
    ),
  }), []);

  return (
    <WebView<object>
      ref={view}
      testID={`web-${title}`}
      accessibilityLabel={`${title} website`}
      style={{ flex: 1, backgroundColor: color.page }}
      source={home ? { uri: home } : { html, baseUrl: bundledAddress }}
      originWhitelist={['https://*', 'about:*']}
      pullToRefreshEnabled
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={({ url, isTopFrame }) => {
        if (isTopFrame === false || isAllowed(url, home)) return true;
        if (/^(https?|tel|mailto):/i.test(url)) Linking.openURL(url).catch(() => {});
        return false;
      }}
      onNavigationStateChange={(state) => { canGoBack.current = state.canGoBack; }}
      onMessage={({ nativeEvent }) => onMessage(nativeEvent.data, nativeEvent.url)}
      onLoadProgress={({ nativeEvent }) => onProgress(nativeEvent.progress)}
      onLoad={onReady}
      onError={onFail}
      onHttpError={onFail}
      renderError={() => <></>}
    />
  );
}
