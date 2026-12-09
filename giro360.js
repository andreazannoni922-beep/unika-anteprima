/* =====================================================================
   GIRO 360 — un solo visore per tutto il sito (movimento di Spin Product:
   trascinamento, inerzia, giro lento quando nessuno tocca).
   Il giro è un video 1080×1920, 360 fotogrammi a velocità costante:
   da solo lo riproduce il telefono (fluido, 30 al secondo), col dito
   si scorre avanti e indietro. Fino al caricamento si vede la foto.
   ===================================================================== */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const asset=(name,ext)=>window.UK_ASSET
  ? `${window.UK_ASSET}uk-giro-${name}.${ext}`
  : ext==='mp4' ? `video/giro-${name}.mp4` : `img/360/${name}.webp`;

/* il video scaricato per intero (una volta sola per pagina): così il dito non aspetta la rete */
const CLIPS={};
const clip=name=>CLIPS[name]||(CLIPS[name]=fetch(asset(name,'mp4'))
  .then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'video/mp4'})))
  .catch(()=>asset(name,'mp4')));

class Giro{
  /* el: contenitore; opts: {name, auto (0 = fermo), drag, contain, py, onFirst, onDrag, onTick, label} */
  constructor(el,o={}){
    this.el=el;this.o=Object.assign({auto:1,drag:true},o);this._a=0;this.vel=0;this.dragging=null;this.tween=null;this.idle=1.5;this.visible=false;this.raf=0;this.ready=false;this.playing=false;
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    const v=this.v=document.createElement('video');
    v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.disablePictureInPicture=true;
    v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
    v.setAttribute('role','img');v.setAttribute('aria-label',this.o.label||'Prodotto a 360 gradi, trascina per girarlo');
    v.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;object-fit:cover;object-position:50% ${(this.o.py??.45)*100}%`;
    el.appendChild(v);
    v.addEventListener('seeked',()=>{if(this.want!=null&&Math.abs(this.want-v.currentTime)>1/45)v.currentTime=this.want;else this.want=null});
    this.poster(this.o.name);
    new IntersectionObserver(es=>{this.visible=es[0].isIntersecting;if(this.visible){this.load(this.o.name);this.wake()}else this.stop()},{rootMargin:'200px 0px'}).observe(el);
    if(this.o.contain)new ResizeObserver(()=>this.fit()).observe(el);
    if(this.o.drag)this.bind();
  }
  /* la foto del primo fotogramma, e il colore del fondale per prolungarlo attorno */
  poster(name){const im=new Image();im.onload=()=>{if(this.o.name!==name)return;
      /* colore del bordo sinistro a varie altezze: il fondale attorno al video continua identico */
      try{const c=document.createElement('canvas');c.width=1;c.height=9;const x=c.getContext('2d');x.drawImage(im,6,0,30,im.naturalHeight,0,0,1,9);
        const d=x.getImageData(0,0,1,9).data;this.stops=[...Array(9)].map((_,i)=>`rgb(${d[i*4]},${d[i*4+1]},${d[i*4+2]})`);this.bg=this.stops[0]}catch(e){}
      this.fit();
      if(!this.first){this.first=true;this.o.onFirst&&this.o.onFirst()}};
    im.src=asset(name,'webp');this.v.poster=asset(name,'webp')}
  /* figura intera sopra i comandi (nel fotogramma va da 8% a 98%) */
  fit(){if(!this.o.contain)return;const W=this.el.clientWidth,H=this.el.clientHeight;if(!W||!H)return;
    const s=Math.min(W/(1080*.62),(H-100)/(1920*.9)),w=1080*s,h=1920*s,top=12-h*.075,st=this.v.style;
    st.inset='auto';st.left=(W-w)/2+'px';st.top=top+'px';st.width=w+'px';st.height=h+'px';
    const m=w<W?'linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)':'none';st.webkitMaskImage=m;st.maskImage=m;
    if(this.stops)this.el.style.background=`linear-gradient(180deg,${this.stops.map((c,i)=>`${c} ${Math.round(top+h*(i+.5)/9)}px`).join(',')})`}
  load(name){if(!name||this.loaded===name)return;this.loaded=name;this.ready=false;const v=this.v;
    clip(name).then(src=>{if(this.loaded!==name)return;
      v.onloadeddata=()=>{if(this.loaded!==name)return;this.ready=true;this.dur=v.duration;this.seek(this._a);this.wake();this.unsnap();if(this.o.alt&&!this.pre){this.pre=1;setTimeout(()=>clip(this.o.alt),1500)}};
      v.src=src;v.load()})}
  /* passaggio leggings <-> short: l'ultimo fotogramma resta a schermo e si dissolve sul nuovo */
  snap(){const v=this.v;try{if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0,c.width,c.height);
      const cs=getComputedStyle(v);c.style.cssText=v.style.cssText+';opacity:1;transition:opacity .45s ease;z-index:1;transform:'+cs.transform+';transform-origin:'+cs.transformOrigin;c.setAttribute('aria-hidden','true');
      if(this.sn)this.sn.remove();v.after(c);this.sn=c}catch(e){}}
  unsnap(){const c=this.sn;if(!c)return;this.sn=null;setTimeout(()=>{c.style.opacity='0';setTimeout(()=>c.remove(),520)},160)}
  use(name){if(name===this.o.name)return;this.snap();this.stop();this.o.name=name;this._a=0;this.vel=0;this.tween=null;this.idle=1.5;this.ready=false;this.loaded=null;
    this.v.removeAttribute('src');this.poster(name);this.v.load();if(this.visible){this.load(name);this.wake()}}
  /* angolo in giri (0..1 = un giro) */
  get ang(){return this.playing&&this.dur?this.v.currentTime/this.dur:this._a}
  set ang(x){this.stop();this._a=x;this.seek(x)}
  get moving(){return this.playing||!!this.dragging||!!this.tween||Math.abs(this.vel)>.02}
  seek(a){if(!this.ready)return;const t=(((a%1)+1)%1)*this.dur;this.want=t;if(!this.v.seeking)this.v.currentTime=t}
  play(){if(this.playing||this.blocked||!this.ready)return;this.playing=true;this.want=null;
    const p=this.v.play();p&&p.catch(e=>{this.playing=false;if(e.name==='NotAllowedError')this.blocked=true})}
  stop(){if(!this.playing)return;this._a=this.v.currentTime/this.dur;this.playing=false;this.v.pause()}
  bind(){const el=this.el;el.style.touchAction='pan-y';el.style.cursor='grab';
    el.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;this.stop();this.vel=0;this.tween=null;
      /* iPhone in risparmio energetico: il primo tocco sblocca il video */
      if(this.blocked&&this.ready){const p=this.v.play();p&&p.then(()=>{this.v.pause();this.seek(this._a)}).catch(()=>{})}
      this.dragging={x:e.clientX,t:performance.now(),v:0};el.style.cursor='grabbing';el.setPointerCapture(e.pointerId);this.o.onDrag&&this.o.onDrag();this.wake()});
    el.addEventListener('pointermove',e=>{const d=this.dragging;if(!d)return;const now=performance.now(),k=-(e.clientX-d.x)/(el.getBoundingClientRect().width*1.4);
      this._a+=k;d.v=k/Math.max(8,now-d.t)*1000*.6+d.v*.4;d.x=e.clientX;d.t=now;this.seek(this._a);this.wake()});
    const up=()=>{if(!this.dragging)return;const d=this.dragging;this.vel=performance.now()-d.t>90?0:Math.max(-1.4,Math.min(1.4,d.v));this.dragging=null;el.style.cursor='grab';this.idle=0;this.wake()};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
  /* un quarto di giro con le frecce */
  turn(q){this.stop();const from=this._a,to=Math.round(from*4+q)/4;this.vel=0;this.idle=0;this.tween={from,to,t0:performance.now()};this.wake()}
  wake(){if(this.raf)return;this.last=performance.now();this.raf=requestAnimationFrame(t=>this.tick(t))}
  tick(now){this.raf=0;if(!this.visible)return;const dt=Math.min(.05,Math.max(0,(now-this.last)/1000));this.last=now;
    if(this.tween){const k=Math.min(1,Math.max(0,now-this.tween.t0)/900),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;this._a=this.tween.from+(this.tween.to-this.tween.from)*e;this.seek(this._a);if(k>=1){this.tween=null;this.idle=0}}
    else if(!this.dragging&&!this.playing){
      if(Math.abs(this.vel)>.03){this._a+=this.vel*dt;this.vel*=Math.pow(.08,dt);this.seek(this._a);this.idle=0}
      else{this.vel=0;this.idle+=dt;if(this.idle>2.5&&this.o.auto&&!RM&&!document.hidden)this.play()}}
    this.o.onTick&&this.o.onTick(this);
    this.raf=requestAnimationFrame(t=>this.tick(t))}
}
window.Giro360=Giro;
})();
