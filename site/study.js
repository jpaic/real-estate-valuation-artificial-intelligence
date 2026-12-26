'use strict';
const coverPhotos=[
  {src:'assets/saborna.jpg',name:'Saborna crkva noću',position:'60% 0%',
   alt:'Osvetljena Saborna crkva i odsjaj starog Beograda na Savi',
   file:'Belgrade_at_night.jpg',author:'Dani Lavi 0007',license:'by-sa/4.0'},
  {src:'assets/moskva.jpg',name:'Hotel Moskva',position:'50% 0%',
   alt:'Fasada hotela Moskva i Terazijska česma',
   file:'Beograd_-_Hotel_Moskva_(30011861277).jpg',author:'Fred Romero',license:'by/2.0'},
  {src:'assets/albanija.jpg',name:'Palata Albanija',position:'55% 54%',
   alt:'Terazije i Palata Albanija sa Beograđanke',
   file:'Panorama_sa_Beograđanke_na_Terazije_-_panoramio.jpg',author:'Mister No',license:'by/3.0'},
  {src:'assets/gardos.jpg',name:'Gardoš u sumrak',position:'50% 51%',
   alt:'Pogled iz vazduha na osvetljenu kulu na Gardošu, Zemun i Dunav',
   file:'Sunset_at_Gardos.jpg',author:'AlexShotss',license:'by/4.0'}
];
const photoSource=p=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file);
const rotationMs=30_000;
let photoTimer, photoIndex=0, photosPaused=false;
function mountPhotos(root){
  root.innerHTML=coverPhotos.map(p=>
    `<img src="${p.src}" alt="${p.alt}" style="object-position:${p.position}">`).join('')+
    `<div class="photoControls">
      <button class="photoToggle"></button>
      ${coverPhotos.map(p=>`<button class="photoDot" aria-label="Prikaži fotografiju – ${p.name}"></button>`).join('')}
    </div><a target="_blank" rel="noopener"></a>`;
  const images=$$('img',root),dots=$$('.photoDot',root);
  const toggle=$('.photoToggle',root),source=$('a',root);
  function show(index){
    photoIndex=index;
    const photo=coverPhotos[index];
    images.forEach((img,i)=>{
      img.setAttribute('aria-hidden',i!==index);
      dots[i].setAttribute('aria-pressed',i===index);
    });
    source.href=photoSource(photo);
    source.innerHTML=`${icon('location',14)}${photo.name} ${icon('external',12)}`;
  }
  function schedule(){
    clearInterval(photoTimer);
    toggle.title=photosPaused?'Nastavi smenu fotografija':'Pauziraj smenu fotografija';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.innerHTML=icon(photosPaused?'play':'pause',15);
    if(!photosPaused)photoTimer=setInterval(()=>show((photoIndex+1)%coverPhotos.length),rotationMs);
  }
  toggle.onclick=()=>{photosPaused=!photosPaused;schedule()};
  dots.forEach((dot,i)=>dot.onclick=()=>{show(i);schedule()});
  show(photoIndex);
  schedule();
}
const bookURL='https://github.com/jpaic/real-estate-valuation-artificial-intelligence/blob/main/models/procena_vrednosti_nekretnina.ipynb';
const fixed=(n,p)=>Number(n).toLocaleString('sr-Latn-RS',{minimumFractionDigits:p,maximumFractionDigits:p});
const fmtPct=n=>fixed(n,2)+'%';
const modelNames={'Linear Regression':'Linearna regresija','Decision Tree':'Stablo odlučivanja'};
const modelLabel=k=>modelNames[k]||k;
const metrics=['MAE','RMSE','MAPE','R²'];
const metricInfo=[
  'Prosečna apsolutna greška u evrima. Manja vrednost označava precizniji model.',
  'Koren srednje kvadratne greške u evrima. Veća odstupanja imaju veći uticaj. Manje je bolje.',
  'Prosečna apsolutna procentualna greška. Manja vrednost znači manje relativno odstupanje.',
  'R² pokazuje koliki deo varijacije oglašenih cena model objašnjava. Veća vrednost je bolja.'
];
function scoreValue(row,i,cv=false,sd=false){
  const raw=row[1+i+(cv?4:0)];
  return Number(String(raw).split(' ± ')[sd?1:0].replaceAll(',',''));
}
function formatScore(x,i){return i===3?fixed(x,4):i===2?fmtPct(x):eur(x)}
function ordered(i,cv=false){
  return [...snapshot.models].sort((a,b)=>(scoreValue(a,i,cv)-scoreValue(b,i,cv))*(i===3?-1:1));
}
const explore=(url,label)=>`<a class="textLink" href="#${url}">${label}${icon('arrow',16)}</a>`;
const notebook=()=>`<a class="textLink" target="_blank" rel="noopener" href="${bookURL}">Jupyter sveska ${icon('external',15)}</a>`;
function study(){
  const counters=[['db',snapshot.total,'Prikupljeni oglasi'],['building',rows.length,'Oglasi u uzorku'],['location',cities.length,'Opštine'],['layers',snapshot.models.length,'Regresioni modeli'],['chart',snapshot.model.test,'Test primeri']];
  main.innerHTML=`<section class="cover">
    <div class="opening"><div class="eyebrow">${icon('cap',21)}Diplomski rad <i></i> Mašinsko učenje</div>
    <h1>Procena cena nekretnina<br> u Beogradu</h1>
    <p>Koji od sedam regresionih modela najpreciznije procenjuje oglašenu cenu na osnovu osobina nekretnine?</p>
    <div class="links"><a class="go" href="#models">Rezultati istraživanja ${icon('arrow')}</a><a href="#methods">${icon('book')} Metodologija</a></div></div>
    <div class="photograph" role="group" aria-label="Fotografije Beograda"></div>
  </section>
  <section class="counts card" aria-label="Uzorak i eksperiment">${counters.map(([ico,value,label])=>`<div><span>${icon(ico,22)}</span><div><strong>${fmt(value)}</strong>${label}</div></div>`).join('')}</section>
  <div class="studyGrid">
  <section class="card padded comparison"><div class="between"><h2>Poređenje modela</h2>
  ${select('score','Metrika',metrics.map((m,i)=>[i,m]),3)}</div>
  <div class="plotKey"><span>Test skup</span><span>Prosek petostruke validacije</span></div>
  <div id="comparison" aria-live="polite"></div></section>
  <section class="card padded findings"><h2>Ključni nalazi</h2>
  <div><b>01</b><p><strong>LightGBM je najprecizniji na testu.</strong>Objašnjava 78,44% varijacije cena. Prosečna apsolutna procentualna greška je 19,96%.</p></div>
  <div><b>02</b><p><strong>CatBoost vodi u unakrsnoj validaciji.</strong>Razlike između tri vodeća modela manje su od variranja rezultata po delovima uzorka.</p></div>
  <div><b>03</b><p><strong>Površina i lokacija nose najviše informacija.</strong>Prema SHAP analizi, površina i udaljenost od centra najviše utiču na procene modela LightGBM.</p></div>
  ${explore('models','Sve metrike i analiza grešaka')}</section></div>
  <section class="card padded rationale"><h2>Šta predstavlja cena iz oglasa?</h2><p>U radu se analizira koliko prodavci traže za stambene nekretnine. Oglasi ne sadrže konačne iznose kupoprodajnih ugovora. Rezultati zato opisuju odabrani uzorak ponude, uz moguća ponavljanja nekretnina i nejednaku zastupljenost opština.</p>
  <div class="links">${explore('data','Istraži uzorak')}${explore('map','Pogledaj mapu')}${notebook()}</div></section>`;
  mountPhotos($('.photograph'));
  const chooser=$('[name=score]');
  chooser.onchange=()=>{
    const i=Number(chooser.value);
    const max=i===3?1:Math.max(...snapshot.models.flatMap(r=>[scoreValue(r,i),scoreValue(r,i,true)]))*1.04;
    $('#comparison').innerHTML=ordered(i).map(r=>{
      const a=scoreValue(r,i),b=scoreValue(r,i,true);
      return `<div class="pairBar"><span>${modelLabel(r[0])}</span><div>
      <div><i style="width:${100*a/max}%"></i><b>${formatScore(a,i)}</b></div>
      <div><i style="width:${100*b/max}%"></i><b>${formatScore(b,i)}</b></div></div></div>`;
    }).join('')+`<p class="muted">${metricInfo[i]}</p>`;
  };chooser.onchange();
}
function dataset(){
  const steps=[['Polazni skup',1915],['Vidljiva cena i površina',1885],['Stambene nekretnine',1873],['Cena od 5.000 do 3.000.000 €',1868],['Površina od 10 do 1.000 m²',1866],['Jedinstveni oglasi',1776]];
  main.innerHTML=`<div class="between"><h1>Podaci i priprema uzorka</h1>${exportButton()}</div>
  <p class="intro">Iz 80 sačuvanih stranica portala Nekretnine.rs izdvojeno je 1.915 oglasa za prodaju u Beogradu. Svaki red opisuje jedan oglas sa 30 izvornih polja.</p>
  <div class="studyGrid">
  <section class="card padded"><div class="between"><h2>Raspodela cena</h2>${select('transform','Skala cena',[[0,'U evrima'],[1,'Logaritam']])}</div>
  <div id="hist"></div>
  <p>Medijana je <b>${eur(median(rows.map(r=>r.price)))}</b>, a aritmetička sredina <b>${eur(rows.reduce((s,r)=>s+r.price,0)/rows.length)}</b>. Mali broj veoma skupih nekretnina povlači prosek naviše. Logaritamska skala jasnije razdvaja cene u gušćem delu raspodele.</p></section>
  <section class="card padded"><h2>Kako je formiran uzorak</h2>
  <div class="audit">${steps.map(([label,n],i)=>`<div><span>${label}</span><em>${i?'−'+(steps[i-1][1]-n):''}</em><b>${fmt(n)}</b></div>`).join('')}</div>
  <p class="muted">Svi identifikatori su bili jedinstveni. Od oglasa sa istim poznatim koordinatama, površinom i cenom zadržan je prvi. Tako je uklonjeno 90 ponavljanja.</p></section></div>
  <div class="studyGrid"><section class="card padded"><h2>Površina i oglašena cena</h2>
  ${scatter(rows.map(r=>[r.area,r.price,r.id]),false)}
  <p>Pirsonov koeficijent korelacije iznosi <b>0,593</b>. Veće nekretnine uglavnom su skuplje, ali slična kvadratura može imati veoma različite cene.</p></section>
  <section class="card padded"><h2>Podaci koji nedostaju</h2>
  <div class="audit">${[['Broj kupatila','baths'],['Sprat','floor'],['Koordinate','lat'],['Opština','city'],['Broj soba','rooms']].map(([name,k])=>{
    const n=rows.filter(r=>r[k]==null||r[k]==='Nepoznato').length;
    return `<div><span>${name}</span><b>${n}</b><em>${fmtPct(100*n/rows.length)}</em></div>`;
  }).join('')}</div>
  <p class="muted">Izostanak podatka o liftu, terasi ili drugoj pogodnosti znači samo da je oglas ne navodi. Oglasi bez koordinata ostaju u analizi.</p>
  ${explore('methods','Kako se popunjavaju praznine')}</section></div>
  <section class="card preview"><div class="cardHead"><h2>Primeri iz uzorka</h2>${explore('listings','Pretraži sve oglase')}</div><div id="table">${table(rows.slice(0,5))}</div></section>`;
  const choice=$('[name=transform]');
  choice.onchange=()=>histogram(+choice.value);choice.onchange();
}
function histogram(log){
  const bins=24,values=rows.map(r=>r.price),counts=Array(bins).fill(0);
  const lo=log?Math.log1p(Math.min(...values)):0,hi=log?Math.log1p(Math.max(...values)):Math.max(...values);
  const bound=i=>{const x=lo+i*(hi-lo)/bins;return log?Math.expm1(x):x};
  values.forEach(v=>counts[Math.min(bins-1,Math.floor(bins*((log?Math.log1p(v):v)-lo)/(hi-lo)))]++);
  $('#hist').innerHTML=`<p class="muted">Broj oglasa po cenovnom intervalu · ${log?'logaritamska':'linearna'} skala</p>
  <div class="hist">${counts.map((n,i)=>`<button aria-label="${eur(bound(i))} – ${eur(bound(i+1))}, broj oglasa ${n}" style="height:${Math.max(1,100*n/Math.max(...counts))}%;${n?"":"background:transparent"}"></button>`).join('')}</div>
  <div class="axis">${[0,8,16,24].map(i=>`<span>${shortAmount(bound(i))} €</span>`).join('')}</div><div id="bin"></div>`;
  const bars=$$('.hist button');
  for(const b of bars)b.onclick=b.onfocus=b.onmouseenter=()=>{
    bars.forEach(x=>x.classList.toggle('selected',x===b));
    $('#bin').textContent=b.getAttribute('aria-label');
  };
  bars[counts.indexOf(Math.max(...counts))].onmouseenter();
}
function shortAmount(v){
  if(!v)return '0';
  return Math.abs(v)>=1000000 ? fmt(v/1000000)+' mil.' : fmt(Math.round(v/1000))+' hilj.';
}
function scatter(points,residual){
  const maxX=residual?Math.ceil(Math.max(...points.map(p=>p[0]))/400000)*400000:800;
  const maxY=residual?Math.ceil(Math.max(...points.map(p=>Math.abs(p[1])))/500000)*500000:3000000;
  const y=v=>residual?122-104*v/maxY:226-208*v/maxY;
  const tick=v=>fmt(v/1000);
  const caption=residual?'Greška u evrima prema procenjenoj ceni':'Oglašena cena u evrima prema površini';
  return `<div class="scatter"><svg viewBox="0 0 570 264" role="img" aria-label="${caption}">
  ${[0,1,2,3,4].map(i=>{
    const v=maxY*(residual?1-i/2:1-i/4);
    return `<path d="M65 ${y(v)}h477" stroke="${v===0?'#71899e':'#394c60'}"/><text x="56" y="${y(v)+4}" text-anchor="end">${tick(v)}</text><text x="${65+i*119.25}" y="249" text-anchor="middle">${residual?tick(maxX*i/4):maxX*i/4}</text>`;
  }).join('')}
  ${points.map(([a,b,id])=>`<circle cx="${65+a/maxX*477}" cy="${y(b)}" r="${residual?3.7:2.8}" fill="${residual&&b<0?'#90ade4':'#64c3b3'}" fill-opacity=".52"><title>Oglas ${id} · ${residual?eur(a):fmt(a)+' m²'} · ${eur(b)}</title></circle>`).join('')}
  </svg><div class="muted">${residual?'Vodoravno je procena, a uspravno razlika između oglašene i procenjene cene. Obe ose su u hiljadama evra.':'Vodoravno je površina u m², a uspravno oglašena cena u hiljadama evra.'}</div></div>`;
}
function methods(){
  const scores=snapshot.model.folds;
  const averageMAE=scores.reduce((sum,fold)=>sum+fold[0],0)/scores.length;
  const steps=[
    ['Priprema ulaznih promenljivih',`Od polja iz oglasa formirano je 17 ulaza. Osim površine, sprata, broja soba i kupatila, model koristi tip nekretnine, grejanje, opštinu, naselje, novogradnju i pet pogodnosti. Izvedene promenljive su broj navedenih pogodnosti, broj soba po m² i udaljenost od centra.<p>Udaljenost se računa Haversinovom formulom od tačke 44,8125° N, 20,4612° E. Cena po m² je izostavljena jer bi otkrila vrednost koju model treba da proceni.</p>`],
    ['Odvajanje testa i obrada podataka',`Nasumična podela sa semenom 42 izdvaja 356 oglasa za završni test. Preostalih 1.420 služi za obuku i validaciju. U svakom prolazu medijane za popunu i parametri standardizacije računaju se samo na delu za obuku. Nepoznate kategorije dobijaju posebnu oznaku, a zatim se kategorije pretvaraju u binarne kolone.`],
    ['Obuka na logaritmu cene',`Zbog izraženog desnog repa raspodele modeli uče <code>ln(1 + cena)</code>. Ta transformacija smanjuje uticaj velikih apsolutnih razlika kod skupih nekretnina. Pre ocenjivanja svaka procena se vraća u evre pomoću <code>exp(ŷ) − 1</code>.`],
    ['Izbor hiperparametara',`Za stablo, slučajnu šumu i tri boosting modela korišćena je nasumična pretraga sa trostrukom validacijom (RandomizedSearchCV). Kriterijum je bio MAE na logaritmu cene. Za neuronsku mrežu isprobano je pet arhitektura uz rano zaustavljanje.`],
    ['Provera na istim primerima',`Svih sedam modela koristi istih pet podela trening skupa. Rezultati su prikazani kao srednja vrednost i standardna devijacija. Posle obuke na trening skupu modeli su ocenjeni na izdvojenom testu. Konačne metrike računaju se iz cena u evrima.`]
  ];
  const configs=[
    ['Linearna regresija','Polazni model sa linearnom vezom ulaza i logaritma cene.'],
    ['Stablo odlučivanja','Dubina 8, najmanje 10 primera za podelu čvora i 4 u listu.'],
    ['Random Forest','400 stabala do dubine 20. Rezultat je prosek pojedinačnih predviđanja.'],
    ['XGBoost','300 stabala dubine do 6, stopa učenja 0,03 i poduzorak 70%.'],
    ['CatBoost','300 iteracija, dubina 4, stopa učenja 0,05 i L2 regularizacija 1.'],
    ['LightGBM','500 stabala sa najviše 15 listova, dubina do 8 i stopa učenja 0,03.'],
    ['MLP','Skriveni slojevi sa 64 i 32 neurona, ELU aktivacija, dropout 0,2 i Adam sa stopom učenja 0,0005.']
  ];
  main.innerHTML=`<div class="between"><h1>Metodologija</h1>${notebook()}</div>
  <p class="intro">Cilj je poređenje sedam regresionih modela na istim oglasima i istim ulaznim promenljivama.</p>
  <div class="studyGrid"><section class="card padded process"><h2>Od oglasa do procene</h2>${steps.map(([name,text],i)=>`<section><span>0${i+1}</span><div><h3>${name}</h3><div>${text}</div></div></section>`).join('')}</section>
  <div class="stack"><section class="card padded"><h2>Petostruka unakrsna validacija</h2>
  <p>Izaberi prolaz i uporedi rezultate modela LightGBM. U svakom prolazu model uči na 1.136 oglasa, a za proveru koristi drugu grupu od 284 oglasa.</p>
  <div class="partition"><span>Obuka i validacija · 1.420</span><span>Test · 356</span></div>
  <div id="folds" role="group" aria-label="Izaberi deo za proveru">${scores.map((_,i)=>`<button aria-label="Prolaz ${i+1}" aria-pressed="false">${i+1}<span>Obuka</span></button>`).join('')}</div>
  <div id="foldText" aria-live="polite" aria-atomic="true"></div>
  <p class="muted">Hiperparametri su birani na celom trening skupu pre petostruke validacije. Zbog toga njeni rezultati mogu biti optimistični. Izdvojeni test nije učestvovao u pretrazi.</p></section>
  <section class="card padded"><h2>Modeli i podešavanja</h2>${configs.map(([name,desc])=>`<details><summary>${name}</summary><p>${desc}</p></details>`).join('')}${explore('models','Rezultati poređenja')}</section></div></div>`;
  const folds=$$('#folds button');
  function showFold(i){
    folds.forEach((button,index)=>{
      button.setAttribute('aria-pressed',index===i);
      button.querySelector('span').textContent=index===i?'Provera':'Obuka';
    });
    const difference=scores[i][0]-averageMAE;
    $('#foldText').innerHTML=`<h3>LightGBM u prolazu ${i+1}</h3>
      <dl>${['MAE','RMSE','MAPE','R²'].map((name,k)=>`<div><dt>${name}</dt><dd>${formatScore(scores[i][k],k)}</dd></div>`).join('')}</dl>
      <p>Prosečna apsolutna greška je <b>${eur(Math.abs(difference))} ${difference>0?'veća':'manja'}</b> od proseka svih pet prolaza (${eur(averageMAE)}).</p>`;
  }
  folds.forEach((button,i)=>button.onclick=()=>showFold(i));
  showFold(0);
}
function results(){
  const model=snapshot.model;
  const byId=new Map(rows.map(r=>[r.id,r]));
  const points=model.holdout.map(([id,price])=>[price,byId.get(id).price-price,id]);
  const names={area_sqm:'Površina',distance:'Udaljenost od centra',density:'Broj soba po m²',municipality:'Opština',elevator:'Lift',bathrooms_num:'Kupatila',heating:'Grejanje',floor_num:'Sprat',rooms_num:'Broj soba',extras:'Broj pogodnosti',neighborhood:'Naselje',typology:'Tip',is_new:'Novogradnja',basement:'Podrum',balcony:'Balkon',terrace:'Terasa',furnished:'Nameštenost'};
  const shap=Object.entries(model.importance).sort((a,b)=>b[1]-a[1]);
  const baseline=scoreValue(snapshot.models.find(r=>r[0]==='Linear Regression'),0);
  main.innerHTML=`<div class="between"><h1>Rezultati istraživanja</h1>${notebook()}</div>
    <p class="intro">U odnosu na linearnu regresiju, LightGBM je na testu smanjio prosečnu apsolutnu grešku za <b>${eur(baseline-model.score[0])}</b> po oglasu, odnosno ${fmtPct(100*(1-model.score[0]/baseline))}.</p>
    <section class="card preview"><div class="cardHead"><h2>Rezultati po modelu</h2>${select('evaluation','Skup za ocenjivanje',[[0,'Test skup'],[1,'Unakrsna validacija']])}</div>
    <div id="scores"></div><p class="tableInfo"></p></section>
    <div class="studyGrid analysis">
    <section class="card padded"><h2>Gde LightGBM najviše greši?</h2>${scatter(points,true)}
    <p>Iznad nule su primeri u kojima model potcenjuje oglašenu cenu. Ispod nule su precenjeni oglasi. Raspon grešaka raste kod skupljih nekretnina.</p>
    <p>Medijana apsolutne greške je <b>${eur(median(points.map(p=>Math.abs(p[1]))))}</b>. Veća prosečna greška od ${eur(model.score[0])} pokazuje koliko na rezultat utiču veliki promašaji.</p></section>
    <section class="card padded"><h2>Šta najviše utiče na procenu?</h2>
    <p class="muted">LightGBM · prosečna apsolutna SHAP vrednost</p>
    <div class="shap">${shap.map(([key,v])=>`<div><span>${names[key]}</span><i style="width:${100*v/shap[0][1]}%"></i><b>${fixed(v,4)}</b></div>`).join('')}</div>
    <button id="allShap" class="textLink" aria-expanded="false">Prikaži svih 17 promenljivih</button>
    <p class="muted">Doprinosi se računaju na logaritmu cene za 356 test primera. Za svaku kategorijsku promenljivu prvo se saberu doprinosi njenih binarnih kolona. Veličina doprinosa ne dokazuje uzročnost.</p></section></div>
    <section class="card padded rationale"><h2>Zaključak i ograničenja</h2>
    <p>Na izdvojenom testu LightGBM ima najniže greške i najviši R². U unakrsnoj validaciji CatBoost postiže R² od 0,7632 ± 0,0452, a LightGBM 0,7317 ± 0,0438. Razlika u proseku je manja od standardne devijacije oba modela. Ovi rezultati nisu dovoljni za tvrdnju da je jedan model uvek najbolji.</p>
    <p>Uzorak potiče sa jednog portala. Nasumična podela ne proverava prenos na buduće oglase ili druge gradove. Naredni korak je provera na novijim podacima uz grupisanje oglasa za istu zgradu.</p>
    <div class="links">${explore('estimator','Isprobaj LightGBM')}${explore('methods','Protokol poređenja')}</div></section>`;
  $('#allShap').onclick=e=>{
    const on=$('.shap').classList.toggle('all');
    e.target.setAttribute('aria-expanded',on);e.target.textContent=on?'Prikaži prvih sedam':'Prikaži svih 17 promenljivih';
  };
  const choice=$('[name=evaluation]');
  choice.onchange=()=>{
    const cv=choice.value==='1';
    const labels=['MAE (€)','RMSE (€)','MAPE (%)','R²'];
    $('#scores').innerHTML=`<div class="scroll"><table><thead><tr><th>Model</th>${labels.map(m=>`<th>${m}</th>`).join('')}</tr></thead>
    <tbody>${ordered(3,cv).map(row=>`<tr><td><b>${modelLabel(row[0])}</b></td>${labels.map((label,i)=>{
      const f=n=>i<2?fmt(n):fixed(n,i===2?2:4);
      return `<td data-label="${label}">${f(scoreValue(row,i,cv))}${cv?' ± '+f(scoreValue(row,i,true,true)):''}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>`;
    $('.tableInfo').textContent=(cv?'Prosek ± standardna devijacija za pet podela trening skupa. ':'Rezultati za 356 izdvojenih oglasa. ')+'Niže vrednosti MAE, RMSE i MAPE znače manju grešku. Viši R² označava veći udeo objašnjene varijacije cena.';
  };choice.onchange();
}
function about(){
  openDialog('Izvori i licence',`<h3>Istraživanje</h3><p>Jovan Paić · Komparativna analiza regresionih modela mašinskog učenja za procenu oglašenih cena stambenih nekretnina u Beogradu.</p>${notebook()}
    <h3>Podaci</h3><p>Oglasi sa portala Nekretnine.rs potiču iz lokalne arhive projekta. Na mapi izostaju 43 oglasa bez koordinata. Tačke mogu da se preklapaju. Filteri menjaju prikaz oglasa, mapu i izvoz CSV datoteke. Skup za poređenje modela ostaje isti.</p>
    <h3>Fotografije Beograda</h3><p>Fotografije sa Wikimedia Commons prikazane su u kadru prilagođenom širini zaglavlja.</p>
    ${coverPhotos.map(p=>`<p class="muted"><a class="textLink" href="${photoSource(p)}" target="_blank" rel="noopener">${p.name} ${icon('external',15)}</a>
      ${p.author} · <a href="https://creativecommons.org/licenses/${p.license}/" target="_blank" rel="noopener">CC ${p.license.toUpperCase().replace('/',' ')}</a></p>`).join('')}
    <h3>Kartografski podaci</h3><p class="muted"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></p>`);
}
