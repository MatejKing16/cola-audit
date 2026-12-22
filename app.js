'use strict';
const names = ['Coca-Cola','Coca-Cola Zero','Pepsi','Pepsi Zero','Kofola','Cola z Lidlu'];
const letters = 'ABCDEF', key='cola.audit26.v1';
const metrics=['Celková chuť','Sladkost','Perlivost'];
const fresh=()=>({page:'home',order:names.map((_,i)=>i),person:'Táta',i:0,
  data:names.map(()=>({guess:-1,r:[5,5,5]}))});
let s=fresh();
try {
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved && saved.data.length===6 && saved.order.length===6) s=saved;
} catch {}
const main=document.querySelector('main');
const restart=document.getElementById('restart');
function save(){
  const status=document.getElementById('status');
  try{
    localStorage.setItem(key,JSON.stringify(s));
    status.textContent=s.page==='home'?'Č. 06 / 2026':'✓ Uloženo v zařízení';
  }catch{status.textContent='Bez ukládání';}
}
restart.onclick=()=>{
  if(confirm('Smazat celý audit včetně výsledků a začít znovu?')){
    s=fresh();go('home');
  }
};
function go(page){
  s.page=page;
  save();
  restart.hidden=page==='home';
  main.innerHTML=pages[page]();
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function button(action,label,cls=''){
  return `<button type="button" class="${cls}" data-action="${action}">${label}</button>`;
}
const tag=t=>`<div class="tag">${t}</div>`;
const list=(val,placeholder=false)=>
  (placeholder?'<option value="-1">Vyber svůj tip…</option>':'')+
  names.map((name,i)=>`<option value="${i}" ${val===i?'selected':''}>${name}</option>`).join('');
const person=()=>s.person.trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')||'Táta';
const grid=fn=>names.map((_,i)=>fn(i,letters[i])).join('');
const points=i=>s.data[i].r[0];
function report(){
  const ranks=s.order.map((_,i)=>i).sort((a,b)=>points(b)-points(a));
  const top=ranks.filter(i=>points(i)===points(ranks[0]));
  const hits=s.order.filter((v,i)=>s.data[i].guess===v).length;
  return {ranks,hits,top};
}
const pages={
  home:()=>`<section class="hero"><div>${tag('Slepá degustace')}
    <h1>Cola<br><em>Audit</em></h1>
    <p>Šest vzorků. Jeden táta. Poznáš svou oblíbenou colu, i když jí schováme etiketu?</p>
    ${button('setup','Připravit degustaci &nbsp; →')}
    <small>První krok patří tomu, kdo nalévá.</small></div>
    <img alt="" src="./glass.svg"></section>`,
  setup:()=>`<section>${tag('01 / Příprava · jen pro obsluhu')}<h2>Nalij vzorky</h2>
    <p>Táta se nedívá? Promíchej pořadí nebo vyber značky ručně. Změnou prohodíš dvě pozice. Potom nalij do kelímků A–F stejné množství každé coly.</p>
    ${button('mix','⤨ &nbsp; Promíchat pořadí','secondary')}
    <div class="grid">${grid((i,l)=>`<label class="pair"><b>${l}</b><select data-slot="${i}">${list(s.order[i])}</select></label>`)}</div>
    <label>Jméno na certifikátu<input maxlength="32" id="name" value="${person()}"></label>
    <p class="note">Po uzamčení se přehled značek ukáže až ve výsledcích. Zkontroluj pořadí kelímků.</p>
    ${button('sealed','Skrýt klíč a uzamknout →')}</section>`,
  sealed:()=>`<section>${tag('02 / Klíč uzamčen')}<h2>Předej zařízení tátovi.</h2><p>Milý tati, dnes máš na stole šest podezřele podobných případů. Ochutnej je postupně od A do F. Mezi vzorky se napij vody.</p>
    <p>Každou značku jsme nalili jednou. Tipy se můžou opakovat. Vítězí nejvyšší hodnocení chuti.</p>${button('rate','Jdu na vzorek A →')}</section>`,
  rate:()=>{
    const d=s.data[s.i];
    return `<section>${tag('03 / Degustace · '+(s.i+1)+' z 6')}
      <div class="progress">${grid((i,l)=>`<span class="${i===s.i?'active':dChosen(i)?'done':''}">${l}</span>`)}</div>
      <h2>Vzorek <em>${letters[s.i]}</em></h2>
      ${metrics.map((m,i)=>`<label class="score">${m}<output>${d.r[i]} / 10</output>
      <input type="range" min="0" max="10" value="${d.r[i]}" data-metric="${i}" aria-label="${m}"></label>`).join('')}
      <label>Co je to za colu?<select id="guess">${list(d.guess,true)}</select></label>
      <div id="error" role="alert"></div>
      <div class="row">${button('prev','← Zpět','link')}${button('next',s.i===5?'Zkontrolovat →':'Další vzorek →')}</div></section>`;
  },
  review:()=>`<section>${tag('04 / Kontrola tipů')}<h2>Poslední slovo?</h2>
    <p>Klepnutím na řádek ještě můžeš opravit tip nebo hodnocení chuti.</p>
    ${grid((i,l)=>button('edit'+i,`<b>${l}</b> ${names[s.data[i].guess]} <span>${points(i)}/10 &nbsp; ✎</span>`,'edit'))}
    <p>Po odhalení už změny nepřijímáme. Ani dodatečné přiznání.</p>
    ${button('result','Odhalit výsledky →')}</section>`,
  result:()=>{
    const {hits,top,ranks}=report();
    return `<section>${tag('05 / Závěrečná zpráva')}<h2>Správně <em>${hits} z 6</em></h2>
      <p>${hits===6?'Bez jediné chyby. Táta pozná colu i se zavřenou účetní knihou.':hits>=3?'Solidní výsledek. Zbylé rozdíly připíšeme zaokrouhlování.':'Doporučujeme další školení. Náklady na colu hradí rodina.'}</p>
      <h3>Pořadí podle chuti</h3>
      <p class="note">Při shodě rozhoduje abeceda jen o pořadí řádků. První místo lze sdílet.</p>
      ${ranks.map(i=>`<article><strong>${letters[i]} · ${names[s.order[i]]}</strong><b>${points(i)} / 10</b>
      <div class="bar"><div style="width:${10*points(i)}%"></div></div>
      <div>${dChosen(i)&&s.data[i].guess===s.order[i]?'✓ Správně':'× Tip byl '+names[s.data[i].guess]}</div>
      <small>Sladkost ${s.data[i].r[1]}/10 &nbsp; · &nbsp; Perlivost ${s.data[i].r[2]}/10</small></article>`).join('')}
      <div class="certificate">${tag('Cola Audit 2026 / A–F')}<h2>Osvědčení</h2>
      <p>Čestný titul <strong>rodinný auditor bublin</strong> získává</p><h2><em>${person()}</em></h2>
      <p>Správně určit značku se podařilo u ${hits} z 6 vzorků.</p><strong>${top.length>1?'Dělené první místo':'Vítěz degustace'}</strong>
      <p>${top.map(i=>names[s.order[i]]).join(' · ')}</p><small>Platnost do příštího otevření lahve.</small></div>
      ${button('print','Vytisknout certifikát')}</section>`;
  }
};
function dChosen(i){return s.data[i].guess>=0;}
main.oninput=e=>{
  const t=e.target;
  if(t.id==='name') s.person=t.value;
  else if(t.dataset.metric!==undefined){
    s.data[s.i].r[+t.dataset.metric]=+t.value;
    t.previousElementSibling.textContent=t.value+' / 10';
  }else return;
  save();
};
function swap(i,j){[s.order[i],s.order[j]]=[s.order[j],s.order[i]];}
main.onchange=e=>{
  const t=e.target;
  if(t.id==='guess'){
    s.data[s.i].guess=+t.value;
    document.getElementById('error').textContent='';
    save();
  }else if(t.dataset.slot!==undefined){
    swap(+t.dataset.slot,s.order.indexOf(+t.value));
    main.querySelectorAll('[data-slot]').forEach((el,i)=>el.value=s.order[i]);
    save();
  }
};
main.onclick=e=>{
  const a=e.target.closest('button')?.dataset.action;
  if(!a)return;
  if(a==='mix'){
    const old=s.order.join();
    for(let i=5;i>0;i--)swap(i,Math.floor(Math.random()*(i+1)));
    if(s.order.join()===old)swap(0,1);
    go('setup');
  }else if(a==='prev'){
    if(s.i===0)return go('sealed');
    s.i--;go('rate');
  }else if(a==='next'){
    if(!dChosen(s.i)){
      document.getElementById('error').textContent='Nejdřív vyber svůj tip na značku.';
      document.getElementById('guess').focus();return;
    }
    if(s.i===5)return go('review');
    s.i++;go('rate');
  }else if(a.startsWith('edit')){
    s.i=+a.slice(4);go('rate');
  }else if(a==='print')window.print();
  else go(a);
};
go(s.page);
