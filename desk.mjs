import { createSessionDesk } from './sessions.mjs';

const storageKey = 'repair-desk-demo-v1';
let saved;
try {
  saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
} catch {
  saved = {};
}
const sessions = createSessionDesk().listSessions();
const booked = new Set(sessions.filter(({ id }) => saved?.[id]?.includes?.('visitor')).map(({ id }) => id));
const desk = createSessionDesk(undefined, Object.fromEntries([...booked].map(id => [id, ['visitor']])));

export function listSessions(tools = []) {
  return desk.listSessions(tools).map(session => ({ ...session, reserved: booked.has(session.id) }));
}

export function previewReservation(sessionId) {
  const session = listSessions().find(({ id }) => id === sessionId);
  if (!session) return { status: 'unknown_session' };
  if (session.reserved) return { status: 'already_reserved', session };
  if (!session.available) return { status: 'full', session };
  return { status: 'available', session };
}

export function reserveDemoSlot(sessionId) {
  const preview = previewReservation(sessionId);
  if (preview.status !== 'available') return preview;
  const result = desk.confirmReservation(sessionId, 'visitor');
  if (result.status === 'confirmed') {
    booked.add(sessionId);
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries([...booked].map(id => [id, ['visitor']]))));
    } catch {
      // A blocked browser storage setting still allows a reservation in this tab.
    }
    globalThis.dispatchEvent(new Event('repair-desk:reservation'));
  }
  return { status: result.status, session: listSessions().find(({ id }) => id === sessionId) };
}
