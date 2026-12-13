"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Whether this browser can do WebAuthn.
 *
 * Read through `useSyncExternalStore` rather than an effect that calls
 * `setState`: the server snapshot is `false`, so server HTML and the first
 * client render agree and nothing flashes, and React then switches to the real
 * answer without a cascading re-render. The capability never changes during a
 * page's life, so there is nothing to subscribe to.
 */
export function usePasskeySupport(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !!window.PublicKeyCredential,
    () => false,
  );
}
