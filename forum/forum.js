/* Fresh Save forum. Members join with a name and an email. Every post waits for a moderator.
   Approved posts come from the shop's Google Sheet (Apps Script web app). */
(function(){
const EP=window.FS.ep,CATS=window.FS.cats,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const para=t=>esc(t).split(/\n{2,}/).map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('');
const COL=['#ffb84d','#93c2ff','#c0adff','#8fe6dc','#74b9ff','#ff9d7c','#7be0a2'];
const col=n=>COL[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COL.length];
const when=ms=>new Date(ms).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
const iso=ms=>new Date(ms).toISOString();
let me=LS.get('fs_member');
const post=d=>fetch(EP,{method:'POST',body:JSON.stringify(d)}).then(r=>r.json());
let allP=null;const all=()=>allP=allP||fetch(EP+'?f=all').then(r=>r.json()).then(j=>j.ok?j.posts:[]).catch(()=>[]);
const mine=()=>LS.get('fs_pending')||[];
function keepMine(p){const l=mine();l.push(p);LS.set('fs_pending',l.slice(-30))}

function postHTML(p,wait){return `<div class="post"><div class="av" style="background:${col(p.name)}">${esc(p.name[0].toUpperCase())}</div><div><p class="who"><b>${esc(p.name)}</b>${wait?'<span class="badge wait">Waiting for approval</span>':''}<time class="meta" datetime="${iso(p.at)}">${when(p.at)}</time></p>${p.title?`<p><b style="color:var(--fg)">${esc(p.title)}</b></p>`:''}<div class="body">${para(p.body)}</div></div></div>`}

/* member box */
function paintMe(){$$('#me').forEach(el=>{el.innerHTML=me?`<h3>Signed in</h3><p class="note" style="margin:6px 0 10px">Posting as <b style="color:var(--fg)">${esc(me.name)}</b>.</p><button class="btn g" data-out-me>Sign out</button>`
  :`<h3>Join the forum</h3><p class="note" style="margin:6px 0 10px">Free. Your email is never shown. Use the same name and email to sign in again.</p><form class="f" data-join><label>Display name<input name="name" minlength="3" maxlength="24" pattern="[A-Za-z0-9_. \\-]{3,24}" required autocomplete="nickname"></label><label>Email<input name="email" type="email" required autocomplete="email"></label><button class="btn" type="submit">Join or sign in</button><p class="note" data-out></p></form>`});
  $$('form[data-new],form[data-reply]').forEach(f=>{const b=f.querySelector('button');b.disabled=!me;b.textContent=me?b.textContent.replace(/^Join to /,''):(b.textContent.startsWith('Join to ')?b.textContent:'Join to '+b.textContent.toLowerCase())})}
document.addEventListener('click',e=>{if(e.target.closest('[data-out-me]')){me=null;LS.set('fs_member',null);paintMe()}});
document.addEventListener('submit',async e=>{const f=e.target;if(!f.matches('form[data-join],form[data-new],form[data-reply]'))return;e.preventDefault();
  const out=f.querySelector('[data-out]'),btn=f.querySelector('button'),d=Object.fromEntries(new FormData(f));btn.disabled=true;out.className='note';out.textContent='Sending…';
  try{
    if(f.matches('[data-join]')){const r=await post({a:'fjoin',name:d.name,email:d.email});if(!r.ok){out.className='note err';out.textContent=r.error==='taken'?'That name is taken. Pick another one.':r.error==='email'?'This email is already linked to another name.':'Check your name (3 to 24 letters or numbers) and email.';btn.disabled=false;return}
      me={name:r.name,token:r.token};LS.set('fs_member',me);paintMe();return}
    if(!me){out.textContent='Join the forum first.';return}
    const thread=f.matches('[data-reply]')?f.dataset.reply:'';
    const r=await post({a:'fpost',token:me.token,thread,cat:d.cat||'',title:d.title||'',body:d.body});
    if(!r.ok){out.className='note err';out.textContent=r.error==='auth'?'Please sign in again.':r.error==='slow'?'Wait a few seconds between posts.':r.error==='title'?'Give your topic a title (6 characters or more).':'Your message is too short.';if(r.error==='auth'){me=null;LS.set('fs_member',null);paintMe()}btn.disabled=false;return}
    const p={at:Date.now(),name:me.name,title:d.title||'',body:d.body,thread:thread||'new-'+r.id,cat:d.cat||''};keepMine(p);f.reset();
    out.className='note ok';out.textContent='Thanks. Your message is waiting for a moderator and will appear once approved.';
    const box=$('#replies');if(thread&&box&&box.dataset.thread===thread)box.insertAdjacentHTML('beforeend',postHTML(p,true));
  }catch(_){out.className='note err';out.textContent='Could not send. Check your connection and try again.'}btn.disabled=false});

/* live content */
async function live(){
  const posts=await all();
  const byThread={};posts.forEach(p=>{(byThread[p.thread]=byThread[p.thread]||[]).push(p)});
  $$('[data-rc]').forEach(el=>{const n=(byThread[el.dataset.rc]||[]).length;el.textContent=n?`${n} repl${n>1?'ies':'y'}`:'No replies yet'});
  const topics=posts.filter(p=>p.thread.startsWith('new-')&&p.title);
  $$('[data-live]').forEach(el=>{const l=topics.filter(t=>t.cat===el.dataset.live).reverse();el.innerHTML=l.map(t=>{const n=(byThread[t.thread]||[]).length-1;return `<a class="th" href="/forum/t/topic.html?t=${encodeURIComponent(t.thread)}"><span><b>${esc(t.title)}</b><span class="meta">Started by ${esc(t.name)} · <time datetime="${iso(t.at)}">${when(t.at)}</time></span></span><span class="rc">${n>0?`${n} repl${n>1?'ies':'y'}`:'New'}</span></a>`}).join('')});
  const lt=$('#latest');if(lt){const l=posts.slice(-6).reverse();lt.innerHTML=l.length?l.map(p=>`<p style="margin:10px 0"><a href="${p.thread.startsWith('new-')?'/forum/t/topic.html?t='+encodeURIComponent(p.thread):'/forum/t/'+p.thread}">${esc(p.title||p.body.slice(0,90))}</a><br><span class="meta">${esc(p.name)} · ${when(p.at)}</span></p>`).join(''):'<p class="note">The forum just opened. Be the first to post: join on the right and start a topic.</p>'}
  const box=$('#replies');if(box){let t=box.dataset.thread;if(!t){t=new URLSearchParams(location.search).get('t')||'';box.dataset.thread=t;const fr=$('form[data-reply]');if(fr)fr.dataset.reply=t}
    const l=(byThread[t]||[]).slice().sort((a,b)=>a.at-b.at);const first=l.find(p=>p.title);if(first&&$('#ttl')){$('#ttl').textContent=first.title;document.title=first.title+' · Fresh Save forum'}
    const seen=new Set(l.map(p=>p.body));const wait=mine().filter(p=>p.thread===t&&me&&p.name===me.name&&!seen.has(p.body));
    box.innerHTML=l.map(p=>postHTML(p)).join('')+wait.map(p=>postHTML(p,true)).join('')+(!l.length&&!wait.length&&!$('.post')?'<p class="note">This topic is waiting for approval or does not exist.</p>':'')}
}
paintMe();live();
})();
