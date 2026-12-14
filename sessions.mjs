const demoSessions = [
  { id: 'textile', name: 'Clothing repairs', time: 'Friday · 3:30–4:30 PM', tools: ['sewing kit'], capacity: 2 },
  { id: 'electronics', name: 'Small electronics', time: 'Saturday · 10–11 AM', tools: ['multimeter', 'precision drivers'], capacity: 1 },
  { id: 'cycle', name: 'Bicycle adjustments', time: 'Saturday · 11:30 AM–12:30 PM', tools: ['hex keys', 'pump'], capacity: 2 },
];

export function createSessionDesk(sessions = demoSessions, initialBookings = {}) {
  const bookings = new Map(
    sessions.map(({ id }) => [id, new Set(initialBookings[id] ?? [])]),
  );

  function listSessions(requiredTools = []) {
    const tools = requiredTools.map(tool => tool.trim().toLowerCase()).filter(Boolean);
    return sessions
      .filter(session => tools.every(tool => session.tools.includes(tool)))
      .map(({ id, name, time, tools, capacity }) => ({
        id, name, time, tools: [...tools], available: Math.max(0, capacity - bookings.get(id).size),
      }));
  }

  function confirmReservation(sessionId, reservationId) {
    const session = sessions.find(({ id }) => id === sessionId);
    if (!session) return { status: 'unknown_session' };
    if (typeof reservationId !== 'string' || !reservationId.trim()) {
      return { status: 'invalid_reservation' };
    }
    const confirmed = bookings.get(sessionId);
    if (confirmed.has(reservationId)) return { status: 'confirmed', reservationId };
    if (confirmed.size >= session.capacity) return { status: 'full' };
    confirmed.add(reservationId);
    return { status: 'confirmed', reservationId };
  }

  return { listSessions, confirmReservation };
}
