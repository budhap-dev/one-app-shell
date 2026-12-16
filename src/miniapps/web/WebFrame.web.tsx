// The browser version of the web view, used when the demo runs on a computer without a phone.
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { color } from '../../theme/tokens';
import type { FrameProps } from './frameTypes';
import { bundledAddress } from './messages';

export function WebFrame({ ref, title, home, html, onMessage, onReady }: FrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [load, setLoad] = useState(0);

  useImperativeHandle(ref, () => ({
    reload: () => setLoad((n) => n + 1),
    back: () => false,
    send: (message) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), home ? new URL(home).origin : '*'),
  }), [home]);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || typeof event.data !== 'string') return;
      // The bundled page is sandboxed, so the browser reports its origin as "null".
      onMessage(event.data, !home && event.origin === 'null' ? bundledAddress : event.origin);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [home, onMessage]);

  return (
    <iframe
      key={load}
      ref={frame}
      title={`${title} website`}
      onLoad={onReady}
      style={{ flex: 1, width: '100%', height: '100%', border: 0, backgroundColor: color.page }}
      {...(home ? { src: home } : { srcDoc: html, sandbox: 'allow-scripts' })}
    />
  );
}
