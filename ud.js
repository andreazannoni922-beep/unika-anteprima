/* Movimenti presi da UberDesigner (08/12): titoli «mask-reveal», selettore che scorre (six-interactions),
   pillola liquida (model-picker), tasto che si trasforma (feedback-patterns), mazzo di carte (home-deck).
   Valori originali, senza React e senza il cursore finto delle demo. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- titoli: le righe salgono da una maschera (1,1 s, sfalsamento 0,12, power4.out, 1,25em, 3°) ---- */
function splitLines(host){
  const text=host.textContent.trim().replace(/\s+/g,' ');host.setAttribute('aria-label',text);host.textContent='';
  const words=text.split(' ').map((t,i)=>{if(i)host.append(' ');const w=document.createElement('span');w.className='tm-word';w.textContent=t;w.setAttribute('aria-hidden','true');host.append(w);return w});
  const rows=[];let top=NaN;words.forEach(w=>{if(!rows.length||Math.abs(w.offsetTop-top)>1){rows.push([w]);top=w.offsetTop}else rows[rows.length-1].push(w)});
  host.textContent='';
  return rows.map(r=>{const l=document.createElement('span'),n=document.createElement('span');l.className='tm-line';n.className='tm-line-inner';r.forEach((w,i)=>{if(i)n.append(' ');n.append(w)});l.append(n);host.append(l);return n});
}
function reveal(el){
  if(RM)return;
  new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();
    const originale=el.textContent;
    const righe=splitLines(el);
    righe.forEach((line,i)=>{line.parentNode.classList.add('tm-mask');line.style.transformOrigin='0% 50%';
      line.animate([{transform:'translateY(1.25em) rotate(3deg)'},{transform:'none'}],{duration:1100,delay:100+i*120,easing:'cubic-bezier(.165,.84,.44,1)',fill:'backwards'})});
    /* finito il movimento torna testo normale: si rispezza bene se il telefono ruota */
    setTimeout(()=>{el.textContent=originale},1400+righe.length*120)},{threshold:.35}).observe(el);
}

/* ---- prezzo: le cifre scorrono (0,9 s expo.inOut) ---- */
function price(el,txt){
  const cifre=String(txt).replace(/\D/g,'');
  if(RM){el.textContent=txt;return}
  if(!el.querySelector('.rl')){el.innerHTML=[...cifre].map(()=>'<span class="rl" aria-hidden="true"><i>'+[0,1,2,3,4,5,6,7,8,9].map(n=>'<b>'+n+'</b>').join('')+'</i></span>').join('')+'<span class="rl-e" aria-hidden="true"> €</span>'}
  el.setAttribute('aria-label',txt);
  [...el.querySelectorAll('.rl i')].forEach((c,i)=>{c.style.transitionDelay=i*.1+'s';c.style.transform=`translateY(${-cifre[i]*10}%)`});
}

/* ---- taglie: la pillola si allunga verso la scelta (bordo davanti 420/40, dietro 120/17) ---- */
function pill(box){
  const p=document.createElement('span');p.className='ud-pill';p.setAttribute('aria-hidden','true');
  p.innerHTML='<svg viewBox="0 0 16 16"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  box.style.position='relative';box.prepend(p);box.classList.add('ud-on');
  let L={x:0,v:0},R={x:0,v:0},T=null,raf=0,last=0,acc=0,kl=[300,32],kr=[300,32];
  const paint=()=>{p.style.width=Math.max(0,R.x-L.x)+'px';p.style.transform=`translate(${L.x}px,${T.offsetTop}px)`;p.style.height=T.offsetHeight+'px'};
  const tick=now=>{raf=0;acc+=Math.min(.05,(now-last)/1000);last=now;const h=1/120,tl=T.offsetLeft,tr=tl+T.offsetWidth;
    while(acc>=h){acc-=h;L.v+=(kl[0]*(tl-L.x)-kl[1]*L.v)*h;L.x+=L.v*h;R.v+=(kr[0]*(tr-R.x)-kr[1]*R.v)*h;R.x+=R.v*h}
    if(Math.abs(L.x-tl)<.5&&Math.abs(R.x-tr)<.5&&Math.abs(L.v)+Math.abs(R.v)<8){L.x=tl;R.x=tr;paint();return}
    paint();raf=requestAnimationFrame(tick)};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const first=!T,prev=T;T=b;
    if(first||RM){L.x=b.offsetLeft;R.x=L.x+b.offsetWidth;paint();p.classList.add('vis');if(!RM)p.animate([{opacity:0,scale:.8},{opacity:1,scale:1}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});return}
    const destra=b.offsetLeft>prev.offsetLeft;kr=destra?[420,40]:[120,17];kl=destra?[120,17]:[420,40];
    if(!raf){last=performance.now();acc=0;raf=requestAnimationFrame(tick)}});
  addEventListener('resize',()=>{if(T){L.x=T.offsetLeft;R.x=L.x+T.offsetWidth;paint()}});
}

/* ---- tasto: si stringe, l'anello si riempie, spunta, si riapre (tempi dell'originale, dimezzati) ---- */
function addButton(btn,fatto){
  if(btn.dataset.busy)return;
  if(RM){fatto();return}
  btn.dataset.busy='1';
  if(!btn.querySelector('.ud-l')){const t=btn.textContent.trim();btn.innerHTML=`<span class="ud-l">${t}</span><span class="ud-ok">Nel carrello</span><svg class="ud-ring" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11"/></svg><svg class="ud-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7.5"/></svg>`}
  const at=(ms,f)=>setTimeout(f,ms);
  btn.classList.add('busy');
  at(220,()=>btn.classList.add('go'));
  at(820,()=>btn.classList.add('ok'));
  at(1150,()=>{btn.classList.remove('busy','go','ok');btn.classList.add('done')});
  at(1350,fatto);
  at(3200,()=>{btn.classList.remove('done');delete btn.dataset.busy});
}

/* ---- recensioni: il mazzo da sfogliare ---- */
function deck(root,lista){
  const cards=lista.map((r,i)=>{const f=document.createElement('figure');f.className='dk-c';f.innerHTML='<div class="dk-in"><blockquote></blockquote><figcaption></figcaption></div>';
    f.querySelector('blockquote').textContent='«'+r.t+'»';f.querySelector('figcaption').textContent=r.role;return f});
  const pila=root.querySelector('.dk-pile'),conta=root.querySelector('.dk-n');cards.forEach(c=>pila.appendChild(c));
  const n=cards.length,S=cards.map(()=>({x:0,vx:0,y:0,vy:0,s:1,vs:0,o:0,vo:0,tx:0,drag:false}));
  let order=cards.map((_,i)=>i),raf=0,last=0,acc=0,drag=null,visto=false;
  const target=k=>({y:k<4?-k*18:-54,s:1-Math.min(k,3)*.055,o:k<3?1-k*.14:0});
  const alto=()=>{pila.style.height=Math.max(...cards.map(c=>c.firstChild.scrollHeight))+'px'};
  const stato=()=>{order.forEach((i,k)=>{const c=cards[i];c.style.zIndex=n-k;c.dataset.k=Math.min(k,3);c.setAttribute('aria-hidden',k?'true':'false')});conta.textContent=(order[0]+1)+' di '+n};
  const spring=(s,key,v,t,k,d,h)=>{s[v]+=(k*(t-s[key])-d*s[v])*h;s[key]+=s[v]*h};
  const tick=now=>{raf=0;acc+=Math.min(.05,(now-last)/1000);last=now;let fermo=true;const h=1/120;
    while(acc>=h){acc-=h;order.forEach((i,k)=>{const s=S[i],t=target(k);
      if(!s.drag){spring(s,'x','vx',s.tx,170,s.tx?14:(k===0?20:20),h);spring(s,'y','vy',t.y,160,22,h)}
      spring(s,'s','vs',t.s,160,22,h);spring(s,'o','vo',t.o,120,22,h)})}
    order.forEach((i,k)=>{const s=S[i],t=target(k),c=cards[i];
      c.style.transform=`translate3d(${s.x}px,${s.y}px,0) rotate(${s.x*.045}deg) scale(${s.s})`;c.style.opacity=Math.max(0,Math.min(1,s.o));
      if(s.drag||Math.abs(s.x-s.tx)>.5||Math.abs(s.y-t.y)>.3||Math.abs(s.s-t.s)>.002||Math.abs(s.o-t.o)>.01)fermo=false});
    if(!fermo)raf=requestAnimationFrame(tick)};
  const wake=()=>{if(!raf){last=performance.now();acc=0;raf=requestAnimationFrame(tick)}};
  let girando=false;
  function avanti(dir){if(girando)return;girando=true;const i=order[0],s=S[i];s.tx=dir*620;s.vx=Math.max(Math.abs(s.vx),900)*dir;wake();
    setTimeout(()=>{order.push(order.shift());s.tx=0;stato();wake();girando=false},260)}
  function indietro(){if(girando)return;const i=order.pop(),s=S[i];order.unshift(i);s.x=-620;s.vx=0;s.y=0;s.o=1;s.s=1;stato();wake()}
  root.querySelector('[data-d="1"]').addEventListener('click',()=>avanti(1));
  root.querySelector('[data-d="-1"]').addEventListener('click',indietro);
  pila.addEventListener('pointerdown',e=>{if(girando)return;const i=order[0];drag={i,x:e.clientX,h:[[e.timeStamp,0]]};S[i].drag=true;pila.setPointerCapture(e.pointerId)});
  pila.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,s=S[drag.i];s.x=dx;s.vx=0;drag.h.push([e.timeStamp,dx]);if(drag.h.length>6)drag.h.shift();wake()});
  const su=()=>{if(!drag)return;const s=S[drag.i];s.drag=false;const a=drag.h[0],b=drag.h[drag.h.length-1],v=(b[1]-a[1])/Math.max(1,b[0]-a[0]);drag=null;
    if(Math.abs(s.x)>120||Math.abs(v)>.6&&Math.abs(s.x)>20)avanti(Math.sign(s.x||v));else{s.vx=v*1000;wake()}};
  pila.addEventListener('pointerup',su);pila.addEventListener('pointercancel',su);
  S.forEach((s,k)=>{const t=target(k);s.y=t.y;s.s=t.s;s.o=t.o});stato();alto();wake();
  new ResizeObserver(()=>alto()).observe(pila);document.fonts&&document.fonts.ready.then(alto);
}

window.UD={price,pill,addButton,deck,reveal};
addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('#stitle,.cmp h2,.faq_home_heading,.rev-kicker,.chi-b h2,.ft-cta h2').forEach(reveal);
});
})();
