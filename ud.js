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

/* galleria a pannelli: HorizonX «accordion-gallery», logica invariata */
const EASINGS = {
  linear: (t) => t,
  ease: (t) => 1 - (1 - t) ** 2,
  glide: (t) => 1 - (1 - t) ** 3,
  swift: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  spring: (t) => 1 + 2.39999 * (t - 1) ** 3 + 1.40001 * (t - 1) ** 2
};
const OVERSCAN = 0.219999;
const CAPTION_TRAVEL = 14;

function buildAccordionGallery(root, config) {
  if (!root) return null;
  const panels = [...root.querySelectorAll('.agl-panel')];
  if (!panels.length) return null;

  const medias = panels.map((panel) => panel.querySelector('.agl-media'));
  const bars = panels.map((panel) => panel.querySelector('.agl-bar'));
  const texts = panels.map((panel) => panel.querySelector('.agl-text'));
  const count = panels.length;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionPreference.matches;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const num = (value, fallback) =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  const now = () =>
    typeof performance === 'object' && performance ? performance.now() : Date.now();

  const normalize = (next = {}) => ({
    expandRatio: clamp(num(next.expandRatio, 0.520001), 0.200001, 0.899999),
    duration: clamp(num(next.duration, 0.600001), 0, 3),
    ease: Object.hasOwn(EASINGS, next.ease) ? next.ease : 'glide',
    parallax: clamp(num(next.parallax, 0.500001), 0, 1),
    tilt: clamp(num(next.tilt, 8), 0, 30),
    stagger: clamp(num(next.stagger, 0.0599999), 0, 0.600001),
    gap: clamp(num(next.gap, 10), 0, 64),
    trigger: next.trigger === 'click' ? 'click' : 'hover',
    orientation: next.orientation === 'vertical' ? 'vertical' : 'horizontal',
    grayscale: next.grayscale !== false,
    showLabels: next.showLabels !== false,
    dim: clamp(num(next.dim, 0.349999), 0, 1),
    defaultIndex: clamp(Math.round(num(next.defaultIndex, 2)), 0, count - 1),
    autoCycle: next.autoCycle === true,
    cycleDelay: clamp(num(next.cycleDelay, 1800), 600, 8000)
  });

  let cfg = normalize(config);
  let active = cfg.defaultIndex;
  let vertical = cfg.orientation === 'vertical';
  let mediaSize = 320;
  let cycleTimer = 0;

  const openness = panels.map((_, index) => (index === active ? 1 : 0));
  const origin = openness.slice();
  let startedAt = 0;
  let progress = 1;
  let frame = 0;

  const measure = () => {
    const rect = root.getBoundingClientRect();
    const total = vertical ? rect.height : rect.width;
    const usable = Math.max(total - cfg.gap * (count - 1), 120);
    mediaSize = Math.max(140, usable * cfg.expandRatio * (1 + OVERSCAN));
    root.style.setProperty('--agl-media-size', `${Math.round(mediaSize)}px`);
  };

  const draw = () => {
    const curve = EASINGS[cfg.ease] ?? EASINGS.glide;
    const closed = count > 1 ? (1 - cfg.expandRatio) / (count - 1) : 1;
    const span = cfg.expandRatio - closed;
    const slack = (mediaSize * OVERSCAN) / (2 * (1 + OVERSCAN));
    const offset = cfg.duration > 0 ? clamp(cfg.stagger / cfg.duration, 0, 0.900001) : 0;

    for (let index = 0; index < count; index += 1) {
      const panel = panels[index];
      const amount = openness[index];
      const isActive = index === active;

      panel.style.flexGrow = String(Math.max(closed + span * amount, 0));

      let lean = 0;
      for (let other = 0; other < count; other += 1) {
        const distance = index - other;
        if (distance !== 0) lean += (openness[other] * Math.sign(distance)) / Math.abs(distance);
      }

      const rotation = -cfg.tilt * lean;
      panel.style.transform = vertical
        ? `rotateX(${(-rotation).toFixed(3)}deg)`
        : `rotateY(${rotation.toFixed(3)}deg)`;
      panel.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      panel.classList.toggle('agl-panel--active', isActive);

      const media = medias[index];
      if (media) {
        const shift = (cfg.parallax * slack * lean).toFixed(2);
        media.style.transform = vertical
          ? `translate(-50%,-50%) translate3d(0,${shift}px,0)`
          : `translate(-50%,-50%) translate3d(${shift}px,0,0)`;
        media.style.setProperty('--agl-gray', String(cfg.grayscale ? 1 - amount : 0));
        media.style.setProperty('--agl-dim', String(cfg.dim * (1 - amount)));
      }

      const bar = bars[index];
      const text = texts[index];
      if (!bar || !text) continue;

      const staggered = (phase) => {
        if (phase <= 0 || progress >= 1) return amount;
        const shifted = clamp((progress - phase) / (1 - phase), 0, 1);
        return origin[index] + ((isActive ? 1 : 0) - origin[index]) * curve(shifted);
      };
      const barAmount = cfg.showLabels ? amount : 0;
      const textAmount = cfg.showLabels ? staggered(offset) : 0;

      bar.style.opacity = String(barAmount);
      bar.style.transform = `translateX(${(-CAPTION_TRAVEL * (1 - barAmount)).toFixed(2)}px)`;
      text.style.opacity = String(textAmount);
      text.style.transform = `translateX(${(-CAPTION_TRAVEL * (1 - textAmount)).toFixed(2)}px)`;
    }
  };

  let disposed = false;

  const tick = () => {
    if (disposed) return;
    frame = 0;
    const span = cfg.duration * 1000;
    progress = span > 0 ? clamp((now() - startedAt) / span, 0, 1) : 1;
    const curve = EASINGS[cfg.ease] ?? EASINGS.glide;
    const eased = curve(progress);
    for (let index = 0; index < count; index += 1) {
      const target = index === active ? 1 : 0;
      openness[index] = origin[index] + (target - origin[index]) * eased;
    }
    draw();
    if (progress < 1) frame = requestAnimationFrame(tick);
  };

  const stopFrames = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };

  const settle = (animate) => {
    stopFrames();
    for (let index = 0; index < count; index += 1) origin[index] = openness[index];

    if (!animate || reduced || cfg.duration <= 0) {
      for (let index = 0; index < count; index += 1) openness[index] = index === active ? 1 : 0;
      progress = 1;
      draw();
      return;
    }

    startedAt = now();
    progress = 0;
    frame = requestAnimationFrame(tick);
  };

  const setActive = (index, animate = true) => {
    if (disposed) return;
    const bounded = clamp(index, 0, count - 1);
    if (bounded === active) return;
    active = bounded;
    settle(animate);
  };

  const stopCycle = () => {
    if (cycleTimer) window.clearInterval(cycleTimer);
    cycleTimer = 0;
  };

  const syncCycle = () => {
    stopCycle();
    if (!cfg.autoCycle || reduced || count < 2) return;
    cycleTimer = window.setInterval(() => setActive((active + 1) % count), cfg.cycleDelay);
  };

  const onEnter = (index) => () => {
    if (cfg.trigger === 'hover') setActive(index);
  };
  const onFocus = (index) => () => setActive(index);
  const onClick = (index) => () => setActive(index);
  const onKeyDown = (index) => (event) => {
    const forward = vertical ? 'ArrowDown' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : 'ArrowLeft';
    let target = null;
    if (event.key === forward) target = (index + 1) % count;
    else if (event.key === back) target = (index - 1 + count) % count;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = count - 1;
    if (target === null) return;
    event.preventDefault();
    setActive(target);
    panels[target].focus();
  };

  const listeners = panels.map((panel, index) => {
    const entry = {
      panel,
      enter: onEnter(index),
      focus: onFocus(index),
      click: onClick(index),
      keydown: onKeyDown(index)
    };
    panel.addEventListener('pointerenter', entry.enter);
    panel.addEventListener('focus', entry.focus);
    panel.addEventListener('click', entry.click);
    panel.addEventListener('keydown', entry.keydown);
    return entry;
  });

  const onMotionPreference = (event) => {
    reduced = event.matches;
    syncCycle();
    settle(false);
  };
  motionPreference.addEventListener('change', onMotionPreference);

  const observer =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          measure();
          draw();
        })
      : null;
  observer?.observe(root);

  measure();
  settle(false);
  syncCycle();

  return {
    setConfig(next) {
      cfg = normalize(next);
      vertical = cfg.orientation === 'vertical';
      root.dataset.orientation = cfg.orientation;
      measure();
      active = clamp(active, 0, count - 1);
      settle(false);
      syncCycle();
    },
    setActive(index) {
      setActive(index);
    },
    destroy() {
      disposed = true;
      stopCycle();
      stopFrames();
      observer?.disconnect();
      motionPreference.removeEventListener('change', onMotionPreference);
      for (const entry of listeners) {
        entry.panel.removeEventListener('pointerenter', entry.enter);
        entry.panel.removeEventListener('focus', entry.focus);
        entry.panel.removeEventListener('click', entry.click);
        entry.panel.removeEventListener('keydown', entry.keydown);
      }
    }
  };
}

window.UD={price,pill,addButton,deck,reveal,accordion:buildAccordionGallery};
addEventListener('DOMContentLoaded',()=>{
  /* sezioni che si animano quando entrano in schermo */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.3});
  document.querySelectorAll('[data-io]').forEach(el=>io.observe(el));
  document.querySelectorAll('#stitle,.cmp h2,.faq_home_heading,.rev-kicker,.chi-b h2,.ft-cta h2,.neg h2,.pasi h2').forEach(reveal);
});
})();
