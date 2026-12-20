// Ghar helper: chat, list, rules and tools. AI calls live in ai.js; settings in config.js.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const today=new Date();today.setHours(12,0,0,0);const DAY=864e5;
const ym=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
const pYM=s=>{const m=/^(\d{4})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,15,12):null};
const fM=d=>d.toLocaleDateString('en-IN',{month:'short',year:'numeric'});
const dueTxt=d=>d<new Date(today.getFullYear(),today.getMonth(),1)?`overdue since ${fM(d)}`:(d.getMonth()===today.getMonth()&&d.getFullYear()===today.getFullYear()?'due this month':`due ${fM(d)}`);
const hm=()=>new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
const uid=()=>Math.random().toString(36).slice(2,9);
const short=s=>s.length>22?s.slice(0,21)+'…':s;
const S={
plumbing:{name:'Plumbers',kw:/\bnal\b|tap|leak|drip|pipe|drain|block|toilet|flush|basin|sink|plumb/i,choose:'Tap, leak or blockage repair (whichever matches)',tell:['Which tap or pipe, and since when','A photo of the leak or fitting'],prep:['Clear the space under the sink'],when:'Soon if water is spreading; otherwise this week',light:'A worn washer is often a quick fix by building maintenance.'},
electrical:{name:'Electricians',kw:/pankha|switch|socket|plug point|fan|light fitting|wiring|mcb|trip|electric|inverter|tubelight|tube light|doorbell/i,choose:'Switch, fan, light or wiring repair',tell:['What stopped working, and whether anything sparked','Which room and how many points'],prep:['Switch off the circuit if anything smells burnt'],when:'Same day if there are sparks; otherwise this week'},
ac:{name:'AC service and repair',kw:/\bacs?\b|air ?con|cooling|split unit|window unit/i,choose:'Service if it just needs cleaning; repair if it drips, is noisy or not cooling',tell:['How many ACs, split or window','What exactly is wrong'],prep:['Clear space around the indoor unit'],when:'Before summer; book 1 to 2 weeks ahead in peak season',due:6,dn:'AC service'},
cleaning:{name:'Cleaning: full home, or bathroom and kitchen',kw:/safai|deep clean|clean the house|house clean|bathroom clean|kitchen clean|guests|party|move in|moving|dirty|mess|dust|chimney/i,choose:'Full home cleaning for guests or moving; bathroom and kitchen cleaning for a refresh',tell:['Home size (for example 2BHK)','Which rooms matter most'],prep:['Clear clutter from floors and counters'],when:'1 to 2 days before you need it',due:12,dn:'Deep clean'},
sofa:{name:'Sofa and carpet cleaning',kw:/sofa|carpet|rug|mattress|curtain/i,choose:'Sofa cleaning by number of seats; carpet by size',tell:['Number of seats or carpet size','Fabric type, if you know'],prep:['Clear the area around it'],when:'A few days before you need it'},
pest:{name:'Cockroach and pest control',kw:/cockroach|roach|\bants?\b|pest|bugs?|termite|lizard|rats?|mice/i,choose:'Kitchen or full home, depending on where you see them',tell:['Where you see them and how often','Children or pets at home'],prep:['Empty kitchen cabinets, or book utensil removal'],when:'Soon; treatment is two visits about two weeks apart',due:3,dn:'Pest control'},
appliance:{name:'Appliance repair (washing machine, fridge, water purifier)',kw:/washing machine|fridge|refrigerator|purifier|\bro\b|water filter|microwave|geyser/i,choose:'The appliance and the problem it shows',tell:['Brand and rough age','Any error code on the display'],prep:['Keep the area around it clear'],when:'This week',due:6,dn:'Water purifier service'},
salon:{name:'Salon at home, for women or men',kw:/haircut|hair cut|wax|facial|salon|massage|spa|beard|manicure|pedicure|threading/i,choose:'The treatments you want, in one booking',tell:['Any skin sensitivities'],prep:['A well-lit corner and a chair'],when:'2 to 3 days before an event'},
painting:{name:'Painting and waterproofing',kw:/paint|damp|seepage|waterproof/i,choose:'Inspection first for damp; painting by room or full home',tell:['Which walls, and whether there is damp'],prep:['Move furniture away from walls'],when:'Book the inspection a few weeks ahead'},
carpentry:{name:'Carpenters',kw:/door|hinge|cupboard|drawer|furniture|wardrobe|carpent|shelf|curtain rod|bed frame/i,choose:'Repair or assembly',tell:['What is broken, with a photo'],prep:[],when:'This week'}};
const ORDER=['sofa','pest','appliance','ac','plumbing','electrical','salon','painting','carpentry','cleaning'];
const DIY=/\bbuy\b|bulb|battery|batteries|groceries|order|pick up|replace bulb|change bulb|refill|water (the )?plants|\bcall\b|\bpay\b|recharge|tissue|soap|detergent|milk|vegetables/i;
const HOMEWORDS=/\b(home\b|house\b|flat\b|ghar|kitchen|bathroom|bedroom|balcony|room|wall|floor|roof|window|clean|cleaning|repair|fix|broken|kharab|not working|service|servic|book|booking|list|due|pending|remind|schedule|done|maid|guests|install|leak)/i;
const isHome=t=>HOMEWORDS.test(t)||DIY.test(t)||ORDER.some(k=>S[k].kw.test(t));
const OFF=/(^\s*(explain|define|what is|what are|what was|who is|who was|who are|when did|when was|where is|why (do|does|is|are|did)|how (does|do|did|is|are|can|to)|tell me|write|solve|calculate|translate|summari[sz]e|can you (write|explain|tell|solve|code|help me with))\b)|\b(poem|essay|joke|story|homework|assignment|coding|python|javascript|recipe|capital of|president|prime minister|cricket|football|ipl|movie|film|song|lyrics|stock|share market|bitcoin|crypto|weather|news|principle|theorem|equation|formula|physics|chemistry|biology|maths?|history|politics|election|chatgpt|gemini|meaning of)\b/i;
const HELPQ=/how (does|do) (this|it|you) work|what can you do|^\s*help\s*$/i;
const offTopic=t=>{t=t.replace(/[’‘]/g,"'");return !HELPQ.test(t)&&OFF.test(t)&&!isHome(t)};
// Language of a message: romanised Hindi (Hinglish) or Devanagari counts as 'hi', everything else 'en'.
const HIW=/\b(hai|hain|mein|ka|ki|ke|ko|nahi|nahin|aur|kar|karo|karna|kardo|bahut|kya|ho|raha|rahi|rahe|abhi|kal|chahiye|dena|lena|wala|wali|bhi|toh|mera|meri|mere|mujhe|liya|diya|gaya|gayi|awaaz|kharab|safai|pankha|jaldi|thoda|yeh|woh|aap|apne|sakte|zaroorat)\b/gi;
const lang=t=>/[\u0900-\u097F]/.test(t)||new Set((String(t).toLowerCase().match(HIW)||[])).size>=2?'hi':'en';
// Messages that must never wait on the AI: the safety rules answer them directly.
const DANGER=/gas (smell|leak)|smell of gas|burning smell|spark|shock|smoke/i;
// "Should I book someone for X?" questions, answered by the rules so X always lands on the list.
const SHOULDQ=/^(should i|do i need to|do i need|is it worth)\s+(book|call|get|hire)?\s*(someone|a pro|a professional|an? \w+)?\s*(to|for)?\s*(.+?)\??$/;
// A reply that says the list changed.
const CLAIM=/\b(add|added|adding|noted|struck|removed|list (me|mein)|daal|hata)\b|kar (diya|diye|liya|di)\b/i;
const REFUSE={t:'text',text:'Sorry, I can only help with things for your home 🏠 Tell me what needs doing, like “fan not working” or “deep clean before guests”, and I’ll add it to your list.',buttons:[{label:'Try an example',send:'Bathroom tap leaking, buy detergent, sofa cleaning before guests on Saturday'}]};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const KEY='ghar-v3',LKEY='ghar-log-v3';
const DEMO={items:[{job:'ac',label:'AC service (2 ACs)',month:'2026-08'},{job:'pest',label:'Pest control',month:'2026-09'},{job:'cleaning',label:'Deep clean before Diwali',month:'2026-10'}],list:[],seen:[]};
let H=store.get(KEY,null),demo=!H;if(!H)H=JSON.parse(JSON.stringify(DEMO));H.list=H.list||[];H.items=H.items||[];H.seen=H.seen||[];
const AI=window.GharAI;let hist=[],busy=false,aiPauseUntil=0;const aiWarned={};
const aiOn=()=>AI.mode()!=='off'&&Date.now()>aiPauseUntil;const LOG=store.get(LKEY,[]);
const EX='Bathroom tap leaking, buy detergent, sofa cleaning before guests';
function save(){demo=false;store.set(KEY,H);refresh()}
function logEv(o){LOG.push(Object.assign({at:new Date().toISOString()},o));store.set(LKEY,LOG.slice(-150))}
function refresh(){const o=H.list.filter(x=>x.status==='open'),p=o.filter(x=>x.kind==='pro').length;$('pinTxt').textContent=o.length?`${o.length} open · ${p} to book`:'nothing open';document.querySelectorAll('.livelist').forEach(e=>e.innerHTML=listHTML())}
function dueList(){return H.items.filter(i=>S[i.job]&&S[i.job].due).map(i=>{const d=new Date(pYM(i.month));d.setMonth(d.getMonth()+S[i.job].due);return{...i,due:d}}).filter(i=>i.due<=new Date(+today+90*DAY)).sort((a,b)=>a.due-b.due)}
function addDueToList(){const out=[];dueList().forEach(d=>{const tag='due-'+d.job+'-'+ym(d.due);if(H.seen.includes(tag))return;H.seen.push(tag);if(!H.list.some(x=>x.key===d.job&&x.status==='open')){const it={id:uid(),text:`${S[d.job].dn||S[d.job].name} (${dueTxt(d.due)})`,kind:'pro',key:d.job,status:'open',auto:true};H.list.push(it);out.push(it)}});return out}
function classify(text){if(DIY.test(text))return{kind:'diy',key:null};const k=ORDER.find(k=>S[k].kw.test(text));return k?{kind:'pro',key:k}:{kind:'diy',key:null}}
function addItems(arr,by){const added=[];arr.forEach(a=>{let t=String(a.text||'').trim().replace(/^[-•\s]+/,'').replace(/[.!]+$/,'').slice(0,80);if(t.length<3)return;if(H.list.some(x=>x.status==='open'&&x.text.toLowerCase()===t.toLowerCase()))return;const pro=a.kind==='pro'&&S[a.key];const it={id:uid(),text:t[0].toUpperCase()+t.slice(1),kind:pro?'pro':'diy',key:pro?a.key:null,status:'open',when:a.when||''};H.list.push(it);added.push(it)});if(added.length){save();logEv({ev:'add',by,items:added.map(i=>i.text+' -> '+(i.key||'yourself'))})}return added}
function remember(key,month,markOpen=true){H.items=H.items.filter(i=>i.job!==key);H.items.push({job:key,label:S[key].dn||S[key].name,month});if(markOpen)H.list.filter(x=>x.key===key&&x.status==='open').forEach(x=>{x.status='done';x.via='said'})}
const STOP=new Set(['the','a','an','to','my','is','in','of','and','for','on','get','book','done','did','bought','remove','delete','fixed','got','it','please','pls','someone','arrange','need']);
const words=s=>s.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w));
function findItem(q,anyStatus){const w=words(q),c=classify(q);let best=null,bs=0;H.list.forEach(x=>{if(!anyStatus&&x.status!=='open')return;const xw=words(x.text);let s=w.filter(a=>xw.some(b=>b.slice(0,4)===a.slice(0,4))).length;if(c.key&&x.key===c.key)s+=1;if(s>bs){bs=s;best=x}});return best}
function calLink(what){const d=new Date(+today+7*DAY),f=x=>`${x.getFullYear()}${String(x.getMonth()+1).padStart(2,'0')}${String(x.getDate()).padStart(2,'0')}`;return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(what)+'&dates='+f(d)+'/'+f(new Date(+d+DAY))}

/* thread rendering */
const TH=$('thread');let lastSide='';
const TICK='<svg class="tk" viewBox="0 0 18 11" width="17" height="11" aria-hidden="true"><path d="M12.2.8 5.6 8.6 2.4 5.6l-1.1 1.2 4.4 4L13.4 1.8zM16.6.8 10 8.6l-.8-.8-1.1 1.2 2 1.8 7.6-9z" fill="currentColor"/></svg>';
function el(tag,cls,html){const d=document.createElement(tag);d.className=cls;if(html!=null)d.innerHTML=html;return d}
function scroll(){TH.scrollTop=TH.scrollHeight}
function sys(html){TH.append(el('div','sys',html));lastSide='';scroll()}
function day(t){TH.append(el('div','day',esc(t)));lastSide='';scroll()}
function row(side,html,buttons,read){const r=el('div','row '+side+(lastSide===side?' cont':''));r.append(el('div','m '+side,html+`<span class="meta">${hm()}${side==='out'?TICK.replace('class="tk"',read?'class="tk read"':'class="tk"'):''}</span>`));
 if(buttons&&buttons.length){const b=el('div','btns');buttons.forEach(x=>{const k=el(x.href?'a':'button','ib',esc(x.label));if(x.href){k.href=x.href;k.target='_blank';k.rel='noopener'}else{k.type='button';k.addEventListener('click',()=>tap(x,k))}b.append(k)});r.append(b)}
 TH.append(r);lastSide=side;scroll();return r}
const out=(text,read)=>row('out',`<span class="tx">${esc(text)}</span>`,null,read);
const bot=(html,buttons)=>row('in',html,buttons);
const txt=t=>`<span class="tx">${esc(t)}</span>`;
function markRead(){TH.querySelectorAll('.tk:not(.read)').forEach(t=>t.classList.add('read'))}
async function think(ms){markRead();$('state').textContent='typing…';const t=el('div','row in'+(lastSide==='in'?' cont':''),'<div class="m in typing" aria-label="typing"><i></i><i></i><i></i></div>');TH.append(t);scroll();await new Promise(r=>setTimeout(r,ms));return t}
function done(t){t.remove();$('state').textContent='online'}
function tap(x,k){if(x.quiet){x.act(k);return}if(busy)return;out(x.label);if(x.act)act(x.act);else{handle(x.send)}}
async function act(fn){busy=true;const t=await think(450);done(t);fn();busy=false}
const SHOW={label:'Show my list',act:()=>render({t:'list'})};

function listHTML(){const open=H.list.filter(x=>x.status==='open'),pro=open.filter(x=>x.kind==='pro'),diy=open.filter(x=>x.kind!=='pro'),dn=H.list.filter(x=>x.status!=='open').slice(-4);
 const li=x=>{const d=x.status!=='open';return`<div class="li${d?' done':''}"><button type="button" class="ck" data-tick="${x.id}" aria-pressed="${d}" aria-label="${d?'Mark not done':'Strike off'}: ${esc(x.text)}">${d?'✓':''}</button><div class="nm">${esc(x.text)}<small>${x.status==='booked'?'Booked in the app':x.status==='done'?(x.via==='said'?'Done':'Done yourself'):x.kind==='pro'?esc(S[x.key].name):'You can do this'}</small></div>${!d&&x.kind==='pro'?`<button type="button" class="bk" data-book="${x.id}">Book</button>`:''}</div>`};
 return`<div class="lh"><b>🏠 Home list</b><small>${open.length} open</small></div>`+(open.length?'':'<p class="empty">Nothing open. Text me what your home needs.</p>')+(pro.length?`<div class="sec">🔧 Needs a professional</div>${pro.map(li).join('')}`:'')+(diy.length?`<div class="sec">🙋 You can do these</div>${diy.map(li).join('')}`:'')+(dn.length?`<div class="sec">Done</div>${dn.map(li).join('')}`:'')+(open.length?'<p class="hint">Tap a circle to strike it off.</p>':'')}
TH.addEventListener('click',e=>{const t=e.target.closest('[data-tick],[data-book]');if(!t)return;
 if(t.dataset.tick){const x=H.list.find(i=>i.id===t.dataset.tick);if(!x)return;x.status=x.status==='open'?'done':'open';if(x.status==='done'&&x.key&&S[x.key].due)remember(x.key,ym(today),false);logEv({ev:x.status==='done'?'tick-off':'untick',item:x.text});save();return}
 const x=H.list.find(i=>i.id===t.dataset.book);if(!x||busy)return;out('Book: '+x.text);logEv({ev:'tap-book',item:x.text,service:x.key});act(()=>render({t:'card',item:x}))});

function card(x){const k=S[x.key];if(!k){bot(txt('That one you can do yourself.'));return}
 bot(`<div class="ch">Book in the Urban Company app</div><b class="ct">${esc(k.name)}</b><dl><dt>For</dt><dd>${esc(x.text)}</dd><dt>Choose</dt><dd>${esc(k.choose)}</dd><dt>When</dt><dd>${esc(x.when||k.when)}</dd><dt>Tell them</dt><dd><ul class="p">${k.tell.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></dd>${k.prep.length?`<dt>Before</dt><dd><ul class="p">${k.prep.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></dd>`:''}</dl>${k.light&&/drip|washer/i.test(x.text)?`<p class="hint">💡 ${esc(k.light)}</p>`:''}`,
 [{label:'✅ I’ve booked it',act:()=>booked(x)},{label:'⏰ Remind me',href:calLink(k.name+': '+x.text)},{label:'📋 Copy details',quiet:true,act:async b=>{try{await navigator.clipboard.writeText(`${k.name}\nFor: ${x.text}\nChoose: ${k.choose}\nTell them: ${k.tell.join('; ')}`);b.textContent='Copied ✓'}catch(e){b.textContent='Copy was blocked'}}}])}
function booked(x){let it=H.list.find(i=>i.id===x.id);if(!it){it={id:uid(),text:x.text,kind:'pro',key:x.key,status:'open'};H.list.push(it)}
 const was=it.status;it.status='booked';if(S[it.key].due)remember(it.key,ym(today),false);save();logEv({ev:'booked',item:it.text,service:it.key});
 bot(txt(was==='booked'?'Already marked as booked 👍':`Marked as booked ✅ ${it.text}.`+(S[it.key].due?` I’ll remind you when the next one is due.`:'')),[SHOW])}
function render(f){
 if(f.t==='text')bot(txt(f.text),f.buttons);
 if(f.t==='added'){const p=f.items.filter(x=>x.kind==='pro');bot(txt(f.text)+`<ul class="nl">${f.items.map(x=>`<li>${x.kind==='pro'?'🔧':'🙋'} ${esc(x.text)}<small>${x.kind==='pro'?esc(S[x.key].name):'You can do this'}</small></li>`).join('')}</ul>`,[...p.slice(0,2).map(x=>({label:'Book: '+short(x.text),act:()=>render({t:'card',item:x})})),SHOW])}
 if(f.t==='list')bot(`<div class="livelist">${listHTML()}</div>`);
 if(f.t==='card')card(f.item);
 if(f.t==='mem'){const d=dueList();bot(txt('Here’s what I remember about your home:')+(H.items.length?`<ul class="nl">${H.items.map(i=>`<li>🗓️ ${esc(i.label)}<small>Last done ${esc(fM(pYM(i.month)||today))}${(()=>{const x=d.find(z=>z.job===i.job);return x?' · next '+esc(dueTxt(x.due)):''})()}</small></li>`).join('')}</ul>`:'<p class="empty">Nothing yet. Tell me when jobs get done, like “AC serviced in April”.</p>'))}
}
const HOW='Here’s how I work:\n1. Text me what your home needs, in any words, all in one message if you like.\n2. I note each thing: 🔧 needs a professional, 🙋 you can do it.\n3. Tap a circle to strike it off, or Book to see exactly what to book in the Urban Company app.\n4. Tell me when jobs are done (“AC serviced in April”) and I’ll remind you when they’re due.\n\nI never book or message anyone. You book in the app yourself.';
const MONTHS={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};

function ruleReply(text){text=text.replace(/[’‘]/g,"'");const t=text.toLowerCase().trim();
 if(/gas (smell|leak)|smell of gas/.test(t))return[{t:'text',text:'⚠️ Open the windows, don’t switch anything on or off, turn off the cylinder valve and call your gas agency’s emergency line. Don’t wait on a booking for this.'}];
 if(/burning smell|spark|shock|smoke/.test(t)){const a=addItems([{text,kind:'pro',key:'electrical'}],'rules');return[{t:'text',text:'⚠️ That sounds unsafe. Switch off at the main switch if you can reach it safely and keep everyone away. Get an electrician today.'},...(a[0]?[{t:'card',item:a[0]}]:[])]}
 if(/^(hi+|hello|hey|namaste|hola)\b/.test(t)&&t.length<24)return[{t:'text',text:'Hi! 👋 Tell me what your home needs, all in one message if you like.',buttons:[{label:'Try an example',send:EX},SHOW]}];
 if(/how (does|do) (this|it|you) work|^help$|what can you do/.test(t))return[{t:'text',text:HOW}];
 if(/thank|thanks|thx|ok(ay)?$|cool$|great$/.test(t)&&t.length<20)return[{t:'text',text:'Anytime 🙂 Text me whenever something comes up at home.'}];
 if(offTopic(text))return[REFUSE];
 if(/\b(remember|memory|past jobs)\b/.test(t))return[{t:'mem'}];
 if(/^(show|see|view|open)\b.*\blist\b|^(my |the )?list\??$|\b(what'?s|what is|whats) (due|pending|left|on my list)\b|^pending\??$|^due\??$/.test(t))return[{t:'list'}];
 const lm=t.match(/(serviced|cleaned|done|did|got|fixed|treated|repaired)\b.*?(last month|this month|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)/);
 if(lm){const key=ORDER.find(k=>S[k].kw.test(t)&&S[k].due);if(key){let d;if(lm[2]==='last month')d=new Date(today.getFullYear(),today.getMonth()-1,15);else if(lm[2]==='this month')d=new Date(today);else{const m=MONTHS[lm[3]];let y=today.getFullYear();if(m>today.getMonth())y--;d=new Date(y,m,15)}remember(key,ym(d));save();logEv({ev:'remember',service:key,month:ym(d)});const nx=new Date(d);nx.setMonth(nx.getMonth()+S[key].due);return[{t:'text',text:`Noted 🗓️ ${S[key].dn}, ${fM(d)}. Next one is ${dueTxt(nx).replace('due ','due around ')}; I’ll put it on your list then.`}]}}
 const dm=t.match(/^(done|did|bought|finished|fixed|completed|cleared|strike off|tick off)\s+(.+)|^(.+?)\s+(is |are )?(done|bought|fixed|sorted)$/);
 if(dm){const q=dm[2]||dm[3];const x=findItem(q);if(x){x.status='done';if(x.key&&S[x.key].due)remember(x.key,ym(today),false);save();logEv({ev:'done-by-text',item:x.text});return[{t:'text',text:`Struck off ✅ ${x.text}`,buttons:[SHOW]}]}return[{t:'text',text:`I couldn’t find “${q}” on your list.`,buttons:[SHOW]}]}
 const sq=t.match(SHOULDQ);
 if(sq){const q=sq[5],c=classify(q);if(c.kind==='diy'){addItems([{text:q,kind:'diy'}],'rules');return[{t:'text',text:`No need to book anyone for that 🙋 It’s a quick one you can do yourself, so I’ve put it under “you can do these”.`,buttons:[SHOW]}]}const a=addItems([{text:q,...c}],'rules')[0]||findItem(q);return[{t:'text',text:`Yes, that one is worth a professional. Here’s what to book:`},...(a?[{t:'card',item:a}]:[])]}
 const rm=t.match(/^(remove|delete)\s+(.+)/);
 if(rm){const x=findItem(rm[2],true);if(x){H.list=H.list.filter(i=>i!==x);save();logEv({ev:'remove',item:x.text});return[{t:'text',text:`Removed 🗑️ ${x.text}`}]}return[{t:'text',text:`I couldn’t find “${rm[2]}” on your list.`}]}
 const bm=t.match(/^(book|arrange|get someone for|need someone for)\s+(.+)/);
 if(bm){let x=findItem(bm[2]);if(!x||x.kind!=='pro'){const c=classify(bm[2]);if(c.kind==='pro')x=addItems([{text:bm[2],...c}],'rules')[0]||findItem(bm[2])}if(x&&x.kind==='pro')return[{t:'card',item:x}];addItems([{text:bm[2],kind:'diy'}],'rules');return[{t:'text',text:'That sounds like one you can do yourself 🙋 It’s on your list.'}]}
 if(/\?\s*$/.test(t)&&!isHome(t))return[REFUSE];
 const parts=text.split(/,|;|\n|\band\b|\baur\b|\balso\b|\bplus\b|\.\s|\+/i).map(s=>s.trim().replace(/^(i need to|need to|i need|need|please|pls|remind me to|have to|also|and)\s+/i,'')).filter(s=>s.length>2);
 const added=addItems(parts.map(p=>Object.assign({text:p},classify(p))),'rules');
 if(!added.length)return parts.length?[{t:'text',text:'That’s already on your list 👍',buttons:[SHOW]}]:[{t:'text',text:'Tell me what your home needs, like “bathroom tap leaking, buy bulbs”.'}];
 const np=added.filter(x=>x.kind==='pro').length;return[{t:'added',text:`Noted ✅ Added ${added.length===1?'it':added.length} to your list`+(np&&np<added.length?`: ${np} for a professional, ${added.length-np} you can do yourself.`:'.'),items:added}]}

/* AI mode */
// The built-in catalogue overrules the AI when it files a known repair (fridge, geyser, fan…) as do-it-yourself,
// and fills in the service when the AI says "pro" without a valid one.
function fixKind(a){const c=classify(String(a&&a.text||''));if(c.kind==='pro'&&(a.kind!=='pro'||!S[a.key]))return{...a,kind:'pro',key:c.key};return a}
const TOOLS=[
{name:'add_to_list',description:'Adds one or more things the household needs to its home list. Split the message into separate items. For each, set kind "pro" with the matching service when a professional is needed, or kind "diy" for things they can buy or do themselves. Call it whenever the user mentions needs, chores or problems at home.',parameters:{type:'object',properties:{items:{type:'array',items:{type:'object',properties:{text:{type:'string',description:'Short item in the user’s words'},kind:{type:'string',enum:['pro','diy']},key:{type:'string',enum:Object.keys(S)},when:{type:'string',description:'Optional timing, e.g. before Sunday'}},required:['text','kind']}}},required:['items']},execute:(i,fx)=>{const a=addItems((Array.isArray(i.items)?i.items:[]).map(fixKind),'AI');if(a.length)fx.push({t:'added',items:a});return{added:a.map(x=>({text:x.text,needs:x.kind==='pro'?S[x.key].name:'yourself'}))}}},
{name:'get_list_and_memory',description:'Returns the open, booked and done items on the home list, the jobs the household said were done and when, and what is due soon. Call it for questions about what is pending, due or remembered.',execute:()=>({today:today.toDateString(),open:H.list.filter(x=>x.status==='open').map(x=>({text:x.text,needs:x.kind==='pro'?S[x.key].name:'yourself'})),booked:H.list.filter(x=>x.status==='booked').map(x=>x.text),done:H.list.filter(x=>x.status==='done').map(x=>x.text),remembered:H.items.map(i=>i.label+' '+i.month),due_soon:dueList().map(d=>(S[d.job].dn||d.label)+' '+dueTxt(d.due))})},
{name:'mark_done',description:'Strikes an item off the home list when the user says they did it, bought it or it is sorted.',parameters:{type:'object',properties:{text:{type:'string',description:'The item in the user’s words'}},required:['text']},execute:(i,fx)=>{const x=findItem(String(i.text||''));if(!x)return{error:'not on the list'};x.status='done';if(x.key&&S[x.key].due)remember(x.key,ym(today),false);save();fx.push({t:'say',text:`Struck off ✅ ${x.text}`});return{struck_off:x.text}}},
{name:'save_job_done',description:'Records that a recurring home job (AC service, pest control, deep clean, water purifier service) was done in a month, so it comes back on the list when due.',parameters:{type:'object',properties:{key:{type:'string',enum:Object.keys(S)},month:{type:'string',description:'YYYY-MM'}},required:['key','month']},execute:(i,fx)=>{if(!S[i.key]||!/^\d{4}-\d{2}$/.test(i.month||''))return{error:'need key and YYYY-MM'};remember(i.key,i.month);save();fx.push({t:'say',text:`Noted 🗓️ ${S[i.key].dn||S[i.key].name}, ${fM(pYM(i.month))}. I’ll put it back on your list when it’s due.`});return{saved:true}}},
{name:'find_service',description:'Returns the Urban Company service for a kind of need: what to choose, what to tell the professional, how to prepare, when to book. Call it when the user asks how to get something done or booked.',parameters:{type:'object',properties:{key:{type:'string',enum:Object.keys(S)}},required:['key']},execute:(i,fx)=>{const s=S[i.key];if(!s)return{error:'unknown'};const x=H.list.find(z=>z.status==='open'&&z.key===i.key)||{id:null,text:s.dn||s.name,kind:'pro',key:i.key};fx.push({t:'card',item:x});return{service:s.name,choose:s.choose,tell:s.tell,prepare:s.prep,when:s.when}}}];
const LBL={add_to_list:'add_to_list',get_list_and_memory:'get_list_and_memory',mark_done:'mark_done',save_job_done:'save_job_done',find_service:'find_service'};
const SYSTEM=(lg)=>`You are Ghar helper, the home-task assistant inside an Indian household's chat. Today is ${today.toDateString()}.
Your only job: note down what the home needs, keep that list up to date, remember when recurring jobs were done, say what is due, and help the household decide what to book in the Urban Company app and when.
Scope (strict):
- Only respond to messages about this household's home tasks, its list, past jobs, what is due, or booking and scheduling home services. A short greeting or thanks gets one friendly line.
- For anything else (general knowledge, science, homework, coding, writing, news, sport, money, health, other apps or companies, chit-chat), do not answer it, not even partly, and call no tools. Reply only with one polite sentence saying you can only help with things for their home, plus one example of what they can type.
- Never quote prices, never claim to have booked, messaged or called anyone, and give no step-by-step repair instructions (a one-line tip at most).
Tools:
- When the user mentions things the home needs, call add_to_list once with every item split out: kind "diy" for buying things or simple tasks they can do themselves, "pro" only when a professional is really needed. Put any timing they give in "when".
- When they did or bought something on the list, call mark_done. When a recurring job was done in a given month, call save_job_done. For what is pending, due or remembered, call get_list_and_memory. When they ask how or when to book something, call find_service.
- Safety first: sparks, burning smell, shocks or smoke mean switch off at the main and keep away, and add an electrician item with add_to_list. A gas smell means open windows, don't touch switches and call the gas agency.
Style:
- The user's latest message is in ${lg==='hi'?'Hinglish':'English'}. Reply only in ${lg==='hi'?'Hinglish (romanised Hindi mixed with English)':'English, with no Hindi words'}, whatever language earlier messages used.
- Never say you added, removed or struck off anything unless you called the tool that does it in this turn.
- One or two short chat sentences, at most one emoji. The app shows the list and service cards itself, so don't repeat them in full. Plain text only.`;
async function aiReply(text){const fx=[],used=[];const tools=TOOLS.map(t=>({name:t.name,description:t.description,parameters:t.parameters,execute:i=>{used.push(t.name);return t.execute(i||{},fx)}}));
 const lg=lang(text);
 hist.push({role:'user',parts:[{text}]});let h=hist.slice(-10);while(h.length&&h[0].role!=='user')h=h.slice(1);
 let reply;try{reply=await AI.run({system:SYSTEM(lg),history:h,tools})}catch(e){const part=fx.filter(f=>f.t==='added').flatMap(f=>f.items);if(part.length){reply='Noted ✅'}else{e.used=used;throw e}}
 reply=reply||'';
 // The AI changed nothing but either claimed it did, or skipped a "should I book…" question: the rules handle it, so the list always matches the reply.
 if(!used.length&&isHome(text)&&(CLAIM.test(reply)||SHOULDQ.test(text.toLowerCase().replace(/[’‘]/g,"'").trim()))){
  const r=ruleReply(text);r.used=['none, rules answered'];hist.push({role:'model',parts:[{text:r.map(f=>f.text||'').join(' ').trim()||'Noted.'}]});return r}
 const added=fx.filter(f=>f.t==='added').flatMap(f=>f.items),said=fx.filter(f=>f.t==='say').map(f=>f.text);
 // Wrong language (Hinglish to an English message) or an empty reply: say what actually happened, in plain English.
 if(!reply||(lg==='en'&&lang(reply)==='hi'))reply=added.length?`Noted ✅ Added ${added.length===1?'it':added.length} to your list.`:said.length?said.join(' '):fx.some(f=>f.t==='card')?'Here’s what to book:':used.includes('get_list_and_memory')?'Here’s where things stand:':'Done 👍';
 hist.push({role:'model',parts:[{text:reply}]});
 const res=[];
 res.push(added.length?{t:'added',text:reply,items:added}:{t:'text',text:reply});
 fx.filter(f=>f.t==='card').slice(0,1).forEach(f=>res.push(f));
 if(/\b(remember|memory|past jobs)\b/i.test(text))res.push({t:'mem'});
 else if(!added.length&&/list|pending|due|left/i.test(text))res.push({t:'list'});
 res.used=used;return res}
function aiFail(e){const s=e&&e.status;let k='other',msg='I couldn’t reach the AI just now, so simple keyword rules answered this one.';
 if(s===429){k='limit';aiPauseUntil=Date.now()+60000;msg='The AI has hit its free usage limit for the moment, so simple keyword rules are answering for a minute.'}
 else if(s===403){k='origin';msg='The AI proxy refused this site. Check ALLOWED_ORIGINS in the Worker (see README). Keyword rules are answering.'}
 else if(s===400||s===401){k='key';msg='The AI rejected the request (check the API key or model name). Keyword rules are answering.'}
 if(!aiWarned[k]){aiWarned[k]=1;sys(esc(msg))}}
async function handle(text){busy=true;$('send').disabled=true;let res=null,by='rules';
 const t=await think(aiOn()?150:600);
 if(offTopic(text)){res=[REFUSE];by='guard'}
 else if(DANGER.test(text)){res=ruleReply(text);by='safety'}
 else if(SHOULDQ.test(text.toLowerCase().replace(/[’‘]/g,"'").trim())){res=ruleReply(text);by='rules'}
 else if(aiOn()){try{res=await aiReply(text);by='AI'}catch(e){hist.pop();aiFail(e);logEv({ev:'ai-error',status:e&&e.status||0,q:text})}}
 if(!res)res=ruleReply(text);
 done(t);res.forEach(render);
 logEv({ev:'message',by,q:text,a:res.map(f=>f.text||('['+f.t+']')).join(' | '),tools:res.used||[]});
 busy=false;$('send').disabled=false}
$('form').addEventListener('submit',e=>{e.preventDefault();const t=$('msg').value.trim();if(!t||busy)return;$('msg').value='';out(t);handle(t)});

/* header, pin, menu */
function showList(){if(busy)return;out('Show my list');act(()=>render({t:'list'}))}
$('pin').addEventListener('click',showList);$('listBtn').addEventListener('click',showList);
const menu=$('menu');
$('menuBtn').addEventListener('click',e=>{e.stopPropagation();menu.hidden=!menu.hidden;$('menuBtn').setAttribute('aria-expanded',String(!menu.hidden))});
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)){menu.hidden=true;$('menuBtn').setAttribute('aria-expanded','false')}});
menu.addEventListener('click',async e=>{const m=e.target.dataset.m;if(!m)return;menu.hidden=true;
 if(m==='list')showList();
 if(m==='mem'&&!busy){out('What do you remember?');act(()=>render({t:'mem'}))}
 if(m==='how'&&!busy){out('How does this work?');act(()=>render({t:'text',text:HOW}))}
 if(m==='log'){const t=LOG.map((l,i)=>`#${i+1} ${l.at} ${l.ev}${l.by?' ['+l.by+']':''}${l.q?'\nUser: '+l.q:''}${l.a?'\nHelper: '+l.a:''}${l.item?' | '+l.item:''}${l.service?' | '+l.service:''}${l.items?'\nItems: '+l.items.join('; '):''}${l.tools&&l.tools.length?'\nTools: '+l.tools.join(', '):''}`).join('\n\n')||'Nothing yet.';try{await navigator.clipboard.writeText(t);sys(`Test log copied (${LOG.length} events). Paste it to whoever is collecting results.`)}catch(e){sys('Copy was blocked here. The log is below; select and copy it.');bot(txt(t))}}
 if(m==='ai')openAI();
 if(m==='guide'){$('guide').scrollIntoView({behavior:'smooth'});const t=document.getElementById('try');if(t)setTimeout(()=>t.scrollIntoView({behavior:'smooth'}),matchMedia('(min-width:1040px)').matches?0:400)}
 if(m==='reset'){H={items:[],list:[],seen:[]};hist=[];save();logEv({ev:'fresh-home'});TH.innerHTML='';lastSide='';start(false)}});

function setAI(){const m=AI.mode();document.querySelector('.status')?.classList.toggle('off',m==='off');$('aiNote').textContent=m==='proxy'?'AI is on: Google Gemini reads each message and picks from five tools (add to list, check list, strike off, save a job, find the service).':m==='key'?'AI is on with your own Gemini key, saved only in this browser.':'AI is off here, so simple keyword rules split and sort what you type. The README explains how to switch on Gemini.'}
function start(isDemo){
 sys('Prototype for a product case study. Not affiliated with Urban Company or any messaging app. It never books or messages anyone; you book in the Urban Company app yourself. Your list stays in this browser.'+(AI.mode()!=='off'?' AI replies come from Google Gemini, so don’t type personal details.':''));
 if(isDemo){day('Earlier');out('Got both ACs serviced in August, pest control done in September',true);bot(txt('Noted 🗓️ I’ll put them back on your list when they’re due.'))}
 day('Today');
 const due=addDueToList();if(due.length)save();
 if(due.length){bot(txt(`Good morning! 👋 From what you told me: ${due.map(x=>x.text.replace(/ \((.+)\)$/,' is $1')).join(', and ')}. I’ve added ${due.length>1?'them':'it'} to your list.`),[{label:'Book: '+short(due[0].text.replace(/ \(.+\)$/,'')),act:()=>render({t:'card',item:due[0]})},SHOW])}
 else if(!isDemo&&H.list.some(x=>x.status==='open'))bot(txt(`Welcome back! You have ${H.list.filter(x=>x.status==='open').length} open on your list.`),[SHOW]);
 bot(txt(isDemo?'This is an example home. Text me everything your home needs, in one message if you like, and I’ll note it down.':'Hi! I’m Ghar helper 🏠 Text me anything your home needs, all in one message if you like. I’ll keep the list and tell you exactly what to book.'),[{label:'Try an example',send:EX},{label:'How this works',act:()=>render({t:'text',text:HOW})}]);
 refresh()}
refresh();start(demo);
setAI();

/* AI settings dialog (own key for local testing) */
const dlg=$('aiDlg');
function openAI(){const m=AI.mode();$('aiDlgMode').textContent=m==='proxy'?'This site uses the project’s AI proxy, so you don’t need a key here.':m==='key'?'AI is on with the key saved in this browser.':'AI is off. Paste a Gemini API key to try AI replies on this device.';$('keyIn').value='';$('keyWrap').hidden=m==='proxy'||!AI.cfg.allowOwnKey;if(dlg.showModal)dlg.showModal()}
dlg.addEventListener('close',()=>{const v=dlg.returnValue;if(v==='save'&&$('keyIn').value.trim()){AI.setKey($('keyIn').value);aiPauseUntil=0;Object.keys(aiWarned).forEach(k=>delete aiWarned[k]);sys('AI is on with your key (saved only in this browser).');logEv({ev:'ai-key-set'})}if(v==='clear'){AI.setKey('');sys('Key removed. Keyword rules will answer.');logEv({ev:'ai-key-removed'})}setAI()});
if(!AI.cfg.allowOwnKey&&!AI.cfg.proxyUrl){const b=menu.querySelector('[data-m=ai]');if(b)b.remove()}

/* guide: "Try it" buttons send example messages into the chat */
const narrow=()=>matchMedia('(max-width:1039px)').matches;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;
 if(busy){b.textContent='Wait…';setTimeout(()=>{if(b.textContent==='Wait…')b.textContent='Try it'},900);return}
 const t=b.dataset.say;out(t);handle(t);logEv({ev:'guide-try',q:t});
 const li=b.closest('.try');if(li)li.classList.add('done');b.textContent='Sent ✓';
 const app=document.querySelector('.app');if(narrow())app.scrollIntoView({behavior:'smooth',block:'start'});app.classList.remove('flash');void app.offsetWidth;app.classList.add('flash')});
$('resetDemo').addEventListener('click',()=>{try{localStorage.removeItem(KEY)}catch(e){}logEv({ev:'reset-demo'});location.reload()});
}
