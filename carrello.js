/* =====================================================================
   CARRELLO UNIKA — logica del Cart Drawer di HorizonX (CartDrawer.tsx) senza React:
   righe con quantità 1–10, rimozione con «Annulla», subtotale, bottone al checkout,
   focus che torna dove era, Esc per chiudere. In più: memoria nel browser
   (localStorage), proposta dell'altro capo, data di consegna stimata.
   Su Shopify lo stesso lavoro lo fa /cart/add.js + /cart.js del tema Horizon.
   ===================================================================== */
(()=>{
const KEY='unika-cart-v1';
const P={leggings:{name:'Leggings drenante',sub:'Dalla vita a metà polpaccio',price:199,img:'img/thumb-leggings.jpg'},
         short:{name:'Short drenante',sub:'Dalla vita a metà coscia',price:180,img:'img/thumb-short.jpg'}};
const SIZES=['S/M','L/XL','XXL/XXXL'];
/* taglie esaurite (su Shopify arrivano dalle varianti) */
const OFF=window.UNIKA_SHOP?Object.fromEntries(Object.entries(window.UNIKA_SHOP.variants).map(([k,v])=>[k,SIZES.filter(s=>!v[s]||!v[s].available)])):{leggings:[],short:['L/XL','XXL/XXXL']};
const eur=n=>n.toLocaleString('it-IT',{style:'currency',currency:'EUR',minimumFractionDigits:n%1?2:0});
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
let items=load().filter(i=>P[i.id]&&SIZES.includes(i.size)&&i.qty>0),removed=null,lastFocus=null;
const save=()=>{localStorage.setItem(KEY,JSON.stringify(items));paint();badges()};
const count=()=>items.reduce((s,i)=>s+i.qty,0);
const subtotal=()=>items.reduce((s,i)=>s+P[i.id].price*i.qty,0);
/* consegna: 3–5 giorni lavorativi da oggi (spedizione entro il giorno dopo) */
/* festivi italiani (fissi + lunedì dell'Angelo): il corriere non consegna */
const FESTE=['1-1','1-6','4-25','5-1','6-2','8-15','11-1','12-8','12-25','12-26'];
function festivo(d){if(FESTE.includes((d.getMonth()+1)+'-'+d.getDate()))return true;
  const y=d.getFullYear(),a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,m=(a+11*h+22*l)/451|0,
    p=new Date(y,((h+l-7*m+114)/31|0)-1,((h+l-7*m+114)%31)+2);return d.getMonth()===p.getMonth()&&d.getDate()===p.getDate()}
function delivery(){const add=n=>{const d=new Date();let k=0;while(k<n){d.setDate(d.getDate()+1);const w=d.getDay();if(w&&w<6&&!festivo(d))k++}return d};
  const f=d=>d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric'}),a=add(3),b=add(5);
  return `${f(a)} e ${f(b)} ${b.toLocaleDateString('it-IT',{month:'long'})}`}
const I={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  minus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  plus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4.5 8h15l-1.2 12.5H5.7z"/><path d="M8.5 8V6.8a3.5 3.5 0 0 1 7 0V8"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3Z"/></svg>'};
const root=document.createElement('div');root.className='uc';root.innerHTML=`
<div class="uc-veil" data-close></div>
<aside class="uc-sheet" role="dialog" aria-modal="true" aria-labelledby="ucTitle" tabindex="-1">
  <div class="uc-head"><h2 id="ucTitle">Il tuo carrello <span id="ucN"></span></h2><button class="uc-x" data-close aria-label="Chiudi il carrello">${I.x}</button></div>
  <div class="uc-body" id="ucBody"></div>
  <div class="uc-foot"><div class="uc-sub"><span>Subtotale</span><span id="ucSub"></span></div>
    <p class="uc-note">IVA inclusa. Spedizione gratuita in Italia. Paghi con carta, PayPal, Apple Pay o Google Pay.</p>
    <p class="uc-note">Non indicato in caso di trombosi, diabete, insufficienza venosa o in gravidanza.</p>
    <a class="uc-go" id="ucGo" href="prodotto.html">Vai al pagamento ${I.arrow}</a>
    <div class="uc-trust"><span>${I.back}Reso entro 14 giorni</span><span>${I.chat}<a href="https://wa.me/393356068028" style="color:inherit">Dubbi? Scrivi a Marika</a></span></div></div>
</aside>`;
const toast=document.createElement('div');toast.className='uc-toast';toast.setAttribute('role','status');
document.addEventListener('DOMContentLoaded',()=>{document.body.append(root,toast);wireTriggers();paint();badges()});
const $=s=>root.querySelector(s);
function paint(){const body=$('#ucBody');if(!body)return;const n=count();$('#ucN').textContent=`(${n})`;$('#ucSub').textContent=eur(subtotal());$('#ucGo').href=items.length?'https://unikabymarika.it/cart/'+items.map(i=>({leggings:{'S/M':57317208588672,'L/XL':57317208621440,'XXL/XXXL':57317208654208},short:{'S/M':57317200658816}})[i.id][i.size]+':'+i.qty).join(','):'prodotto.html';$('#ucGo').setAttribute('aria-disabled',String(!items.length));
  let h='';
  if(items.length)h+=`<div class="uc-ship" role="status">${I.truck.replace('<svg','<svg style="width:18px;height:18px;vertical-align:-4px;margin-right:6px"')}<b>Spedizione gratuita inclusa.</b> Se ordini oggi arriva tra ${delivery()}.<div class="bar"></div></div>`;
  h+=`<ul class="uc-list">${items.map((it,k)=>{const p=P[it.id];return `<li class="uc-item"><div class="uc-thumb" style="background-image:url('${p.img}')"></div><div class="uc-info">
    <div class="uc-top"><div><h3>${p.name}</h3><p>Taglia ${it.size}</p></div><button class="uc-rm" data-rm="${k}" aria-label="Rimuovi ${p.name} ${it.size}">${I.x.replace('<svg','<svg width="16" height="16"')}</button></div>
    <div class="uc-row"><div class="uc-qty"><button data-dec="${k}" aria-label="Togli uno" ${it.qty===1?'disabled':''}>${I.minus}</button><span aria-label="Quantità">${it.qty}</span><button data-inc="${k}" aria-label="Aggiungi uno" ${it.qty>=10?'disabled':''}>${I.plus}</button></div><span class="uc-price">${eur(p.price*it.qty)}</span></div></div></li>`}).join('')}</ul>`;
  if(!items.length)h+=`<div class="uc-empty">${I.bag}<h3>Il carrello è vuoto</h3><p>Scegli il leggings o lo short: la spedizione è gratuita.</p><a class="uc-btn-o" href="prodotto.html" style="display:inline-grid;place-items:center;text-decoration:none">Scegli il tuo Unika</a></div>`;
  if(removed)h+=`<div class="uc-undo"><span role="status">${P[removed.item.id].name} ${removed.item.size} rimosso.</span><button class="uc-btn-o" data-undo>Annulla</button></div>`;
  const other=items.length&&['leggings','short'].find(id=>!items.some(i=>i.id===id));
  if(other){const p=P[other];h+=`<div class="uc-cross"><h4>${other==='short'?'Per cosce e glutei, più fresco: lo short':'Anche per i polpacci: il leggings'}</h4><div class="uc-card"><div class="uc-thumb" style="background-image:url('${p.img}')"></div><div><b>${p.name}</b><span>${p.sub} · ${eur(p.price)}</span><br><select aria-label="Taglia ${p.name}" id="ucXs">${SIZES.filter(s=>!OFF[other].includes(s)).map(s=>`<option>${s}</option>`).join('')}</select></div><button class="uc-btn-o" data-xadd="${other}">Aggiungi</button></div></div>`}
  body.innerHTML=h}
root.addEventListener('click',e=>{const t=e.target.closest('button,[data-close]');if(!t)return;
  if(t.hasAttribute('data-close'))return close();
  if(t.dataset.inc){items[+t.dataset.inc].qty++;save()}
  else if(t.dataset.dec){items[+t.dataset.dec].qty--;save()}
  else if(t.dataset.rm){const k=+t.dataset.rm;removed={item:items[k],index:k};items.splice(k,1);save();root.querySelector('[data-undo]')?.focus()}
  else if(t.hasAttribute('data-undo')){if(!items.some(i=>i.id===removed.item.id&&i.size===removed.item.size))items.splice(removed.index,0,removed.item);removed=null;save();$('.uc-x').focus()}
  else if(t.dataset.xadd){add(t.dataset.xadd,$('#ucXs').value,{open:true})}});
root.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const f=[...root.querySelectorAll('.uc-sheet button,.uc-sheet a,.uc-sheet select')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
function open(){lastFocus=document.activeElement;removed=null;paint();root.classList.add('open');document.body.classList.add('uc-lock');setTimeout(()=>$('.uc-x').focus(),40)}
function close(){root.classList.remove('open');document.body.classList.remove('uc-lock');lastFocus&&lastFocus.focus&&lastFocus.focus()}
function add(id,size,o={}){if(!P[id]||!SIZES.includes(size)||OFF[id].includes(size))return;const ex=items.find(i=>i.id===id&&i.size===size);if(ex)ex.qty=Math.min(10,ex.qty+1);else items.push({id,size,qty:1});removed=null;save();
  if(o.open)open();else{toast.textContent=`${P[id].name} ${size} nel carrello`;toast.classList.add('on');clearTimeout(add.t);add.t=setTimeout(()=>toast.classList.remove('on'),1800)}}
function badges(){document.querySelectorAll('[data-cart]').forEach(el=>{let b=el.querySelector('.uc-badge');if(!b){b=document.createElement('span');b.className='uc-badge';el.style.position=el.style.position||'relative';el.appendChild(b)}const n=count();b.textContent=n;b.hidden=!n});
  const c=document.getElementById('count');if(c)c.textContent=count()}
function wireTriggers(){document.querySelectorAll('.lock,#bag,[data-cart-open]').forEach(el=>{el.setAttribute('data-cart','');el.setAttribute('aria-haspopup','dialog');el.addEventListener('click',e=>{e.preventDefault();open()})});badges()}
window.UnikaCart={OFF,add,open,close,items:()=>items.map(i=>({...i,...P[i.id]})),clear(){items=[];save()},P,eur,delivery};
})();
