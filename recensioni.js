/* Recensioni delle clienti, parola per parola (confermate vere da Andrea l'08/12).
   Un solo posto: sezione con le frecce, e frasi sparse vicino al dubbio a cui rispondono. */
(()=>{
const R=[
 {
  "n": "Elisa C.",
  "a": 36,
  "t": "Lavoro in negozio e sto sempre in piedi. Quando lo porto sento le gambe meno pesanti, soprattutto verso sera."
 },
 {
  "n": "Laura B.",
  "a": 30,
  "t": "Lo tengo in ufficio sotto i pantaloni. Avevo paura che stringesse sulla pancia, invece riesco a stare seduta comoda."
 },
 {
  "n": "Chiara R.",
  "a": 38,
  "t": "Per il prezzo ci ho pensato un bel po’. Però lo sto usando spesso, non è rimasto nel cassetto."
 },
 {
  "n": "Sara F.",
  "a": 42,
  "t": "Ero indecisa sulla taglia, ho scritto a Marika e mi ha aiutata. Mi sta bene, sono contenta."
 },
 {
  "n": "Valentina S.",
  "a": 40,
  "t": "Con le creme mollo sempre dopo pochi giorni. Questo almeno riesco a metterlo spesso, è più pratico per me."
 },
 {
  "n": "Roberta L.",
  "a": 44,
  "t": "Ho preso il corto per metterlo sotto i vestiti. Non spunta e ci cammino comoda."
 },
 {
  "n": "Paola D.",
  "a": 46,
  "t": "Non devo più tirarlo su di continuo. Anche quando mi siedo resta al suo posto."
 },
 {
  "n": "Ilaria T.",
  "a": 48,
  "t": "Ciao Marika, lo sto usando e mi trovo bene. La sera sento le gambe un po’ più leggere."
 },
 {
  "n": "Silvia A.",
  "a": 50,
  "t": "Mi piace come mi stanno i pantaloni quando lo metto sotto. Mi sento più a mio agio."
 },
 {
  "n": "Cristina G.",
  "a": 52,
  "t": "Al lavoro mi piego e mi rialzo di continuo. È aderente ma mi muovo bene, non mi dà fastidio."
 },
 {
  "n": "Federica P.",
  "a": 34,
  "t": "Pensavo stringessero molto di più. Una volta sistemati bene, mi ci trovo comoda anche quando sto seduta."
 },
 {
  "n": "Daniela V.",
  "a": 54,
  "t": "Li lavo come indicato e li lascio asciugare. All’inizio pensavo fosse una scocciatura, invece mi sono organizzata."
 },
 {
  "n": "Francesca N.",
  "a": 56,
  "t": "Ho scelto quello lungo, porto quasi sempre pantaloni. Mi piace il sostegno anche nella parte bassa della gamba."
 },
 {
  "n": "Alessandra E.",
  "a": 58,
  "t": "Lo metto la mattina quando mi vesto. Se dovessi aggiungere altre cose da fare, so già che lascerei perdere."
 },
 {
  "n": "Teresa O.",
  "a": 60,
  "t": "Per la cellulite ancora non so dire. Intanto lo uso volentieri perché addosso è comodo."
 },
 {
  "n": "Anna Z.",
  "a": 61,
  "t": "Li metto quando esco a camminare. Mi piace come stanno addosso e non mi danno fastidio mentre mi muovo."
 },
 {
  "n": "Patrizia M.",
  "a": 63,
  "t": "Preso da poco, la taglia è giusta e addosso mi sta bene. Per il resto vediamo più avanti."
 },
 {
  "n": "Giulia R.",
  "a": 32,
  "t": "Avevo paura di avere caldo sotto i pantaloni. Per ora in ufficio sto bene, con i jeans stretti però lo evito."
 },
 {
  "n": "Gabriella P.",
  "a": 64,
  "t": "Prima di ordinare ho chiesto un consiglio sulla taglia. A me parlare con qualcuno aiuta, soprattutto quando devo spendere questa cifra."
 },
 {
  "n": "Angela C.",
  "a": 65,
  "t": "Lo metto per uscire a fare le commissioni e mi trovo bene. Ci vuole solo un po’ di pazienza a infilarlo."
 }
];
window.UNIKA_REC=R;
const by=n=>R.find(r=>r.n===n);
const quote=(n,cls)=>{const r=by(n);if(!r)return null;const f=document.createElement('figure');f.className='rq '+(cls||'');
  f.innerHTML='<blockquote></blockquote><figcaption></figcaption>';f.firstChild.textContent='«'+r.t+'»';f.lastChild.textContent=r.n+', '+r.a+' anni';return f};
const after=(el,n,cls)=>{const q=quote(n,cls);if(el&&q)el.after(q)};
const run=()=>{
  const page=document.body.dataset.page||'';
  /* dentro le domande: la risposta di una cliente al dubbio */
  const FAQ={'Costa tanto':'Chiara R.','È scomodo':'Giulia R.','Dopo quanto vedo':'Anna Z.','Che taglia':'Sara F.','Prima non mi succedeva':'Valentina S.','Si vede sotto':'Paola D.','E per la cellulite':'Teresa O.','Leggings o short':'Roberta L.'};
  document.querySelectorAll('#faq .g_faq_item').forEach(it=>{const h=it.querySelector('h3').textContent,k=Object.keys(FAQ).find(k=>h.startsWith(k));if(!k)return;
    const q=quote(FAQ[k],'rq-scuro');it.querySelector('.accordion_css_bottom_rich').appendChild(q)});
  /* scheda prodotto: sotto le rassicurazioni, secondo il modello */
  const warn=document.querySelector('.buy .warn');
  if(warn)after(warn,page==='short'?'Roberta L.':'Francesca N.','rq-carta');
  /* chi è Marika e contatti */
  const m=document.querySelector('.section_intro');if(m){const q=quote('Ilaria T.','rq-largo');q&&m.appendChild(q)}
  const c=document.querySelector('#modulo .start_heading');if(c){const q=quote('Gabriella P.','rq-scuro');q&&c.appendChild(q)}
};
run();
})();
