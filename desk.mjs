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
let desk = createSessionDesk(undefined, Object.fromEntries([...booked].map(id => [id, ['visitor']])));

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
    persist(sessionId, 'reserved');
  }
  return { status: result.status, session: listSessions().find(({ id }) => id === sessionId) };
}


function persist(id, action) {
  let saved = true;
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries([...booked].map(key => [key, ['visitor']]))));
  } catch { saved = false; }
  globalThis.dispatchEvent(new CustomEvent('repair-desk:reservation', {detail:{id, action, saved}}));
}

export function cancelDemoSlot(id) {
  if (!booked.delete(id)) return false;
  desk = createSessionDesk(undefined, Object.fromEntries([...booked].map(key => [key, ['visitor']])));
  persist(id, 'cancelled');
  return true;
}

globalThis.addEventListener?.('storage', event => {
  if (event.key !== storageKey && event.key !== null) return;
  let data;
  try { data = JSON.parse(event.newValue || '{}'); } catch { return; }
  booked.clear();
  for(const {id} of sessions) if(data?.[id]?.includes?.('visitor')) booked.add(id);
  desk = createSessionDesk(undefined, Object.fromEntries([...booked].map(key => [key, ['visitor']])));
  globalThis.dispatchEvent(new CustomEvent('repair-desk:reservation',{detail:{action:'sync'}}));
});
