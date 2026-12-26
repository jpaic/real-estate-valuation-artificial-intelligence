'use strict';
let mapMetric='unit', destroyMap=()=>{}, toggleMap=()=>{};
const basePaths={};
const palettes=['#84adf4','#61ceb5','#eab477','#e78c96'];
const breaks={unit:[2000,3000,4000],price:[150000,250000,400000],area:[50,80,120]};
const labels=[
  ['Zemun',20.373,44.846],['Novi Beograd',20.393,44.808],['Stari Grad',20.461,44.822],
  ['Vračar',20.475,44.798],['Zvezdara',20.513,44.794],['Voždovac',20.485,44.765],
  ['Čukarica',20.409,44.767],['Rakovica',20.438,44.74],['Savski Venac',20.45,44.784],
  ['Palilula',20.501,44.821],['Surčin',20.294,44.793],['Borča',20.457,44.87],
  ['Batajnica',20.269,44.907],['Grocka',20.714,44.67],['Sopot',20.574,44.521],
  ['Obrenovac',20.2,44.65],['Barajevo',20.416,44.58],['Mladenovac',20.7,44.44],['Lazarevac',20.26,44.38]
];
function project(x,y){
  const m=6378137, k=Math.PI/180;
  return [(m*x*k-2270000)/5,(5590000-m*Math.asinh(Math.tan(y*k)))/5];
}
function mountMap(root,selection,viewport){
  destroyMap();
  const cut=breaks[mapMetric];
  const marks=selection.filter(r=>r.lat&&r.lon).map(r=>({
    r,pos:project(r.lon,r.lat),color:palettes[cut.filter(n=>r[mapMetric]>=n).length]
  }));
  const tools=$('.mapTools',root.closest('.mapCard'));
  tools.style.display=marks.length?'':'none';
  if(!marks.length){toggleMap=()=>{};root.innerHTML=`<div class="empty">${ui.noCoords}</div>`;return}
  if(!basePaths.water)for(const [key,value] of Object.entries(geography))basePaths[key]=new Path2D(value);
  const unit=n=>mapMetric==='area'?n+' m²':mapMetric==='price'?(language==='en'?'€'+n/1000+'k':n/1000+' hilj. €'):eur(n);
  root.innerHTML=`<div class="mapArea">
    <canvas tabindex="0" aria-label="${ui.mapCount} ${fmt(marks.length)}${ui.mapKeys}"></canvas>
    <div class="zoom"><button aria-label="${ui.zoomIn}">${icon('plus',19)}</button><button aria-label="${ui.zoomOut}">${icon('minus',19)}</button><button aria-label="${ui.fit}" title="${ui.fit}">${icon('target')}</button></div>
    <div class="tip" hidden></div>
    <div class="credits"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></div>
  </div>
  <div class="legend">${['< '+unit(cut[0]),unit(cut[0])+' – '+unit(cut[1]),unit(cut[1])+' – '+unit(cut[2]),unit(cut[2])+'+'].map((l,i)=>
    `<span><i style="background:${palettes[i]}"></i>${l}</span>`).join('')}</div>`;
  const canvas=$('canvas',root),ctx=canvas.getContext('2d'), tip=$('.tip',root);
  const card=root.closest('.mapCard'),expand=$('[data-action=expand]',card);
  let w,h,cx,cy,scale,drag,frame,initial=true;
  root.getViewport=()=>scale?{cx,cy,scale}:undefined;
  const layers=['header','footer','.mapIntro','.stats','.ranking','.preview'];
  function isolate(on){
    for(const sel of layers){const el=$(sel);if(el)el.inert=on}
  }
  const screen=([x,y])=>[(x-cx)*scale+w/2,(y-cy)*scale+h/2];
  function fit(){
    const xs=marks.map(m=>m.pos[0]),ys=marks.map(m=>m.pos[1]);
    const x=Math.min(...xs),y=Math.min(...ys),dx=Math.max(...xs)-x,dy=Math.max(...ys)-y;
    cx=x+dx/2;cy=y+dy/2;
    scale=Math.min(.85,(w-58)/(dx||1),(h-58)/(dy||1));
    schedule();
  }
  function resize(){
    const ratio=Math.min(window.devicePixelRatio||1,2);
    w=canvas.offsetWidth;h=canvas.offsetHeight;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.scale(ratio,ratio);
    if(initial){
      initial=false;
      if(viewport)({cx,cy,scale}=viewport);
      else if(new Set(marks.map(m=>m.r.city)).size<=2||marks.length<=12)fit();
      else{
        [cx,cy]=project(20.438,44.805);
        scale=Math.max(.101,Math.min(w/4380,h/2650));
      }
    }
    schedule();
  }
  function schedule(){tip.hidden=true;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
  function draw(){
    ctx.fillStyle='#273644';ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
    for(const [layer,color] of [['urban','#30404f'],['wood','#254143'],['grass','#2f4848'],['water','#1a506c']]){
      ctx.fillStyle=color;ctx.fill(basePaths[layer]);
    }
    ctx.lineJoin=ctx.lineCap='round';
    for(const [layer,width,color] of [['small',.98,'#40505f'],['medium',1.65,'#4b5b68'],['major',3.5,'#334453'],['major',2.6,'#586773'],['main',4.3,'#52616a'],['main',3,'#78838a']]){
      ctx.lineWidth=width*Math.max(.45,Math.min(1.8,Math.sqrt(scale/.15)))/scale;
      ctx.strokeStyle=color;ctx.stroke(basePaths[layer]);
    }
    ctx.restore();
    const radius=Math.min(7,Math.max(2.8,4.45*Math.sqrt(scale/.145)));
    for(const m of marks){
      const [x,y]=screen(m.pos);m.x=x;m.y=y;
      if(x< -8||x>w+8||y< -8||y>h+8)continue;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
      ctx.fillStyle=m.color+'dc';ctx.fill();ctx.strokeStyle='#1e303edb';ctx.lineWidth=1;ctx.stroke();
    }
    const used=[];
    ctx.textAlign='center';ctx.lineWidth=3.4;ctx.lineJoin='round';
    for(const [name,lon,lat] of labels){
      const [x,y]=screen(project(lon,lat));
      if(x<22||x>w-22||y<15||y>h-8||used.some(([a,b])=>Math.abs(a-x)<94&&Math.abs(b-y)<21))continue;
      used.push([x,y]);ctx.strokeStyle='#162231f2';ctx.fillStyle='#dce4ec';
      ctx.font='650 11px Inter, sans-serif';ctx.strokeText(name,x,y);ctx.fillText(name,x,y);
    }
    if(scale>.072){
      ctx.fillStyle='#a6c8e0';ctx.font='italic 12px Inter, sans-serif';
      for(const [name,lon,lat,angle] of [[ui.danube,20.474,44.84,.2],['Sava',20.424,44.793,.53]]){
        ctx.save();ctx.translate(...screen(project(lon,lat)));ctx.rotate(angle);ctx.fillText(name,0,0);ctx.restore();
      }
    }
  }
  function zoom(factor){
    scale=Math.min(2.5,Math.max(.009,scale*factor));schedule();
  }
  function clamp(){
    const [left,top]=project(20.04,45.1),[right,bottom]=project(20.9,44.27);
    cx=Math.min(right,Math.max(left,cx));cy=Math.min(bottom,Math.max(top,cy));schedule();
  }
  const buttons=$$('.zoom button',root);
  buttons[0].onclick=()=>zoom(1.5);buttons[1].onclick=()=>zoom(1/1.5);buttons[2].onclick=fit;
  canvas.onkeydown=e=>{
    const d=55/scale;
    switch(e.key){
      case '+':case '=':zoom(1.5);break;case '-':zoom(1/1.5);break;
      case 'ArrowLeft':cx-=d;break;case 'ArrowRight':cx+=d;break;
      case 'ArrowUp':cy-=d;break;case 'ArrowDown':cy+=d;break;
      default:return;
    }
    clamp();e.preventDefault();
  };
  const nearest=e=>{
    let match,min=11;
    for(const m of marks){
      const d=Math.hypot(m.x-e.offsetX,m.y-e.offsetY);
      if(d<=min){min=d;match=m}
    }
    return match;
  };
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);drag={x:e.offsetX,y:e.offsetY,cx,cy};tip.hidden=true;
  };
  canvas.onpointermove=e=>{
    if(drag){
      cx=drag.cx+(drag.x-e.offsetX)/scale;cy=drag.cy+(drag.y-e.offsetY)/scale;clamp();return;
    }
    const m=nearest(e);canvas.style.cursor=m?'pointer':'grab';tip.hidden=!m;
    if(!m)return;
    tip.style.left=Math.max(8,Math.min(m.x-76,w-165))+'px';
    tip.style.top=(m.y<75?m.y+15:m.y-70)+'px';
    tip.innerHTML=`<b>${eur(m.r.price)} · ${fmt(m.r.area)} m²</b><br>${esc(cityLabel(m.r.city))}`;
  };
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(e.offsetX-drag.x,e.offsetY-drag.y)<5){
      const m=nearest(e);if(m){tip.hidden=true;detail(m.r.id)}
    }
    drag=null;
  };
  canvas.onpointerleave=()=>tip.hidden=true;
  canvas.onpointercancel=()=>drag=null;
  function exit(){if(card.classList.contains('expanded')&&!modal.open)toggleMap()}
  const key=e=>{if(e.key==='Escape')exit()};
  toggleMap=()=>{
    const on=card.classList.toggle('expanded');
    document.body.classList.toggle('mapOpen',on);isolate(on);
    expand.innerHTML=icon(on?'close':'expand',18);expand.setAttribute('aria-label',on?ui.collapse:ui.expand);
    expand.focus({preventScroll:true});
  };
  document.addEventListener('keydown',key);
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  destroyMap=()=>{
    observer.disconnect();document.removeEventListener('keydown',key);cancelAnimationFrame(frame);
    card.classList.remove('expanded');document.body.classList.remove('mapOpen');isolate(false);
  };
}
