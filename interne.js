/* Pagine interne Unika — motore comune, senza librerie.
   1. testata OVRA: nav che entrano in dissolvenza (550 ms, cubic-bezier(.25,.6,.3,1), come index.html)
   2. cambio di fondo (Tom Carder, data-animate-theme-to: start "top center" → end "bottom center")
   3. righe da maschera (Tom Carder data-text-anim: titoli yPercent 110→0, 0,6 s, ritardo 0,2 s, 50 ms tra le righe;
      paragrafi 1 s, 100 ms tra le righe; parte quando la cima entra nello schermo)
   4. parole da maschera (Josue Alvarado data-words: .9 s ease-out, 45 ms tra le parole, rootMargin 0 0 -12% 0) */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* 1 · testata */
$$('.hb .anim-hide').forEach(el=>{
  if(RM){el.style.opacity=1;return}
  el.animate([{opacity:0},{opacity:1}],{duration:550,delay:120,easing:'cubic-bezier(.25,.6,.3,1)',fill:'forwards'});
});

/* 2 · cambio di fondo */
const wrap=document.querySelector('.page_wrap');
const themed=$$('[data-animate-theme-to]');
function theme(){
  if(!wrap)return;const c=innerHeight/2;let t=null;
  themed.forEach(s=>{const r=s.getBoundingClientRect();if(r.top<=c&&r.bottom>c)t=s.dataset.animateThemeTo});
  if(t&&wrap.dataset.theme!==t)wrap.dataset.theme=t;
}
addEventListener('scroll',theme,{passive:true});addEventListener('resize',theme);theme();

/* 3 · righe da maschera */
const E='cubic-bezier(.31,.75,.22,1)';
function splitLines(el){
  if(el._words){
    /* già diviso: si tolgono solo le righe, le parole (e gli elementi tenuti) restano gli stessi nodi */
    $$('.ln',el).forEach(ln=>{const inn=ln.firstElementChild;ln.replaceWith(...inn.childNodes,' ')});
  }else{
  /* avvolge ogni parola dei nodi di testo, lascia intatti gli elementi segnati data-keep */
  /* il testo dentro <b>, <i>, <a>… diventa una copia dell'elemento per ogni parola, così lo stile resta */
  const walk=(n,tpl)=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const f=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.append(' ');return}const s=tpl?tpl.cloneNode(false):document.createElement('span');s.classList.add('_w');s.textContent=p;f.append(s)});c.replaceWith(f)}
    else if(c.nodeType===1&&!c.matches('[data-keep]'))walk(c,c)})};
  walk(el,null);}
  const ws=$$('._w,[data-keep]',el).filter(w=>!w.parentElement.closest('[data-keep]'));
  const rows=[];let top=null;
  ws.forEach(w=>{const t=Math.round(w.getBoundingClientRect().top+scrollY);if(top===null||Math.abs(t-top)>4){rows.push([]);top=t}rows[rows.length-1].push(w)});
  /* ricostruisce: una riga = .ln > span */
  el._words=true;
  const keepTop=w=>{let n=w;while(n.parentElement!==el)n=n.parentElement;return n};
  const frag=document.createDocumentFragment();
  rows.forEach(r=>{const ln=document.createElement('span');ln.className='ln';const inn=document.createElement('span');ln.append(inn);
    r.forEach((w,i)=>{inn.append(w.matches('[data-keep]')?w:w);if(i<r.length-1)inn.append(' ')});frag.append(ln)});
  el.innerHTML='';el.append(frag);
  return $$('.ln>span',el);
}
const groups=$$('[data-lines]').map(el=>({el,kind:el.dataset.lines,done:false,inner:[]}));
function prep(){groups.forEach(g=>{
  if(g.el.dataset.split==='no'){g.inner=$$('.ln>span',g.el)}else{g.inner=splitLines(g.el)}
  if(!RM&&!g.done)g.inner.forEach(s=>s.style.transform='translateY(110%)')})}
function play(g){if(g.done)return;g.done=true;if(RM)return;
  const p=g.kind==='p',dur=p?1000:600,st=p?100:50;
  g.inner.forEach((s,i)=>s.animate([{transform:'translateY(110%)'},{transform:'translateY(0)'}],{duration:dur,delay:200+i*st,easing:E,fill:'forwards'}).finished.then(()=>{s.style.transform='none'}))}
function check(){groups.forEach(g=>{if(g.done)return;const r=g.el.getBoundingClientRect();if(r.top<innerHeight-40&&r.bottom>0)play(g)})}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{prep();check();addEventListener('scroll',check,{passive:true})});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{groups.forEach(g=>{if(g.el.dataset.split!=='no')g.inner=splitLines(g.el);if(!g.done&&!RM)g.inner.forEach(s=>s.style.transform='translateY(110%)')})},150)});

/* 4 · parole da maschera (data-words) */
$$('[data-words]').forEach(s=>$$('.w',s).forEach((w,i)=>w.style.setProperty('--i',String(i))));
const ul=$$('[data-reveal],[data-words]');
if(RM||!('IntersectionObserver' in window))ul.forEach(s=>s.classList.add('is-visible'));
else{const io=new IntersectionObserver(es=>es.forEach(t=>{if(t.isIntersecting){t.target.classList.add('is-visible');io.unobserve(t.target)}}),{rootMargin:'0px 0px -12% 0px'});ul.forEach(e=>io.observe(e))}

window.UNIKA={RM};
})();
