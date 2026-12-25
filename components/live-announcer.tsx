"use client";

const REGION_ID = "live-announcer";

/** Reads a short message to screen reader users without moving their focus. */
export function announce(message: string) {
  const region = document.getElementById(REGION_ID);
  if (!region) return;
  // Clearing first makes a repeated message get read again
  region.textContent = "";
  window.setTimeout(() => {
    region.textContent = message;
  }, 100);
}

/** Lives in the root layout so it already exists before anything is announced. */
export function LiveAnnouncer() {
  return <div id={REGION_ID} role="status" aria-live="polite" className="sr-only" />;
}
