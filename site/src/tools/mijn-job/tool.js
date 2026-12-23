const C=JSON.parse(document.getElementById('ao-config').textContent),$=i=>document.getElementById(i),B='https://aiontcijferd.be';
const F=Object.fromEntries(C.feiten.map(f=>[f.id,f]));
let job=null,zones=[],starter=null;
if(/[?&]embed=1\b/.test(location.search))document.body.classList.add('in');
const el=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{})if(x==='klas')e.className=a[x];else if(x.startsWith('on'))e.addEventListener(x.slice(2),a[x]);else if(a[x]!=null)e.setAttribute(x,a[x]);e.append(...k.filter(x=>x!=null));return e};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
/* Zoeken: 0 = exact, 1 = begin van de naam, 2 = begin van een woord, 3 = ergens in de naam, 4 = de naam zit in wat je typt, 5 = één tikfout. */
function tikfout(a,b){if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))}
function rang(q,n){if(n===q)return 0;if(n.startsWith(q))return 1;if((' '+n).includes(' '+q))return 2;if(q.length>3&&n.includes(q))return 3;if(n.length>3&&(' '+q+' ').includes(' '+n+' '))return 4;return tikfout(q,n)?5:9}
const zoek=v=>{const q=norm(v);if(q.length<2)return[];return C.jobs.map(j=>{let r=9,w=null;for(const n of [j.naam,...j.ook]){const x=rang(q,norm(n));if(x<r){r=x;w=n}}return{j,r,w}}).filter(x=>x.r<9).sort((a,b)=>a.r-b.r).slice(0,8)};
const TEL=['geen','één','twee','drie','vier','vijf','zes','zeven','acht','negen','tien'];
const samenvatting=z=>{const n=i=>z.filter(x=>x===i).length,w=k=>TEL[k]||String(k),H=x=>x==='één'?'Eén':x[0].toUpperCase()+x.slice(1),d=[],r=n('nog')+n('ons');
 d.push(H(w(z.length))+(z.length===1?' taak.':' taken.'));
 if(n('nu')&&n('samen'))d.push(`AI doet er ${w(n('nu'))} als jij nakijkt, en bereidt er ${w(n('samen'))} voor.`);else if(n('nu'))d.push(`AI doet er ${w(n('nu'))} als jij nakijkt.`);else if(n('samen'))d.push(`AI kan er ${w(n('samen'))} voorbereiden. Jij werkt af.`);else d.push('AI neemt er voorlopig geen over.');
 if(n('erbij'))d.push(`${H(w(n('erbij')))} ${n('erbij')>1?'kunnen':'kan'} pas met iets erbij.`);if(r)d.push(`${H(w(r))} ${r>1?'blijven':'blijft'} bij jou, nu of voor altijd.`);
 return d.join(' ')};
const hash=()=>'#j='+job.id+'.'+zones.map(z=>C.zones.findIndex(x=>x.id===z)).join('')+(starter===null?'':starter?'.s':'.e');
function hoogte(){try{window.parent.postMessage({type:'ao-mijn-job-hoogte',hoogte:Math.ceil(document.body.getBoundingClientRect().height)+8},'*')}catch(e){}}
function toon(focus){const u=$('uitslag');u.replaceChildren();if(!job)return;history.replaceState(null,'',hash());
 u.append(el('section',{},el('h2',{},job.naam),el('p',{klas:'kort',id:'samenvatting'},samenvatting(zones)),el('p',{klas:'klein'},'Dit zijn taken die vaak in deze job voorkomen. Jouw job is anders. Zet een taak in een andere zone als het bij jou niet klopt.')));
 for(const z of C.zones){const r=job.taken.map((t,i)=>[t,i]).filter(([,i])=>zones[i]===z.id);if(!r.length)continue;
  u.append(el('h3',{klas:'zonekop'},z.naam),el('p',{klas:'klein'},z.uitleg));
  for(const[t,i]of r){const s=el('select',{'aria-label':'Zone voor: '+t.taak,onchange:e=>{zones[i]=e.target.value;toon();document.querySelector(`[data-i="${i}"] select`).focus()}},...C.zones.map(x=>{const o=el('option',{value:x.id},x.naam);o.selected=x.id===zones[i];return o}));
   const lt=!t.link?null:t.link.startsWith('/jobs/')?'Probeer het met de taakkaart':t.link.includes('/proeven#')?'Bekijk de proef':'Lees meer';
   u.append(el('article',{klas:'taak','data-i':i},el('h4',{},t.taak),el('p',{},el('strong',{},'AI: '),t.ai),el('p',{},el('strong',{},'Jij: '),t.jij),
    el('p',{klas:'klein'},el('span',{klas:'label'+(t.bewijs==='getest'?' vol':'')},C.bewijs[t.bewijs]),lt?el('a',{href:B+t.link,target:'_top'},lt):null),el('p',{klas:'klein bij'},'Bij mij: ',s)))}}
 const k=(v,t)=>{const r=el('input',{type:'radio',name:'st',onchange:()=>{starter=v;toon();document.querySelector('input[name=st]:checked').focus()}});r.checked=starter===v;return el('label',{},r,' '+t)},hoog=job.groep==='hoog',S=F.starters;
 u.append(el('section',{},el('h2',{},'Wat is er gemeten?'),hoog?el('div',{klas:'starter',role:'radiogroup','aria-label':'Ervaring'},k(true,'Ik begin pas'),k(false,'Ik heb ervaring')):null,
  hoog&&starter===null?null:el('p',{id:'gemeten'},hoog?S[starter?'starter':'ervaren']+' ':S.laag,hoog?S.grens+' ':null,hoog?el('a',{href:S.bron,rel:'noopener',target:'_blank'},S.naam):null),
  job.ilo?el('p',{},job.ilo+' ',el('a',{href:F.ilo.bron,rel:'noopener',target:'_blank'},F.ilo.naam),'. '+F.ilo.grens):null));
 u.append(el('section',{},el('h2',{},'Wat kun je doen?'),el('ol',{},...job.leer.map(x=>el('li',{},x))),el('ul',{},...job.verder.map(([t,h])=>el('li',{},el('a',{href:B+h,target:'_top'},t))),el('li',{},el('a',{href:B+'/wegwijzer?voor=werk',target:'_top'},'Loopbaanbegeleiding en opleiding in Vlaanderen')))));
 u.append(el('section',{},el('h2',{},'Wat we niet weten'),el('p',{},'Hoe snel dit gaat, wat jouw werkgever beslist en of er minder mensen nodig zijn. Geen enkele tool kan je zeggen of jouw job blijft. Deze ook niet.')));
 const st=el('span',{klas:'klein',role:'status'});
 u.append(el('div',{klas:'deel'},el('button',{type:'button',klas:'knop',onclick:async()=>{const l=C.meta.canonicalUrl+hash();try{await navigator.clipboard.writeText(l);st.textContent='Link gekopieerd.'}catch(e){st.textContent=l}}},'Kopieer de link naar dit overzicht'),el('button',{type:'button',klas:'knop licht',onclick:()=>window.print()},'Druk af'),el('button',{type:'button',klas:'knop licht',onclick:opnieuw},'Andere job'),st));
 if(focus)u.focus()}
function opnieuw(){job=null;history.replaceState(null,'',location.pathname+location.search);$('uitslag').replaceChildren();$('job').value='';$('treffers').replaceChildren();$('blader').hidden=$('blader-kop').hidden=false;$('job').focus()}
const sector=id=>C.sectoren.find(s=>s.id===id);
function kies(j,z,s){const x=sector(j.sector);job={...j,leer:x.leer,verder:x.verder};zones=z||j.taken.map(t=>t.zone);starter=s===undefined?null:s;$('job').value=j.eigen?'':j.naam;$('treffers').replaceChildren();$('blader').hidden=$('blader-kop').hidden=true;toon(true)}
const eigenJob=ids=>({id:'eigen_'+ids.join('_'),eigen:true,naam:'Mijn job',sector:'kantoor',groep:'laag',ilo:'',taken:ids.map(i=>C.eigen.find(t=>t.id===i))});
const knop=(j,t)=>el('button',{type:'button',klas:'knop licht',onclick:()=>kies(j)},t||j.naam);
function blader(){const b=$('blader');for(const s of C.sectoren)b.append(el('details',{},el('summary',{},s.naam+' ('+C.jobs.filter(j=>j.sector===s.id).length+')'),el('div',{klas:'knoppen'},...C.jobs.filter(j=>j.sector===s.id).map(j=>knop(j)))));
 const m=el('p',{klas:'klein',role:'status'}),v=C.eigen.map(t=>el('label',{},el('input',{type:'checkbox',value:t.id}),' '+t.taak));
 b.append(el('details',{id:'eigen'},el('summary',{},'Staat je job er niet bij? Stel hem zelf samen'),el('p',{klas:'klein'},'Vink de taken aan die je doet, hoogstens tien.'),el('div',{klas:'keuzes'},...v),el('p',{},el('button',{type:'button',klas:'knop',onclick:()=>{const i=[...document.querySelectorAll('#eigen input:checked')].map(x=>x.value);if(!i.length||i.length>10){m.textContent='Kies één tot tien taken.';return}m.textContent='';kies(eigenJob(i))}},'Toon mijn taken')),m))}
$('job').addEventListener('input',()=>{const v=$('job').value,r=zoek(v),t=$('treffers');t.replaceChildren(...r.map(x=>el('li',{},knop(x.j,norm(x.w)===norm(x.j.naam)?x.j.naam:x.j.naam+' ('+x.w+')'))));if(!r.length&&norm(v).length>2)t.append(el('li',{klas:'klein'},'Die job staat er nog niet in. ',el('a',{href:'#eigen',onclick:e=>{e.preventDefault();$('blader').hidden=$('blader-kop').hidden=false;$('eigen').open=true;$('eigen').scrollIntoView()}},'Stel hem zelf samen'),' of ',el('a',{href:'mailto:redactie@aiontcijferd.be?subject='+encodeURIComponent('Job toevoegen: '+v)},'vraag ons om hem toe te voegen'),'.'))});
function lees(h){const m=/^#j=([a-z_-]+)(?:\.([0-4]+))?(?:\.([se]))?$/.exec(decodeURIComponent(h));if(!m)return null;let j=C.jobs.find(x=>x.id===m[1]);if(!j&&m[1].startsWith('eigen_')){const i=[...new Set(m[1].split('_').slice(1))];if(i.length&&i.length<=10&&i.every(k=>C.eigen.some(t=>t.id===k)))j=eigenJob(i)}if(!j)return null;
 const z=m[2]&&m[2].length===j.taken.length?[...m[2]].map(x=>C.zones[x].id):undefined;return[j,z,m[3]?m[3]==='s':undefined]}
const naarHash=()=>{const l=lees(location.hash);if(l)kies(...l)};
$('voet').textContent=`Versie ${C.meta.versie}, nagekeken op ${C.meta.configBijgewerktOp.split('-').reverse().map(Number).join('/')}. ${C.jobs.length} jobs. Inhoud onder CC BY 4.0, code onder MIT.`;
blader();naarHash();window.addEventListener('hashchange',()=>{if(location.hash==='#test')testen();else naarHash()});window.addEventListener('message',e=>{if(e.data?.type==='ao-hoogte-vraag')hoogte()});new ResizeObserver(hoogte).observe(document.body);
function AOTEST(){const r=[],o=(n,v)=>r.push([n,!!v]),e=q=>zoek(q)[0]?.j.id;
 for(const[q,i]of[['Bediende','administratief-bediende'],['secretaresse','management-assistant'],['lerares','leraar-secundair'],['leraar wiskunde tweede graad','leraar-secundair'],['juf','leraar-lager'],['poetsvrouw','schoonmaker'],['camionchauffeur','vrachtwagenchauffeur'],['IT\'er','programmeur'],['verpleegster','verpleegkundige'],['concierge','concierge'],['loodgeiter','loodgieter'],['boer','landbouwer']])o('Zoeken: '+q,e(q)===i);
 o('Onbekende job geeft niets',!zoek('astronaut').length);
 for(const j of C.jobs)o('Elke benaming vindt '+j.naam,[j.naam,...j.ook].every(n=>zoek(n).some(x=>x.j===j)));
 const T=C.jobs.flatMap(j=>j.taken);o('Zes tot tien taken per job',C.jobs.every(j=>j.taken.length>5&&j.taken.length<11));o('Elke taak een geldige zone',T.every(t=>C.zones.some(z=>z.id===t.zone)));o('Getest heeft een proef of kaart',T.every(t=>!/getest|gelijk/.test(t.bewijs)||/^\/(jobs|mijn-job)\//.test(t.link)));
 o('Nu al heeft een geslaagde proef',T.filter(t=>t.zone==='nu').every(t=>C.proeven.some(p=>t.link.endsWith('#'+p.id)&&p.uitslag==='klopt')));o('In elke job blijft iets van ons',C.jobs.every(j=>j.taken.some(t=>t.zone==='ons')));o('Geen percentage in een samenvatting',C.jobs.every(j=>!/%|procent/.test(samenvatting(j.taken.map(t=>t.zone)))));
 o('Deellink leest een job',lees('#j=loodgieter.11142344.s')?.[2]===true);o('Deellink met fout aantal zones valt terug',lees('#j=loodgieter.11')?.[1]===undefined);o('Eigen job uit een deellink',lees('#j=eigen_factuur_handen.04')?.[0].taken.length===2);o('Vreemde deellink wordt genegeerd',!lees('#j=<b>')&&!lees('#j=eigen_bestaatniet.0'));return r}
function testen(){const r=AOTEST();job=null;$('uitslag').replaceChildren(el('section',{id:'testpaneel'},el('h2',{},`${r.filter(x=>x[1]).length} van ${r.length}`),el('ul',{},...r.filter(x=>!x[1]).map(x=>el('li',{},'Fout: '+x[0])))))}
if(location.hash==='#test')testen();
