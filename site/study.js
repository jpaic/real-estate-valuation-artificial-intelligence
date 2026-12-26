'use strict';
const coverPhotos=()=>[
  {src:'assets/saborna.jpg',name:ui.cathedral,position:'60% 0%',
   alt:ui.cathedralAlt,
   file:'Belgrade_at_night.jpg',author:'Dani Lavi 0007',license:'by-sa/4.0'},
  {src:'assets/moskva.jpg',name:'Hotel Moskva',position:'50% 0%',
   alt:ui.hotelAlt,
   file:'Beograd_-_Hotel_Moskva_(30011861277).jpg',author:'Fred Romero',license:'by/2.0'},
  {src:'assets/albanija.jpg',name:ui.palace,position:'55% 54%',
   alt:ui.palaceAlt,
   file:'Panorama_sa_Beograđanke_na_Terazije_-_panoramio.jpg',author:'Mister No',license:'by/3.0'},
  {src:'assets/gardos.jpg',name:ui.gardos,position:'50% 51%',
   alt:ui.gardosAlt,
   file:'Sunset_at_Gardos.jpg',author:'AlexShotss',license:'by/4.0'}
];
const photoSource=p=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file);
const rotationMs=30_000;
let photoTimer, photoIndex=0, photosPaused=false;
function mountPhotos(root){
  const photos=coverPhotos();
  root.innerHTML=photos.map(p=>
    `<img src="${p.src}" alt="${p.alt}" style="object-position:${p.position}">`).join('')+
    `<div class="photoControls">
      <button class="photoToggle"></button>
      ${photos.map(p=>`<button class="photoDot" aria-label="${ui.showPhoto} – ${p.name}"></button>`).join('')}
    </div><a target="_blank" rel="noopener"></a>`;
  const images=$$('img',root),dots=$$('.photoDot',root);
  const toggle=$('.photoToggle',root),source=$('a',root);
  function show(index){
    photoIndex=index;
    const photo=photos[index];
    images.forEach((img,i)=>{
      img.setAttribute('aria-hidden',i!==index);
      dots[i].setAttribute('aria-pressed',i===index);
    });
    source.href=photoSource(photo);
    source.innerHTML=`${icon('location',14)}${photo.name} ${icon('external',12)}`;
  }
  function schedule(){
    clearInterval(photoTimer);
    toggle.title=photosPaused?ui.resume:ui.pause;
    toggle.setAttribute('aria-label',toggle.title);
    toggle.innerHTML=icon(photosPaused?'play':'pause',15);
    if(!photosPaused)photoTimer=setInterval(()=>show((photoIndex+1)%photos.length),rotationMs);
  }
  toggle.onclick=()=>{photosPaused=!photosPaused;schedule()};
  dots.forEach((dot,i)=>dot.onclick=()=>{show(i);schedule()});
  show(photoIndex);
  schedule();
}
const repoURL='https://github.com/jpaic/real-estate-valuation-artificial-intelligence';
const bookURL=repoURL+'/blob/main/models/real_estate_valuation.ipynb';
const fixed=(n,p)=>Number(n).toLocaleString(locale,{minimumFractionDigits:p,maximumFractionDigits:p});
const fmtPct=n=>fixed(n,2)+'%';
const modelNames=()=>({'Linear Regression':ui.linearRegression,'Decision Tree':ui.tree});
const modelLabel=k=>modelNames()[k]||k;
const metrics=['MAE','RMSE','MAPE','R²'];
const metricInfo=()=>[
  ui.maeInfo,
  ui.rmseInfo,
  ui.mapeInfo,
  ui.r2Info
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
const notebook=()=>`<a class="textLink" target="_blank" rel="noopener" href="${bookURL}">${ui.notebook} ${icon('external',15)}</a>`;
function study(state={}){
  const counters=[['db',snapshot.total,ui.collected],['building',rows.length,ui.sample],['location',cities.length,ui.municipalities],['layers',snapshot.models.length,ui.models],['chart',snapshot.model.test,ui.testCases]];
  main.innerHTML=`<section class="cover">
    <div class="opening"><div class="eyebrow">${icon('cap',21)}${ui.thesis} <i></i> ${ui.ml}</div>
    <h1>${ui.title}</h1>
    <p>${ui.question}</p>
    <div class="links"><a class="go" href="#models">${ui.studyResults} ${icon('arrow')}</a><a href="#methods">${icon('book')} ${ui.methods}</a></div></div>
    <div class="photograph" role="group" aria-label="${ui.photos}"></div>
  </section>
  <section class="counts card" aria-label="${ui.sampleExperiment}">${counters.map(([ico,value,label])=>`<div><span>${icon(ico,22)}</span><div><strong>${fmt(value)}</strong>${label}</div></div>`).join('')}</section>
  <div class="studyGrid">
  <section class="card padded comparison"><div class="between"><h2>${ui.modelComparison}</h2>
  ${select('score',ui.metric,metrics.map((m,i)=>[i,m]),3)}</div>
  <div class="plotKey"><span>${ui.testSet}</span><span>${ui.foldMean}</span></div>
  <div id="comparison" aria-live="polite"></div></section>
  <section class="card padded findings"><h2>${ui.findings}</h2>
  <div><b>01</b><p><strong>${ui.bestTest}</strong>${ui.variance}</p></div>
  <div><b>02</b><p><strong>${ui.bestCV}</strong>${ui.variation}</p></div>
  <div><b>03</b><p><strong>${ui.keyFeatures}</strong>${ui.shapSummary}</p></div>
  ${explore('models',ui.allMetrics)}</section></div>
  <section class="card padded rationale"><h2>${ui.priceMeaning}</h2><p>${ui.priceNote}</p>
  <div class="links">${explore('data',ui.explore)}${explore('map',ui.viewMap)}${notebook()}</div></section>`;
  mountPhotos($('.photograph'));
  const chooser=$('[name=score]');
  if(state.chart)chooser.value=state.chart;
  chooser.onchange=()=>{
    const i=Number(chooser.value);
    const max=i===3?1:Math.max(...snapshot.models.flatMap(r=>[scoreValue(r,i),scoreValue(r,i,true)]))*1.04;
    $('#comparison').innerHTML=ordered(i).map(r=>{
      const a=scoreValue(r,i),b=scoreValue(r,i,true);
      return `<div class="pairBar"><span>${modelLabel(r[0])}</span><div>
      <div><i style="width:${100*a/max}%"></i><b>${formatScore(a,i)}</b></div>
      <div><i style="width:${100*b/max}%"></i><b>${formatScore(b,i)}</b></div></div></div>`;
    }).join('')+`<p class="muted">${metricInfo()[i]}</p>`;
  };chooser.onchange();
}
function dataset(state={}){
  const steps=[[ui.initial,1915],[ui.visible,1885],[ui.residential,1873],[ui.priceRange,1868],[ui.areaRange,1866],[ui.unique,1776]];
  main.innerHTML=`<div class="between"><h1>${ui.samplePrep}</h1>${exportButton()}</div>
  <p class="intro">${ui.sampleIntro}</p>
  <div class="studyGrid">
  <section class="card padded"><div class="between"><h2>${ui.priceDistribution}</h2>${select('transform',ui.scale,[[0,ui.euros],[1,ui.log]])}</div>
  <div id="hist"></div>
  <p>${ui.median} <b>${eur(median(rows.map(r=>r.price)))}</b>${ui.mean} <b>${eur(rows.reduce((s,r)=>s+r.price,0)/rows.length)}</b>${ui.skew}</p></section>
  <section class="card padded"><h2>${ui.sampling}</h2>
  <div class="audit">${steps.map(([label,n],i)=>`<div><span>${label}</span><em>${i?'−'+(steps[i-1][1]-n):''}</em><b>${fmt(n)}</b></div>`).join('')}</div>
  <p class="muted">${ui.duplicates}</p></section></div>
  <div class="studyGrid"><section class="card padded"><h2>${ui.areaPrice}</h2>
  ${scatter(rows.map(r=>[r.area,r.price,r.id]),false)}
  <p>${ui.correlation} <b>${ui.correlationValue}</b>${ui.correlationNote}</p></section>
  <section class="card padded"><h2>${ui.missing}</h2>
  <div class="audit">${[[ui.bathCount,'baths'],[ui.floor,'floor'],[ui.coordinates,'lat'],[ui.city,'city'],[ui.roomCount,'rooms']].map(([name,k])=>{
    const n=rows.filter(r=>r[k]==null||r[k]==='Nepoznato').length;
    return `<div><span>${name}</span><b>${n}</b><em>${fmtPct(100*n/rows.length)}</em></div>`;
  }).join('')}</div>
  <p class="muted">${ui.missingNote}</p>
  ${explore('methods',ui.imputation)}</section></div>
  <section class="card preview"><div class="cardHead"><h2>${ui.examples}</h2>${explore('listings',ui.searchAll)}</div><div id="table">${table(rows.slice(0,5))}</div></section>`;
  const choice=$('[name=transform]');
  if(state.chart)choice.value=state.chart;
  choice.onchange=()=>histogram(+choice.value);choice.onchange();
}
function histogram(log){
  const bins=24,values=rows.map(r=>r.price),counts=Array(bins).fill(0);
  const lo=log?Math.log1p(Math.min(...values)):0,hi=log?Math.log1p(Math.max(...values)):Math.max(...values);
  const bound=i=>{const x=lo+i*(hi-lo)/bins;return log?Math.expm1(x):x};
  values.forEach(v=>counts[Math.min(bins-1,Math.floor(bins*((log?Math.log1p(v):v)-lo)/(hi-lo)))]++);
  $('#hist').innerHTML=`<p class="muted">${ui.byRange} · ${log?ui.logScale:ui.linearScale}</p>
  <div class="hist">${counts.map((n,i)=>`<button aria-label="${eur(bound(i))} – ${eur(bound(i+1))}, ${ui.countLabel} ${n}" style="height:${Math.max(1,100*n/Math.max(...counts))}%;${n?"":"background:transparent"}"></button>`).join('')}</div>
  <div class="axis">${[0,8,16,24].map(i=>`<span>${language==='en'?'€'+shortAmount(bound(i)):shortAmount(bound(i))+' €'}</span>`).join('')}</div><div id="bin"></div>`;
  const bars=$$('.hist button');
  for(const b of bars)b.onclick=b.onfocus=b.onmouseenter=()=>{
    bars.forEach(x=>x.classList.toggle('selected',x===b));
    $('#bin').textContent=b.getAttribute('aria-label');
  };
  bars[counts.indexOf(Math.max(...counts))].onmouseenter();
}
function shortAmount(v){
  if(!v)return '0';
  return Math.abs(v)>=1000000 ? fmt(v/1000000)+(language==='en'?'M':' mil.') : fmt(Math.round(v/1000))+(language==='en'?'k':' hilj.');
}
function scatter(points,residual){
  const maxX=residual?Math.ceil(Math.max(...points.map(p=>p[0]))/400000)*400000:800;
  const maxY=residual?Math.ceil(Math.max(...points.map(p=>Math.abs(p[1])))/500000)*500000:3000000;
  const y=v=>residual?122-104*v/maxY:226-208*v/maxY;
  const tick=v=>fmt(v/1000);
  const caption=residual?ui.errorAxis:ui.priceAxis;
  return `<div class="scatter"><svg viewBox="0 0 570 264" role="img" aria-label="${caption}">
  ${[0,1,2,3,4].map(i=>{
    const v=maxY*(residual?1-i/2:1-i/4);
    return `<path d="M65 ${y(v)}h477" stroke="${v===0?'#71899e':'#394c60'}"/><text x="56" y="${y(v)+4}" text-anchor="end">${tick(v)}</text><text x="${65+i*119.25}" y="249" text-anchor="middle">${residual?tick(maxX*i/4):maxX*i/4}</text>`;
  }).join('')}
  ${points.map(([a,b,id])=>`<circle cx="${65+a/maxX*477}" cy="${y(b)}" r="${residual?3.7:2.8}" fill="${residual&&b<0?'#90ade4':'#64c3b3'}" fill-opacity=".52"><title>${ui.listing} ${id} · ${residual?eur(a):fmt(a)+' m²'} · ${eur(b)}</title></circle>`).join('')}
  </svg><div class="muted">${residual?ui.errorAxes:ui.priceAxes}</div></div>`;
}
function methods(state={}){
  const scores=snapshot.model.folds;
  const averageMAE=scores.reduce((sum,fold)=>sum+fold[0],0)/scores.length;
  const steps=[
    [ui.featurePrep,ui.featureText],
    [ui.holdout,ui.holdoutText],
    [ui.logTarget,ui.logText],
    [ui.tuning,ui.tuningText],
    [ui.evaluation,ui.evaluationText]
  ];
  const configs=[
    [ui.linearRegression,ui.linearSettings],
    [ui.tree,ui.treeSettings],
    ['Random Forest',ui.forestSettings],
    ['XGBoost',ui.xgbSettings],
    ['CatBoost',ui.catSettings],
    ['LightGBM',ui.lightSettings],
    ['MLP',ui.mlpSettings]
  ];
  main.innerHTML=`<div class="between"><h1>${ui.methods}</h1>${notebook()}</div>
  <p class="intro">${ui.methodIntro}</p>
  <div class="studyGrid"><section class="card padded process"><h2>${ui.pipeline}</h2>${steps.map(([name,text],i)=>`<section><span>0${i+1}</span><div><h3>${name}</h3><div>${text}</div></div></section>`).join('')}</section>
  <div class="stack"><section class="card padded"><h2>${ui.fiveFold}</h2>
  <p>${ui.foldIntro}</p>
  <div class="partition"><span>${ui.trainAndValidate}</span><span>Test · 356</span></div>
  <div id="folds" role="group" aria-label="${ui.selectFold}">${scores.map((_,i)=>`<button aria-label="${ui.fold} ${i+1}" aria-pressed="false">${i+1}<span>${ui.train}</span></button>`).join('')}</div>
  <div id="foldText" aria-live="polite" aria-atomic="true"></div>
  <p class="muted">${ui.tuningWarning}</p></section>
  <section class="card padded"><h2>${ui.settings}</h2>${configs.map(([name,desc])=>`<details><summary>${name}</summary><p>${desc}</p></details>`).join('')}${explore('models',ui.comparisonResults)}</section></div></div>`;
  const folds=$$('#folds button');
  function showFold(i){
    folds.forEach((button,index)=>{
      button.setAttribute('aria-pressed',index===i);
      button.querySelector('span').textContent=index===i?ui.validate:ui.train;
    });
    const difference=scores[i][0]-averageMAE;
    $('#foldText').innerHTML=`<h3>${ui.foldHeading} ${i+1}</h3>
      <dl>${['MAE','RMSE','MAPE','R²'].map((name,k)=>`<div><dt>${name}</dt><dd>${formatScore(scores[i][k],k)}</dd></div>`).join('')}</dl>
      <p>${ui.difference} <b>${eur(Math.abs(difference))} ${difference>0?ui.higher:ui.lower}</b> ${ui.overall} (${eur(averageMAE)}).</p>`;
  }
  folds.forEach((button,i)=>button.onclick=()=>showFold(i));
  showFold(state.fold??0);
  $$('main details').forEach((el,i)=>el.open=!!state.details?.[i]);
}
function results(state={}){
  const model=snapshot.model;
  const byId=new Map(rows.map(r=>[r.id,r]));
  const points=model.holdout.map(([id,price])=>[price,byId.get(id).price-price,id]);
  const names={area_sqm:ui.area,distance:ui.distance,density:ui.density,municipality:ui.city,elevator:ui.lift,bathrooms_num:ui.baths,heating:ui.heat,floor_num:ui.floor,rooms_num:ui.roomCount,extras:ui.extras,neighborhood:ui.hood,typology:ui.type,is_new:ui.newBuild,basement:ui.basement,balcony:ui.balcony,terrace:ui.terrace,furnished:ui.furnishedFeature};
  const shap=Object.entries(model.importance).sort((a,b)=>b[1]-a[1]);
  const baseline=scoreValue(snapshot.models.find(r=>r[0]==='Linear Regression'),0);
  main.innerHTML=`<div class="between"><h1>${ui.studyResults}</h1>${notebook()}</div>
    <p class="intro">${ui.baseline} <b>${eur(baseline-model.score[0])}</b> ${ui.perListing} ${fmtPct(100*(1-model.score[0]/baseline))}.</p>
    <section class="card preview"><div class="cardHead"><h2>${ui.byModel}</h2>${select('evaluation',ui.evaluationSet,[[0,ui.testSet],[1,ui.crossValidation]])}</div>
    <div id="scores"></div><p class="tableInfo"></p></section>
    <div class="studyGrid analysis">
    <section class="card padded"><h2>${ui.errors}</h2>${scatter(points,true)}
    <p>${ui.residualNote}</p>
    <p>${ui.medianError} <b>${eur(median(points.map(p=>Math.abs(p[1]))))}</b>${ui.largeErrors} ${eur(model.score[0])} ${ui.impact}</p></section>
    <section class="card padded"><h2>${ui.influence}</h2>
    <p class="muted">${ui.shap}</p>
    <div class="shap">${shap.map(([key,v])=>`<div><span>${names[key]}</span><i style="width:${100*v/shap[0][1]}%"></i><b>${fixed(v,4)}</b></div>`).join('')}</div>
    <button id="allShap" class="textLink" aria-expanded="false">${ui.showFeatures}</button>
    <p class="muted">${ui.contribution}</p></section></div>
    <section class="card padded rationale"><h2>${ui.limitations}</h2>
    <p>${ui.conclusion}</p>
    <p>${ui.future}</p>
    <div class="links">${explore('estimator',ui.tryModel)}${explore('methods',ui.protocol)}</div></section>`;
  $('#allShap').onclick=e=>{
    const on=$('.shap').classList.toggle('all');
    e.target.setAttribute('aria-expanded',on);e.target.textContent=on?ui.hideFeatures:ui.showFeatures;
  };
  const choice=$('[name=evaluation]');
  if(state.expanded)$('#allShap').click();
  if(state.chart)choice.value=state.chart;
  choice.onchange=()=>{
    const cv=choice.value==='1';
    const labels=['MAE (€)','RMSE (€)','MAPE (%)','R²'];
    $('#scores').innerHTML=`<div class="scroll"><table><thead><tr><th>Model</th>${labels.map(m=>`<th>${m}</th>`).join('')}</tr></thead>
    <tbody>${ordered(3,cv).map(row=>`<tr><td><b>${modelLabel(row[0])}</b></td>${labels.map((label,i)=>{
      const f=n=>i<2?fmt(n):fixed(n,i===2?2:4);
      return `<td data-label="${label}">${f(scoreValue(row,i,cv))}${cv?' ± '+f(scoreValue(row,i,true,true)):''}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>`;
    $('.tableInfo').textContent=(cv?ui.cvCaption:ui.testCaption)+ui.readingScores;
  };choice.onchange();
}
function about(){
  openDialog(ui.credits,`<h3>${ui.overview}</h3><p>${ui.aboutStudy}</p><div class="links">${notebook()}<a class="textLink" href="${repoURL}" target="_blank" rel="noopener">${ui.repository} ${icon('external',15)}</a></div>
    <h3>${ui.data}</h3><p>${ui.aboutData}</p>
    <h3>${ui.photos}</h3><p>${ui.aboutPhotos}</p>
    ${coverPhotos().map(p=>`<p class="muted"><a class="textLink" href="${photoSource(p)}" target="_blank" rel="noopener">${p.name} ${icon('external',15)}</a>
      ${p.author} · <a href="https://creativecommons.org/licenses/${p.license}/" target="_blank" rel="noopener">CC ${p.license.toUpperCase().replace('/',' ')}</a></p>`).join('')}
    <h3>${ui.mapData}</h3><p class="muted"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></p>`);
}
