import { listSessions, previewReservation, reserveDemoSlot } from './desk.mjs';

const sessionInput = {
  type: 'object',
  properties: { sessionId: { type: 'string', enum: ['textile', 'electronics', 'cycle'] } },
  required: ['sessionId'],
  additionalProperties: false,
};

export function registerActions(actions) {
  actions.register({
    name: 'find_sessions',
    description: 'Find demo café sessions that have all requested tools, including current availability.',
    effect: 'read',
    inputSchema: {
      type: 'object',
      properties: {
        tools: { type: 'array', maxItems: 5, items: { type: 'string', maxLength: 40 } },
      },
      required: ['tools'],
      additionalProperties: false,
    },
    execute: ({ tools }) => ({ sessions: listSessions(tools) }),
  });
  actions.register({
    name: 'preview_reservation',
    description: 'Check the selected session and show the details of a possible demo reservation.',
    effect: 'read',
    inputSchema: sessionInput,
    execute: ({ sessionId }) => previewReservation(sessionId),
  });
  actions.register({
    name: 'confirm_reservation',
    description: 'Reserve one demo slot in this browser after the visitor confirms on the page.',
    effect: 'irreversible',
    inputSchema: sessionInput,
    execute: ({ sessionId }) => reserveDemoSlot(sessionId),
  });
}
