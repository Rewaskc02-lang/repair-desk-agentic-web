import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionDesk } from '../sessions.mjs';
import { registerActions } from '../site-actions.mjs';
import { AgentNetwork, validateNetwork } from '../runtime/kernel.js';
import { readFile } from 'node:fs/promises';
import { argsToText } from '../runtime/runner.js';

test('finds sessions by requested tools and returns an empty list for unknown equipment', () => {
  const desk = createSessionDesk();
  assert.deepEqual(desk.listSessions([' Multimeter ', 'precision drivers']).map(session => session.id), ['electronics']);
  assert.deepEqual(desk.listSessions(['welder']), []);
});

test('duplicate confirmation is idempotent and capacity is enforced', () => {
  const desk = createSessionDesk();
  assert.equal(desk.confirmReservation('electronics', 'one').status, 'confirmed');
  assert.equal(desk.confirmReservation('electronics', 'one').status, 'confirmed');
  assert.equal(desk.listSessions(['multimeter'])[0].available, 0);
  assert.equal(desk.confirmReservation('electronics', 'two').status, 'full');
  assert.equal(desk.confirmReservation('unknown', 'one').status, 'unknown_session');
});

test('public network validates and declared site tools have schemas and a protected booking effect', async () => {
  const manifest = JSON.parse(await readFile(new URL('../agent-manifest.json', import.meta.url)));
  const entry = manifest.networks[0];
  const definition = JSON.parse(await readFile(new URL('../' + entry.hocon, import.meta.url)));
  const network = new AgentNetwork(definition, entry.name);
  assert.equal(network.findFrontMan(), entry.front_man);
  const booking = definition.tools.find(tool => tool.name === 'booking_desk');
  assert.deepEqual(Object.keys(booking.function.parameters.properties), ['sessionId']);
  assert.deepEqual(JSON.parse(argsToText({ sessionId: 'electronics' })), { sessionId: 'electronics' });
  assert.deepEqual(validateNetwork(network).errors, []);
  const definitions = [];
  registerActions({ register: action => definitions.push(action) });
  assert.deepEqual(definitions.map(action => action.name), manifest.actions.agentTools);
  assert(definitions.every(action => action.inputSchema.type === 'object'));
  assert.equal(definitions.find(action => action.name === 'confirm_reservation').effect, 'irreversible');
});
