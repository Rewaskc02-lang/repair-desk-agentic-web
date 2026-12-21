import {listSessions,previewReservation,reserveDemoSlot,cancelDemoSlot} from './desk.mjs';
import {benches,matchSessions} from './finder.mjs';
import {boot} from './runtime/index.js';

const byId=id=>document.getElementById(id);
const sessionList=byId('session-list'), tool=byId('tool'), day=byId('day'), search=byId('search');
const status=byId('reservation-status'), dialog=byId('reservation');
let mine=false, timer;
const el=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
};
for(const name of [...new Set(listSessions().flatMap(s=>s.tools))].sort()){
  tool.add(new Option(name[0].toUpperCase()+name.slice(1),name));
}
function renderSessions(){
  const total=listSessions().filter(s=>s.reserved).length;
  const filtered=!!(tool.value||day.value||search.value.trim());
  const sessions=matchSessions(listSessions(tool.value?[tool.value]:[]),{mine,query:search.value,day:day.value});
  byId('count').textContent=total;
  const sidebar=byId('guide-bookings');
  sidebar.replaceChildren(el('h3','Your bookings'));
  if(!total) sidebar.append(el('p','No spots reserved yet.'));
  for(const s of listSessions().filter(s=>s.reserved)){
    sidebar.append(el('strong',s.name),el('p',s.time));
  }
  if(total){
    const manage=el('button','Manage bookings →','link');
    manage.onclick=()=>showPage(false,true);
    sidebar.append(manage);
  }
  byId('mine').setAttribute('aria-pressed',String(mine));
  byId('session-title').textContent=mine?'My bookings':filtered?sessions.length+' matching session'+(sessions.length===1?'':'s'):'Upcoming sessions';
  byId('title').textContent=mine?'Your repair visits':'What needs fixing?';
  document.querySelector('#sessions .lead').textContent=mine?'Check what to bring or release a spot you no longer need.':'Bring your item. Work alongside a volunteer. Use the tools at their bench.';
  byId('reset').hidden=!(filtered||mine);
  byId('reset').textContent=mine?'All sessions':'Clear filters';
  byId('empty').hidden=!!sessions.length;
  byId('empty-title').textContent=mine&&!total?'No bookings yet':'No matching sessions';
  byId('empty-text').textContent=mine&&!total?'Choose a bench to reserve a demo spot.':'Try a different day, tool or item.';
  sessionList.replaceChildren();
  for(const s of sessions){
    const b=benches[s.id],card=el('article',null,'session');
    card.dataset.session=s.id;
    const picture=el('img');picture.src='./'+s.id+'.svg';picture.alt='';
    const body=el('div',null,'body');
    const availability=el('span',s.reserved?'Reserved in this browser':s.available===1?'1 spot open':s.available+' spots open','availability');
    if(s.reserved) card.classList.add('booked');
    const row=el('div',null,'row');
    const button=el('button',s.reserved?'Manage booking':'Review session','link');
    button.setAttribute('aria-label',button.textContent+' for '+s.name);
    button.onclick=async()=>{
      if(await askForConfirmation(s.id,s.reserved)){
        if(s.reserved)cancelDemoSlot(s.id);else reserveDemoSlot(s.id);
        (sessionList.querySelector('[data-session="'+s.id+'"] button')||byId('browse')).focus({preventScroll:true});
      }
    };
    row.append(availability,button);
    const tools=el('p',null,'tools');tools.append(el('strong','Tools  '),s.tools.join(' · '));
    body.append(el('p',s.time,'time'),el('h3',s.name),el('p',b.examples,'examples'),tools);
    if(s.reserved) body.append(el('p',b.room+' · '+b.bring,'bring'));
    body.append(row);card.append(picture,body);sessionList.append(card);
  }
}

function askForConfirmation(id,cancel=false){
  const {status,session:s}=previewReservation(id);
  if(status!==(cancel?'already_reserved':'available')||dialog.open)return false;
  const b=benches[id];
  byId('reservation-title').textContent=cancel?'Manage booking':'Confirm demo reservation';
  byId('reservation-details').replaceChildren(el('h3',s.name),el('p',s.time),el('p',b.room+' · '+s.tools.join(' · ')),el('p',b.bring,'bring'));
  byId('note').textContent=cancel?'Cancelling returns your spot to the demo schedule.':'This reserves a fictional spot in this browser only.';
  byId('confirm').textContent=cancel?'Cancel booking':'Reserve demo spot';
  dialog.returnValue='cancel';
  return new Promise(resolve=>{
    const form=dialog.querySelector('form');
    function finish(accepted) {
      form.onsubmit=null;
      dialog.oncancel=null;
      dialog.close();
      resolve(accepted);
    }
    form.onsubmit=event=>{
      event.preventDefault();
      finish(event.submitter?.value==='confirm');
    };
    dialog.oncancel=event=>{event.preventDefault();finish(false)};
    dialog.showModal();
  });
}
function notify(message){
  clearTimeout(timer);status.textContent=message;
  timer=setTimeout(()=>status.textContent='',4800);
}
function showPage(guide,bookings=false){
  mine=bookings;
  byId('sessions').hidden=guide;byId('assistant').hidden=!guide;
  byId('guide').setAttribute('aria-expanded',String(guide));
  if(!guide){
    tool.value=day.value=search.value='';renderSessions();
    byId('title').tabIndex=-1;byId('title').focus({preventScroll:true});
  }else byId('assistant-title').focus({preventScroll:true});
  window.scrollTo(0,0);
}
for(const id of ['reset','browse','back','direct'])byId(id).onclick=e=>{e.preventDefault();showPage(false)};
byId('mine').onclick=()=>showPage(false,!mine);

byId('guide').onclick=()=>showPage(byId('assistant').hidden);
search.oninput=tool.onchange=day.onchange=renderSessions;
window.addEventListener('repair-desk:reservation',({detail:{id,action,saved}})=>{
  renderSessions();
  if(action==='sync')return;
  const name=listSessions().find(s=>s.id===id).name;
  notify(name+' · '+(saved?action==='reserved'?'Demo spot reserved':'Booking cancelled':'Storage blocked. Change applies to this tab only.'));
});
document.body.append(status);
for(const prompt of byId('prompts').children)prompt.onclick=()=>{
  const input=byId('ns-input');
  if(input&&!input.disabled){input.value=prompt.textContent;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()}
  else document.querySelector('.ns-settings summary')?.focus();
};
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
  const configure=byId('agent-app').querySelector('.ns-settings');
  function reflectSetup(){
    byId('prompts').hidden=configure.open;
  }
  configure.addEventListener('toggle',reflectSetup);
  reflectSetup();
  byId('ns-input').setAttribute('aria-label','Message the repair guide');
} catch (error) {
  console.error('Repair Desk assistant failed to start', error.name);
  agentStatus.textContent = 'The assistant could not start. Session cards still work.';
}
