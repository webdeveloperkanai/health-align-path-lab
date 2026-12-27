'use client';
import { useEffect, useRef } from 'react';

/**
 * One connection to the server for the whole page (website/lib/server/hub.ts). The server says what changed, and only then the
 * page asks for it. Never ask again and again with a timer: use `useLiveEvents`.
 *
 * Kinds: notifications, calls, appointments, lab_requests, online_orders, payment_orders, cab_bookings, ambulance_bookings,
 * sitting (with `watch`), admin.
 */
type Listener = { kinds: string[]; run: () => void; watch: string; hidden: boolean; missed: boolean };
const APP = process.env.NEXT_PUBLIC_HA_APP || 'website', SILENT_MS = 50_000, STEADY_MS = 60_000;
const listeners = new Set<Listener>();
let source: EventSource | null = null, address = '', lost = false, tries = 0, soon: ReturnType<typeof setTimeout> | undefined, again: ReturnType<typeof setTimeout> | undefined, silence: ReturnType<typeof setTimeout> | undefined, steady: ReturnType<typeof setTimeout> | undefined, heard = 0;

function tell(kinds: string[] | null): void {
  for (const l of [...listeners]) {
    if (kinds && !l.kinds.some((k) => kinds.includes(k))) continue;
    // Nobody looks at a hidden page. It catches up when the person comes back.
    if (document.hidden && !l.hidden) l.missed = true; else l.run();
  }
}
function close(): void { source?.close(); source = null; address = ''; clearTimeout(silence); clearTimeout(again); clearTimeout(steady); }
/** The connection is gone or silent. Tries again, each time a little later, and not everybody at the same moment. */
function retry(): void {
  source?.close(); source = null; lost = true;
  clearTimeout(silence); clearTimeout(again); clearTimeout(steady);
  again = setTimeout(open, Math.min(60_000, 2000 * 2 ** tries++) * (0.5 + Math.random()));
}
function alive(): void { heard = Date.now(); clearTimeout(silence); silence = setTimeout(retry, SILENT_MS); }

function open(): void {
  if (!listeners.size) return close();
  const watch = [...new Set([...listeners].map((l) => l.watch).filter(Boolean))].sort(), url = `/api/v1/events?app=${APP}${watch.length ? `&watch=${encodeURIComponent(watch.join(','))}` : ''}`;
  if (source && url === address) return;
  // The old connection stays until the new one works, so that nothing is missed in between.
  const old = source, next = new EventSource(url);
  source = next; address = url;
  clearTimeout(again); alive();
  next.addEventListener('hello', (e) => {
    old?.close();
    if (next !== source) return next.close();
    alive();
    // Only a connection that lasts counts as good. One that breaks again and again is tried less and less often.
    clearTimeout(steady); steady = setTimeout(() => { tries = 0; }, STEADY_MS);
    if (lost) { lost = false; tell(null); }
    // A visitor who is not signed in gets no news except about what the page watches.
    if (!JSON.parse((e as MessageEvent).data).signed && !watch.length) close();
  });
  next.addEventListener('ping', () => { if (next === source) alive(); });
  next.onmessage = (e) => { if (next === source) { alive(); tell(JSON.parse(e.data)); } };
  next.onerror = () => { old?.close(); if (next === source) retry(); else next.close(); };
}
const plan = () => { clearTimeout(soon); soon = setTimeout(open, 50); };

if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    // A phone stops the connection of a page in the background without telling it.
    if (listeners.size && address && Date.now() - heard > SILENT_MS) { tries = 0; retry(); clearTimeout(again); open(); }
    for (const l of [...listeners]) if (l.missed) { l.missed = false; l.run(); }
  });
  window.addEventListener('ha:signed-out', close);
}

export function onLive(kinds: string[], run: () => void, { watch = '', hidden = false } = {}): () => void {
  const l: Listener = { kinds, run, watch, hidden, missed: false };
  listeners.add(l); plan();
  return () => { listeners.delete(l); plan(); };
}
/** Runs `run` when one of the kinds changed. `hidden`: also while the page is in the background. */
export function useLiveEvents(kinds: string, run: () => void, { on = true, watch = '', hidden = false } = {}): void {
  const now = useRef(run);
  useEffect(() => { now.current = run; });
  useEffect(() => (on ? onLive(kinds.split(' '), () => now.current(), { watch, hidden }) : undefined), [kinds, on, watch, hidden]);
}
