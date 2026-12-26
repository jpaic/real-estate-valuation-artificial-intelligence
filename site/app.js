'use strict';
const $ = (q, root=document) => root.querySelector(q);
const $$ = (q, root=document) => [...root.querySelectorAll(q)];
const paths = {
  pause:'M8 5v14M16 5v14',play:'M7 4l12 8-12 8z',
  code:'m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
  cap:'m1 9 11-5 11 5-11 5z M5 11v6q7 5 14 0v-6M22 10v7',
  chart:'M4 4v16h17M9 16v-5m5 5V5m5 11V8',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  db:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 1 0 18 0V6M3 12a9 3 0 1 0 18 0',

  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2zM8 6h8v3H8zM8 13h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1M16 17h.1',
  layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  location:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  building:'M2 21h20M5 21V3h10v18m0-13h5v13M8.5 7h.2m3 0h.2M8.5 11h.2m3 0h.2M8.5 15h.2m3 0h.2M10 21v-3',
  house:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  filter:'M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zM14 15h4v4h-4z',
  down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
  euro:'M19 6a8 8 0 1 0 0 12M3 10h12M3 14h10',
  area:'M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6M8 16l8-8m-4 0h4v4M8 12v4h4',
  tag:'M3 3h9l10 10-9 9L3 12zM9.5 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  expand:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',close:'m6 6 12 12M6 18 18 6',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5',
  arrow:'M3 12h17m-6-6 6 6-6 6',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
  rooms:'M2 19V6m0 11h20v2m0-2v-5q0-2-2-2h-9v7M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  sort:'M8 20V4L4 8m12-4v16l4-4',external:'M14 3h7v7m0-7L10 14M9 5H4v15h15v-5'
};
function icon(id,size=18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
}
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt = n=>Number(n).toLocaleString(locale,{maximumFractionDigits:1});
const eur = n=>language==='en'?'€'+fmt(Math.round(n)):fmt(Math.round(n))+' €';
const unique = values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sr-Latn'));
const median = a=>{a.sort((a,b)=>a-b);return (a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2};
const norm = s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','dj');
const types = {'Samostalna porodična vila':'Vila','Samostalna porodična kuća':'Kuća','Višeporodična kuća':'Kuća','Vikendica':'Kuća','Seosko imanje':'Kuća','sobe':'Soba','Duplex':'Dupleks','Penthaus':'Penthaus','Garsonjera':'Garsonjera'};
const amenities=['lift','balcony','terrace','basement','furnished'];
const typeKeys={Stan:'apartment',Vila:'villa','Kuća':'house',Soba:'room',Dupleks:'duplex',Penthaus:'penthouse',Garsonjera:'studio'};
const typeLabel=key=>ui[typeKeys[key]];
const cityLabel=key=>key==='Nepoznato'?ui.unknown:key;
const displayRooms=value=>value?String(value).replace('.',language==='sr'?',':'.'):'—';
const heating=()=>({Autonomo:ui.individual,Centralizzato:ui.central,Assente:ui.noHeat});
if(typeof snapshot==='undefined'){
  $('#main').innerHTML=`<h1>${ui.missingData}</h1><p>${ui.buildHint} <code>python site/build.py</code>.</p>`;
  throw new Error('Missing snapshot.js');
}
const rows=snapshot.records.map(([id,city,hood,typology,price,area,rooms,baths,floor,fresh,lat,lon,distance,heat,...features])=>
  ({id,city:city||'Nepoznato',hood,typology,price,area,rooms,baths,floor,fresh,lat,lon,distance,heat,features,
    type:types[typology]||'Stan',unit:price/area}));
const cities=unique(rows.map(r=>r.city)).filter(v=>v!=='Nepoznato');
const categories=()=>unique(rows.map(r=>r.type)).map(k=>[k,typeLabel(k)]).sort((a,b)=>a[1].localeCompare(b[1],locale));
const exportButton=()=>'<button class="primary" data-action="export">'+icon('download')+ui.export+'</button>';
let filters={}, filtered=rows, route='', rank='unit', order='price', direction=-1, page=0, query='';
const modal=$('#modal');
const main=$('main');
function options(values,selected=''){
  return values.map(x=>{
    const [v,l]=Array.isArray(x)?x:[x,x];
    return `<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(l)}</option>`;
  }).join('');
}
function select(name,label,values,value,ico=''){
  return `<div class="select">${ico?icon(ico):''}<select name="${name}" aria-label="${label}">${options(values,value)}</select>${icon('down',15)}</div>`;
}
const roomOptions=()=>[['',ui.roomCount],['1',ui.one],['1.5',ui.oneHalf],['2',ui.two],['2.5',ui.twoHalf],['3',ui.three],['3.5',ui.threeHalf],['4',ui.four],['5',ui.five]];
function controlBar(){
  const more=Object.keys(filters).filter(k=>!['city','type','rooms'].includes(k)).length;
  return `<div class="filters">
    ${select('city',ui.city,[['',ui.allCities],...cities,['Nepoznato',ui.unknown]],filters.city,'building')}
    ${select('type',ui.propertyType,[['',ui.allTypes],...categories()],filters.type,'house')}
    ${select('rooms',ui.roomCount,roomOptions(),filters.rooms,'rooms')}
    <button data-action="filter">${icon('filter')}${ui.filters}${more?' ('+more+')':''}</button>
    ${Object.keys(filters).length?`<button class="reset" data-action="clear">${ui.reset}</button>`:''}
  </div>`;
}
function matches(r){
  const f=filters;
  return (!f.city||r.city===f.city) && (!f.type||r.type===f.type) &&
    (!f.rooms||(f.rooms==='5'?parseFloat(r.rooms)>=5:parseFloat(r.rooms)===+f.rooms)) &&
    (!f.minPrice||r.price>=+f.minPrice) && (!f.maxPrice||r.price<=+f.maxPrice) &&
    (!f.minArea||r.area>=+f.minArea) && (!f.maxArea||r.area<=+f.maxArea) &&
    (!f.new||r.fresh) && amenities.every((a,i)=>!f[a]||r.features[i]);
}
function filterDialog(){
  const range=(key,label)=>`<fieldset><legend>${label}</legend><div class="pair">${['min','max'].map(s=>
    `<input type="number" name="${s+key}" placeholder="${s==='min'?'Minimum':ui.maximum}" aria-label="${s} ${label}" min="0" step="any" value="${filters[s+key]||''}">`).join('')}</div></fieldset>`;
  openDialog(ui.filters,`<form id="advanced">${range('Price',ui.priceEuro)}${range('Area',ui.areaUnit)}
  <fieldset><legend>${ui.details}</legend><div class="checks">${['new',...amenities].map(a=>
    `<label><input type="checkbox" name="${a}" ${filters[a]?'checked':''}>${a==='new'?ui.newBuild:ui[a]}</label>`).join('')}</div></fieldset>
  <p class="muted">${ui.amenityNote}</p>
  <div class="between"><button type="button" data-action="clearMore">${ui.resetSelection}</button><button class="primary">${ui.apply}</button></div></form>`);
  const form=$('#advanced');
  form.oninput=()=>{form.maxPrice.setCustomValidity(''); form.maxArea.setCustomValidity('')};
  form.onsubmit=e=>{
    e.preventDefault();
    for(const key of ['Price','Area']){
      const max=form['max'+key];
      if(max.value && +form['min'+key].value>+max.value){
        max.setCustomValidity(ui.invalidRange);max.reportValidity();return;
      }
    }
    filters={city:filters.city,type:filters.type,rooms:filters.rooms,...Object.fromEntries(new FormData(form))};
    applyFilters();
  };
}
function applyFilters(){
  filters=Object.fromEntries(Object.entries(filters).filter(([,v])=>v));
  filtered=rows.filter(matches);page=0;
  modal.close(); render();
}
function openDialog(title,content,wide=false){
  modal.className=wide?'wide':'';
  modal.innerHTML=`<div class="between"><h2 id="modal-title">${esc(title)}</h2><button aria-label="${ui.close}" data-action="close" class="icon">${icon('close',21)}</button></div>${content}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function mini(key,desc){
  if(filtered.length<2)return '';
  let counts;
  if(key==='count'){
    const groups=new Map();
    for(const r of filtered)groups.set(r.city,(groups.get(r.city)||0)+1);
    counts=[...groups.values()];
  }else{
    const a=filtered.map(r=>Math.log(r[key])).sort((a,b)=>a-b);
    const lo=a[Math.floor(a.length*.02)],hi=a[Math.floor(a.length*.98)];
    counts=Array(20).fill(0);
    for(const v of a)counts[Math.min(19,Math.max(0,Math.floor(20*(v-lo)/(hi-lo||1))))]++;
  }
  const peak=Math.max(...counts),w=104/counts.length;
  return `<svg class="mini" viewBox="0 0 104 42" role="img" aria-label="${desc}"><title>${desc}</title>${counts.map((n,i)=>{
    const h=Math.max(2,40*n/peak);
    return `<rect x="${i*w}" y="${42-h}" width="${Math.min(6,w-1.7)}" height="${h}" rx="1.5" fill="currentColor" opacity="${.28+.66*n/peak}"/>`;
  }).join('')}</svg>`;
}
function stats(){
  const med=k=>median(filtered.map(r=>r[k]));
  const data=[['building',ui.count,fmt(filtered.length),'count',ui.cityCounts],
    ['tag',ui.medianPrice,eur(med('price')),'price',ui.askingDistribution],
    ['euro',ui.medianUnit,eur(med('unit')),'unit',ui.unitDistribution],
    ['area',ui.medianArea,fmt(med('area'))+' m²','area',ui.areaDistribution]];
  return `<div class="stats">${data.map(([i,l,v,k,d])=>`<div class="card stat"><div><span>${icon(i,19)}</span>${l}</div><div><strong>${filtered.length||k==='count'?v:'—'}</strong>${mini(k,d)}</div></div>`).join('')}</div>`;
}
const ranks=()=>[['unit',ui.unit],['price',ui.price],['area',ui.area],['count',ui.count]];
function ranking(all=false){
  const values=cities.map(city=>{
    const a=filtered.filter(r=>r.city===city);
    return {city,n:a.length,v:rank==='count'?a.length:median(a.map(r=>r[rank]))};
  }).filter(g=>g.n).sort((a,b)=>b.v-a.v);
  if(!values.length)return `<p class="muted">${ui.noCity}</p>`;
  return `<div class="bars">${values.slice(0,all?undefined:7).map(({city,n,v})=>
    `<button data-action="municipality" data-value="${esc(city)}" title="${esc(city)} · ${ui.countLabel} ${n}"><span>${esc(city)}</span><i><b style="width:${100*v/values[0].v}%"></b></i><strong>${rank==='count'?fmt(v):rank==='area'?fmt(v)+' m²':eur(v)}</strong></button>`).join('')}</div>
    ${!all&&values.length>7?`<button class="textLink" data-action="all">${ui.allCities} (${values.length}) ${icon('arrow',16)}</button>`:''}`;
}
function empty(){
  return `<div class="empty"><h2>${ui.noMatches}</h2><p>${ui.widen}</p><button class="primary" data-action="clear">${ui.clearFilters}</button></div>`;
}
function overview(state={}){
  main.innerHTML=`<section class="mapIntro"><div class="between"><h1>${ui.mapTitle}</h1>${exportButton()}</div><p class="intro">${ui.mapIntro} ${fmt(filtered.filter(r=>r.lat).length)} ${ui.of} ${fmt(filtered.length)} ${ui.selected}</p>${controlBar()}</section>${stats()}
    ${filtered.length?`<div class="dashboard">
      <section class="card mapCard"><div class="cardHead"><h2>${ui.listingMap}</h2>
      <div class="mapTools">${select('mapMetric',ui.colors,ranks().slice(0,3),mapMetric)}<button class="icon bordered" data-action="expand" aria-label="${ui.expand}">${icon('expand',17)}</button></div></div>
      <div id="mapHome"><div id="map"></div></div></section>
      <section class="card ranking"><div class="cardHead"><h2 title="${ui.cityMedians}">${ui.byCity}</h2>${select('metric',ui.rankBy,ranks(),rank)}</div>
      <div id="rank">${ranking()}</div></section></div>
      <section class="card preview"><div class="cardHead"><h2>${ui.listings}</h2><a class="textLink" href="#listings">${ui.allListings} ${icon('arrow',16)}</a></div><div id="table">${table(filtered.slice(0,5))}</div></section>`:empty()}`;
  if(filtered.length) mountMap($('#map'),filtered,state.viewport);
}

function table(data,sortable=false){
  const heads=[['type',ui.type],['city',ui.city],['area',ui.area],['rooms',ui.rooms],['price',ui.price],['unit',ui.unit]];
  return `${sortable?`<div class="mobileSort">${select('mobileOrder',ui.sort,heads,order)}
    <button class="icon bordered" data-action="sort" data-value="${order}" aria-label="${ui.reverse}">${direction===1?'↑':'↓'}</button></div>`:''}<div class="scroll"><table><thead><tr>${heads.map(([k,l])=>
    `<th ${sortable&&order===k?'aria-sort="'+(direction===1?'ascending':'descending')+'"':''}>${sortable?`<button data-action="sort" data-value="${k}">${l}${k===order?(direction===1?' ↑':' ↓'):icon('sort',13)}</button>`:l}</th>`).join('')}<th></th></tr></thead>
    <tbody>${data.map(r=>`<tr data-action="detail" data-value="${r.id}"><td><button>${typeLabel(r.type)}${r.fresh?` <small>${ui.newListing}</small>`:''}</button><div class="sub">${esc(r.hood||ui.unknownLocation)}</div></td><td>${esc(cityLabel(r.city))}</td><td>${fmt(r.area)} m²<span class="mobileRooms">${r.rooms?' · '+ui.rooms+' '+esc(displayRooms(r.rooms)):''}</span></td><td>${esc(displayRooms(r.rooms))}</td><td><b>${eur(r.price)}</b></td><td>${eur(r.unit)}</td><td>${icon('right',16)}</td></tr>`).join('')}</tbody></table></div>`;
}
function detail(id){
  const r=rows.find(x=>x.id===+id);
  const fields=[[ui.price,eur(r.price)],[ui.unit,eur(r.unit)],[ui.area,fmt(r.area)+' m²'],[ui.rooms,displayRooms(r.rooms)],[ui.baths,r.baths],[ui.floor,r.floor==null?null:fmt(r.floor)],[ui.heat,heating()[r.heat]],[ui.newBuild,r.fresh?ui.yes:ui.no]];
  openDialog(typeLabel(r.type)+' · '+cityLabel(r.city),`<p>${esc(r.hood||ui.unknownHood)}</p>
    <dl>${fields.map(([l,v])=>`<div><dt>${l}</dt><dd>${esc(v??'—')}</dd></div>`).join('')}</dl>
    <h3>${ui.amenities}</h3><p>${amenities.filter((_,i)=>r.features[i]).map(a=>ui[a]).join(' · ')||ui.noData}</p>
    <p class="muted">${ui.listingNumber} ${id} ${ui.stale}</p>`);
}
function listed(){
  const q=norm(query.trim());
  return filtered.filter(r=>norm([...messages[typeKeys[r.type]],r.city,cityLabel(r.city),r.hood,r.id].join(' ')).includes(q)).sort((a,b)=>{
    if(order==='type')return direction*typeLabel(a.type).localeCompare(typeLabel(b.type),locale);
    if(order==='rooms') return direction*((parseFloat(a.rooms)||0)-(parseFloat(b.rooms)||0));
    return direction*(typeof a[order]==='number'?a[order]-b[order]:a[order].localeCompare(b[order]));
  });
}
function fillTable(){
  const data=listed(), size=15;
  const pages=Math.ceil(data.length/size);
  $('#total').textContent=ui.listings+' ('+fmt(data.length)+')';
  $('#table').innerHTML=data.length?table(data.slice(page*size,(page+1)*size),true)+`
    <div class="pager"><button class="icon bordered" aria-label="${ui.previous}" data-action="prev" ${!page?'disabled':''}>${icon('left')}</button>${ui.page} ${page+1} ${ui.of} ${pages}<button class="icon bordered" aria-label="${ui.next}" data-action="next" ${page+1>=pages?'disabled':''}>${icon('right')}</button></div>`:empty();
}
function listings(){
  main.innerHTML=`<div class="between"><h1>${ui.browse}</h1>${exportButton()}</div><a class="textLink back" href="#data">← ${ui.analysis}</a>${controlBar()}<section class="card preview"><div class="cardHead"><h2 id="total"></h2><label class="search">${icon('search')}<input aria-label="${ui.search}" type="search" placeholder="${ui.searchHint}" value="${esc(query)}"></label></div><div id="table"></div></section>`;
  $('.search input').oninput=e=>{query=e.target.value;page=0;fillTable()};
  fillTable();
}
function predict(numbers,strings){
  const {scale,mean,cats,trees}=snapshot.model;
  const x=numbers.map((n,i)=>(n-mean[i])/scale[i]);
  cats.forEach((group,i)=>group.forEach(v=>x.push(Number(v===strings[i]))));
  let sum=0;
  for(let node of trees){
    while(Array.isArray(node))node=node[x[node[0]]<=node[1]?2:3];
    sum+=node;
  }
  return Math.expm1(sum);
}
function estimator(state={}){
  const field=(l,n,opts,v)=>`<label>${l}${select(n,l,opts,v)}</label>`;
  const input=(l,n,v,min,max,step=1)=>`<label>${l}<input name="${n}" type="number" required min="${min}" max="${max}" value="${v}" step="${step}"></label>`;
  main.innerHTML=`<h1>${ui.demoTitle}</h1><p class="intro">${ui.demoIntro}</p>
  <div class="dashboard estimator"><form class="card padded" id="estimate"><h2>${ui.features}</h2>
  <div class="pair">
    ${field(ui.city,'city',cities,'Vračar')}${field(ui.hood,'hood',[])}
    ${field(ui.propertyType,'type',categories(),'Stan')}${input(ui.areaUnit,'area',75,10,1000,.1)}
    ${input(ui.rooms,'rooms',3,1,12,.5)}${input(ui.baths,'baths',1,1,5)}
    ${input(ui.floor,'floor',2,-1,50,.5)}${field(ui.heat,'heat',Object.entries(heating()),'Centralizzato')}</div>
    <h3>${ui.listingAmenities}</h3><div class="checks">${[ui.newBuild,...amenities.map(a=>ui[a])].map((a,i)=>`<label><input type="checkbox" name="opt${i}" ${[1,3].includes(i)?'checked':''}>${a}</label>`).join('')}</div>
    <button class="primary">${ui.calculate} ${icon('arrow')}</button></form>
    <section class="card padded" id="result" aria-live="polite"></section></div>`;
  const form=$('#estimate');
  function neighborhoods(){
    const hoods=unique(rows.filter(r=>r.city===form.city.value).map(r=>r.hood));
    form.hood.innerHTML=options(hoods);
  }
  if(state.inputs)form.city.value=state.inputs.get('city');
  neighborhoods();
  if(state.inputs)for(const field of form.elements){
    if(field.type==='checkbox')field.checked=state.inputs.has(field.name);
    else if(field.name)field.value=state.inputs.get(field.name);
  }
  function update(){
    const f=Object.fromEntries(new FormData(form));
    const group=rows.filter(r=>r.hood===f.hood && r.city===f.city);
    const dist=median(group.map(r=>r.distance));
    const features=amenities.map((_,i)=>f['opt'+(i+1)]?'navedeno':'nije navedeno');
    const typical=['Stan','Jednosoban stan','Dvosobni stan','Trosobni stan','Četvorosobni stan'];
    const typology=f.type==='Stan'?typical[+f.rooms]||'Stan':rows.find(r=>r.type===f.type).typology;
    const value=predict([+f.area,+f.rooms,+f.baths,+f.floor,features.filter(a=>a==='navedeno').length,dist,f.rooms/f.area,+!!f.opt0],
      [typology,f.heat,f.city,f.hood,...features]);
    const similar=group.filter(r=>r.type===f.type && Math.abs(r.area/f.area-1)<=.25);
    $('#result').innerHTML=`<div class="eyebrow">${ui.estimate}</div><div class="price">${eur(Math.round(value/100)*100)}</div><p>${eur(value/f.area)} ${ui.perUnit} · ${esc(f.city)}</p>
    <hr><h3>${ui.nearby}</h3>
    <p>${similar.length?`${ui.similar} ${similar.length}${ui.similarMedian} <b>${eur(median(similar.map(r=>r.price)))}</b>.`:ui.noneNearby}</p>
    <p class="muted">${ui.approximation} (${fmt(dist)} km)${ui.assumptions}</p>
    <hr><h3>${ui.howAccurate}</h3><p>${ui.onTest} ${snapshot.model.test} ${ui.testMape} ${fmtPct(snapshot.model.score[2])}${ui.individualError}</p>
    <p class="muted">${ui.demoNote}</p><a href="#models" class="textLink">${ui.compare} ${icon('arrow',16)}</a>`;
  }
  form.oninput=()=>{$('#result').innerHTML=`<h2>${ui.changed}</h2><p>${ui.recalculate}</p>`};
  form.city.onchange=neighborhoods;
  form.onsubmit=e=>{e.preventDefault();update();if(innerWidth<=960)$('#result').scrollIntoView({block:'start'})};
  if(state.dirty)form.oninput();else update();
}
function download(){
  const data=route==='listings'?listed():route==='map'?filtered:rows;
  if(!data.length){$('#notice').textContent=ui.noExport;setTimeout(()=>$('#notice').textContent='',3000);return}
  const lines=[['sample_id','municipality','neighborhood','type','area_sqm','rooms','bathrooms','price_eur','eur_per_sqm','new_build'],
    ...data.map(r=>[r.id,cityLabel(r.city),r.hood,typeLabel(r.type),r.area,r.rooms,r.baths,r.price,r.unit.toFixed(2),r.fresh])];
  const csv=lines.map(line=>line.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  a.download='kvadrat-belgrade-'+data.length+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const views={overview:study,data:dataset,methods,models:results,map:overview,listings,estimator};
function render(state){
  clearInterval(photoTimer);
  route=Object.hasOwn(views,location.hash.slice(1))?location.hash.slice(1):'overview';
  $$('nav a').forEach(a=>a.hash==='#'+(route==='listings'?'data':route)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.title=$('nav [aria-current]').textContent+' · Kvadrat '+ui.cityName;
  destroyMap();views[route](state);
}
const languageMenu=$('.languageMenu');
function closeLanguages(){
  languageMenu.open=false;
  $('#language').focus({preventScroll:true});
}
document.addEventListener('click',event=>{
  if(!languageMenu.contains(event.target))languageMenu.open=false;
});
document.addEventListener('keydown',event=>{
  if(languageMenu.open&&event.key==='Escape')closeLanguages();
});
languageMenu.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!languageMenu.contains(event.relatedTarget))languageMenu.open=false;
});
for(const button of $$('[data-language]'))button.onclick=()=>{
  closeLanguages();
  if(button.dataset.language===language)return;
  const form=$('#estimate');
  const state={
    viewport:$('#map')?.getViewport?.(),
    inputs:form&&new FormData(form),dirty:form&&!$('#result .price'),
    fold:$$('#folds button').findIndex(el=>el.getAttribute('aria-pressed')==='true'),
    details:$$('main details').map(el=>el.open),
    expanded:!!$('.shap.all'),
    chart:$('select[name=score],select[name=transform],select[name=evaluation]')?.value
  };
  setLanguage(button.dataset.language);
  try{localStorage.setItem('kvadrat.language',language)}catch{/* The current tab still works. */}
  render(state);
};
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.closest('.filters')){filters[t.name]=t.value;applyFilters()}
  if(t.name==='mobileOrder'){order=t.value;page=0;fillTable()}
  if(t.name==='metric'){rank=t.value;$('#rank').innerHTML=ranking()}
  if(t.name==='mapMetric'){mapMetric=t.value;const expanded=$('.expanded');mountMap($('#map'),filtered);if(expanded)toggleMap()}
});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el)return;
  const v=el.dataset.value;
  switch(el.dataset.action){
    case 'about':about();break;
    case 'export':download();break;
    case 'filter':filterDialog();break;
    case 'clearMore':$$('#advanced input').forEach(i=>{i.setCustomValidity('');if(i.type==='checkbox')i.checked=false;else i.value=''});break;
    case 'clear':filters={}; query='';applyFilters();break;
    case 'close':modal.close();break;
    case 'all':openDialog(ui.municipalities+' · '+ranks().find(x=>x[0]===rank)[1],ranking(true),true);break;
    case 'municipality':filters.city=v;query='';applyFilters();location.hash='listings';break;
    case 'detail':detail(v);break;
    case 'prev':case 'next':page+=el.dataset.action==='next'?1:-1;fillTable();$('.preview').scrollIntoView();break;
    case 'sort':direction=v===order?-direction:1;order=v;page=0;fillTable();break;
    case 'expand':toggleMap();break;
  }
});
modal.addEventListener('click',e=>{if(e.target===modal && !modal.matches(':hover'))modal.close()});
window.addEventListener('hashchange',()=>{modal.close();query='';page=0;render();window.scrollTo(0,0)});
render();
