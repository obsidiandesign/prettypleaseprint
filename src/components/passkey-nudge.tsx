"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePasskeySupport } from "@/lib/use-passkey-support";

/**
 * The one prompt that gets people onto passkeys.
 *
 * Registration offers a passkey once. Anyone who taps "not now" types a
 * password for every sign-in after that, forever, with nothing to tell them
 * there is a better way — which is the actual reason passwords feel like the
 * whole experience.
 *
 * So it asks again. Dismissible, but only for the session: closing it is "not
 * right now", not "never mention this again". It disappears for good the
 * moment a passkey exists, which is the only end state worth having.
 */
const DISMISSED_KEY = "ppp.passkey-nudge-dismissed";

// Dismissal lives in sessionStorage, read as an external store so the first
// client render matches the server (banner hidden) and nothing flashes. The
// module-level flag covers storage that throws: the click still hides it.
let dismissedThisPage = false;
const listeners = new Set<() => void>();

function subscribeDismissed(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function readDismissed(): boolean {
  if (dismissedThisPage) return true;
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    // Private mode or blocked storage — showing it is the safe default.
    return false;
  }
}

function dismiss() {
  dismissedThisPage = true;
  try {
    sessionStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    /* dismissal just will not stick; the banner is not worth an error */
  }
  listeners.forEach((l) => l());
}

export function PasskeyNudge() {
  // Rendering server-side would flash the banner before we know whether
  // this browser can even do WebAuthn, so it stays hidden until we do.
  const supported = usePasskeySupport();
  const dismissed = useSyncExternalStore(subscribeDismissed, readDismissed, () => true);

  if (!supported || dismissed) return null;

  return (
    <div className="border-b-[3px] border-ink bg-aqua-wash">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-[13.2px] px-[26.4px] py-[11px]">
        <p className="m-0 flex-1 text-[14.5px] leading-[1.4] text-ink">
          <strong className="font-display text-[15px]">
            Tired of typing your password?
          </strong>{" "}
          Save a passkey and this device signs you in with a fingerprint —
          nothing to remember, nothing to phish.
        </p>
        <Link
          href="/welcome"
          className="stamp cursor-pointer rounded-chip border-[3px] border-ink bg-cherry-dk px-[17.6px] py-[7px] text-[13.5px] font-bold text-cream hover:bg-cherry"
        >
          Set it up — 30 seconds
        </Link>
        <button
          type="button"
          onClick={dismiss}
          className="cursor-pointer rounded-chip border-2 border-transparent px-[13.2px] py-[7px] text-[13.5px] font-bold text-ink-2 hover:border-ink hover:bg-porcelain"
        >
          Not now
        </button>
      </div>
    </div>
  );
}
