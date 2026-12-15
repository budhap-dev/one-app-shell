import type { Ref } from 'react';

export type FrameHandle = {
  reload: () => void;
  /** Goes back inside the page. Says whether there was anywhere to go. */
  back: () => boolean;
  send: (message: object) => void;
};

export type FrameProps = {
  ref: Ref<FrameHandle>;
  title: string;
  /** The tab's web address. Empty means: show `html` instead. */
  home: string;
  html: string;
  onMessage: (raw: string, from: string) => void;
  onProgress: (part: number) => void;
  onReady: () => void;
  onFail: () => void;
};
