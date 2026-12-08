/* Testata fissa + menu a tutto schermo (Osmo Vault «Bold Full Screen Navigation», stesso interruttore data-navigation-status) */
(()=>{
const page=document.body.dataset.page||'';
const cur=k=>page===k?' aria-current="page"':'';
const LINKS=[['home','index.html','Home'],['leggings','prodotto.html','Leggings'],['short','prodotto.html?p=short','Short'],['come','index.html#spiega','Come funziona'],['marika','marika.html','Chi è Marika'],['contatti','contatti.html','Contatti']];
const WA='https://wa.me/393356068028';
const bag='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 5.5h10l-1 9H4z"/><path d="M5.6 5.5V4.6a2.4 2.4 0 0 1 4.8 0v.9"/></svg>';
const burger=cls=>`<button class="${cls}" type="button" data-navigation-toggle="toggle" aria-label="Apri il menu" aria-expanded="false" aria-controls="um"><i></i><i></i><i></i></button>`;
const bar=document.createElement('header');bar.className='ub';
bar.innerHTML=`<a class="ub-logo" href="index.html" aria-label="Unika by Marika, torna alla home"><img src="img/wordmark.svg" alt="Unika by Marika"></a>
<nav class="ub-nav" aria-label="Principale">${LINKS.slice(1).map(l=>`<a href="${l[1]}"${cur(l[0])}>${l[2]}</a>`).join('')}</nav>
<div class="ub-act"><a class="ub-wa" href="${WA}">Scrivi a Marika</a><a class="ub-ic" href="#carrello" data-cart-open aria-label="Apri il carrello">${bag}</a></div>${burger('ub-ic ub-burger')}`;
const menu=document.createElement('div');menu.className='um';menu.id='um';menu.setAttribute('data-navigation-status','not-active');
menu.innerHTML=`<nav class="um-tile" aria-label="Menu"><button class="um-x" type="button" data-navigation-toggle="close" aria-label="Chiudi il menu"><i></i><i></i></button>
<ul>${LINKS.map(l=>`<li><a href="${l[1]}"${cur(l[0])}>${l[2]}</a></li>`).join('')}</ul>
<div class="um-foot"><a href="${WA}">Scrivi a Marika su WhatsApp</a>Spedizione gratuita in Italia · Reso entro 14 giorni</div></nav>`;
document.body.prepend(bar,menu);
/* nella testata a tacca (hero e pagine interne) sul telefono compare il tasto del menu */
document.querySelectorAll('.nav-l').forEach(n=>{n.insertAdjacentHTML('afterbegin',burger('um-open'))});
let last=null;
const set=on=>{menu.setAttribute('data-navigation-status',on?'active':'not-active');document.documentElement.style.overflow=on?'hidden':'';
  document.querySelectorAll('[aria-controls="um"]').forEach(b=>b.setAttribute('aria-expanded',String(on)));
  if(on){last=document.activeElement;setTimeout(()=>menu.querySelector('.um-x').focus(),60)}else if(last){last.focus()}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-navigation-toggle]');
  if(t){e.preventDefault();set(t.dataset.navigationToggle==='toggle'&&menu.dataset.navigationStatus!=='active');return}
  if(e.target.closest('.um li a'))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.dataset.navigationStatus==='active')set(false)});
const hasHero=document.querySelector('.hero,.hb');
const onScroll=()=>bar.classList.toggle('on',!hasHero||scrollY>120);
addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
