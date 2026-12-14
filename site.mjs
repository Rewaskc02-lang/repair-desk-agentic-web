import { listSessions, previewReservation, reserveDemoSlot } from './desk.mjs';
import { boot } from './runtime/index.js';

const sessionList = document.querySelector('#session-list');
const toolSelect = document.querySelector('#tool');
const status = document.querySelector('#reservation-status');
const dialog = document.querySelector('#reservation');

for (const tool of [...new Set(listSessions().flatMap(session => session.tools))].sort()) {
  toolSelect.add(new Option(tool, tool));
}

function renderSessions() {
  const sessions = listSessions(toolSelect.value ? [toolSelect.value] : []);
  sessionList.replaceChildren();
  for (const [index, session] of sessions.entries()) {
    const article = document.createElement('article');
    article.className = 'session';
    article.dataset.session = session.id;
    const heading = document.createElement('h3');
    heading.textContent = session.name;
    const time = document.createElement('p');
    time.className = 'session-time';
    time.textContent = session.time;
    const tools = document.createElement('p');
    tools.textContent = session.tools.join(' · ');
    const availability = document.createElement('p');
    availability.className = 'availability';
    availability.textContent = session.reserved ? 'Reserved in this browser' :
      session.available + (session.available === 1 ? ' spot open' : ' spots open');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Review reservation';
    button.setAttribute('aria-label', 'Review reservation for ' + session.name);
    button.disabled = !session.available || session.reserved;
    button.addEventListener('click', async () => {
      if (await askForConfirmation(session.id)) reserveDemoSlot(session.id);
      (sessionList.children[index]?.querySelector('button:not(:disabled)') || toolSelect).focus();
    });
    article.append(time, heading, tools, availability, button);
    sessionList.append(article);
  }
}

async function askForConfirmation(sessionId) {
  const { status, session } = previewReservation(sessionId);
  if (status !== 'available' || dialog.open) return false;
  document.querySelector('#reservation-details').textContent = session.name + ' · ' + session.time;
  dialog.returnValue = 'cancel';
  return new Promise(resolve => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
    dialog.showModal();
  });
}

toolSelect.addEventListener('change', renderSessions);
window.addEventListener('repair-desk:reservation', () => {
  renderSessions();
  status.textContent = 'Demo reservation saved in this browser.';
});
renderSessions();

const agentStatus = document.querySelector('#assistant-status');
try {
  const originUrl = new URL('./', import.meta.url).href;
  const { engine } = await boot('#agent-app', {
    originUrl,
    sandboxWorkerUrl: new URL('runtime/sandbox-worker.js', originUrl).href,
  });
  const defaultConfirm = engine.onActionConfirm;
  engine.onActionConfirm = items => {
    if (items.length !== 1) return false;
    const [item] = items;
    return item.origin === location.origin && item.action === 'confirm_reservation'
      ? askForConfirmation(item.arguments?.sessionId)
      : defaultConfirm(items);
  };
  agentStatus.textContent = 'Browser assistant ready.';
} catch (error) {
  console.error('Repair Desk assistant failed to start', error.name);
  agentStatus.textContent = 'The assistant could not start. Session cards still work.';
}
