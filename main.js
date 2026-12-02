if(!(window.PROJECTS||[]).some(p=>p&&p.enabled!==false)){
 const label=document.getElementById('stillGrowing');if(label){label.style.opacity='1';label.style.top='50%';label.style.transform='translate(-50%,-50%)'}
}else{

const $=id=>document.getElementById(id),scene=$('scene'),root=$('layers'),items=(window.PROJECTS||[]).filter(p=>p&&p.enabled!==false),dialog=$('detail');
const N=items.length, S=32, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t);return t*t*(3-2*t)}, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=()=>matchMedia('(pointer:coarse), (max-width:600px)').matches;
const forestCompact=(W,H)=>Math.max(ease(clamp((980-W)/340)),ease(clamp((1.28-W/Math.max(1,H))/.48)));
const introPaperWidth=(W,H)=>Math.min(185,W*.43);
function sizeCone(img,s){const w=Math.max(12,8.5/Math.max(.12,s||.5)),h=w*1.6;img.setAttribute('x',String(-w/2));img.setAttribute('y',String(-h/2));img.setAttribute('width',String(w));img.setAttribute('height',String(h))}
let treeReturn=null,treeOpening=false,homeRevealAt=-Infinity;let phase='intro',startAt=0,focus=Math.floor((N-1)/2),target=focus,hover=false,drag=null,blockClick=0,selected=-1,openedAt=0,closingAt=0,last=performance.now(),lift=[], poses=[];
const cards=[],anchors=[],visited=new Set(),svg=$('curve'),path=svg.querySelector('path');
const svgNS='http://www.w3.org/2000/svg',futurePath=document.createElementNS(svgNS,'path'),futureText=document.createElementNS(svgNS,'text'),futureLabelPath=document.createElementNS(svgNS,'path'),futureTextPath=document.createElementNS(svgNS,'textPath');
futurePath.setAttribute('fill','none');futurePath.setAttribute('stroke-dasharray','4 7');futurePath.setAttribute('stroke-linecap','round');futurePath.setAttribute('id','futureTrack');futureText.setAttribute('id','futureMessage');futureText.setAttribute('text-anchor','middle');futureText.setAttribute('stroke','none');futureText.setAttribute('fill','#f4eedc');futureLabelPath.setAttribute('id','futureLabelCurve');futureLabelPath.setAttribute('fill','none');futureLabelPath.setAttribute('stroke','none');futureLabelPath.setAttribute('aria-hidden','true');futureTextPath.setAttribute('href','#futureLabelCurve');futureTextPath.setAttribute('startOffset','54%');futureTextPath.textContent=window.FOLION_UI?.more||'More to Unfold';if(window.FOLION_UI){futureText.style.fontFamily=window.FOLION_UI.font;futureText.setAttribute('lang',window.FOLION_UI.lang)};futureText.append(futureTextPath);svg.append(futurePath,futureLabelPath,futureText);
// Fit the entire forest to the viewport, rather than cropping a fixed wide composition.
const forest=$('introForestTrees'),forestProjects=items.filter(p=>p.category==='Project'||p.id==='personal-history');
const fruitKey='folio-fruit-counts-v1',fruitCounts=Object.create(null),fruitPending=Object.create(null);
const fruitId=p=>p.id||p.year+'|'+(p.title==='EChORD'?'AI IMPACT MAP':p.title);
try{const saved=JSON.parse(sessionStorage.getItem(fruitKey)||'{}');for(const p of forestProjects){const k=fruitId(p);fruitCounts[k]=Math.max(0,Math.floor(Number(saved[k])||0))}}catch(e){}
function addFruit(p){
 if(!p||!forestProjects.includes(p))return;
 const k=fruitId(p);fruitCounts[k]=(fruitCounts[k]||0)+1;fruitPending[k]=(fruitPending[k]||0)+1;
 try{sessionStorage.setItem(fruitKey,JSON.stringify(fruitCounts))}catch(e){}
}
function showFallenFruit(){
 if(!forest)return;
 forest.querySelectorAll('.project-tree').forEach((tree,i)=>{
  const key=fruitId(forestProjects[i]),group=tree.querySelector('.fallen-fruits'),count=fruitCounts[key]||0,pending=fruitPending[key]||0;
  if(!group)return;
  // Keep a deterministic but project-specific scatter of cones around the roots.
  // The visit order is retained in sessionStorage; only the newest cones fall.
  let seed=2166136261;
  for(const char of key)seed=Math.imul(seed^char.charCodeAt(0),16777619)>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const landingSites=[];
  for(let k=0;k<24;k++){
   const side=k%2===0?-1:1;
   const spread=12+random()*34;
   landingSites.push({x:96+side*spread,y:353+random()*12,turn:side*(48+random()*66)});
  }
  // Different branch for each visit; the cone never originates outside the tree.
  const branchSites=[];
  for(let k=0;k<24;k++){
   const side=random()<.5?-1:1;
   branchSites.push({x:96+side*(20+random()*35),y:162+random()*135});
  }
  for(let j=group.children.length;j<count;j++){
   const ring=Math.floor(j/landingSites.length),site=landingSites[j%landingSites.length];
   const x=site.x+Math.sin(j*2.11)*Math.min(ring*3,7);
   const y=site.y-Math.min(ring*5,21);
   const turn=site.turn+(random()-.5)*17;
   const g=document.createElementNS(svgNS,'g');
   g.setAttribute('transform','translate('+x+' '+y+') rotate('+turn+')');
   const img=document.createElementNS(svgNS,'image');
   img.setAttribute('href','./assets/spruce-cone.svg?v=earth-brown-1');
   sizeCone(img,Number(tree.dataset.treeScale));
   g.append(img);group.append(g);
   const fresh=j>=count-pending&&!reduced;
   if(fresh){
    const source=branchSites[j%branchSites.length];
    const theta=turn*Math.PI/180,dx=source.x-x,dy=source.y-y;
    const fromX=dx*Math.cos(theta)+dy*Math.sin(theta);
    const fromY=-dx*Math.sin(theta)+dy*Math.cos(theta);
    const start='translate('+fromX+'px,'+fromY+'px) rotate('+(-turn*.7)+'deg)';
    const mid='translate('+(fromX*.58+4)+'px,'+(fromY*.54)+'px) rotate('+(36-turn*.5)+'deg)';
    const near='translate(0px,2px) rotate(9deg)';
    // Both transforms are local to the landing group. A delayed backward-filled
    // animation prevents cones from blinking at the ground before they fall.
    const fall=img.animate([
     {transform:start,opacity:.95,offset:0},
     {transform:mid,opacity:1,offset:.49},
     {transform:near,opacity:1,offset:.84},
     {transform:'translate(0px,-3px) rotate(-5deg)',opacity:1,offset:.93},
     {transform:'translate(0px,0px) rotate(0deg)',opacity:.88,offset:1}
    ],{duration:1100,delay:240+(j-(count-pending))*130,easing:'cubic-bezier(.38,.05,.28,1)',fill:'backwards'});
    fall.onfinish=()=>fall.cancel();
   }
  }
  fruitPending[key]=0;
 });
}
let updateForestLabels=()=>{};
if(forest){
 const forestSvg=$('introForest');
 const labelOverlay=document.createElementNS(svgNS,'svg');labelOverlay.id='forestLabelOverlay';labelOverlay.setAttribute('aria-hidden','true');scene.append(labelOverlay);
 const labels=[];scene.addEventListener('pointerdown',e=>{if(e.target.closest('.project-tree'))return;forest.querySelectorAll('.tree-preview').forEach(t=>t.classList.remove('tree-preview'));labels.forEach(l=>l.classList.remove('label-hover'))},true);
 const trees=forestProjects.map((p,i)=>{
  const tree=document.createElementNS(svgNS,'g');
  tree.classList.add('project-tree');tree.setAttribute('role','button');tree.setAttribute('tabindex','0');tree.setAttribute('aria-label',p.title);
  const layers=document.createElementNS(svgNS,'g');layers.classList.add('project-tree-layers');
  const custom=Array.isArray(p.treeLayers)&&p.treeLayers.length?p.treeLayers:null;
  const sources=custom||window.DEFAULT_TREE_PATHS||[];
  sources.forEach((source,j)=>{
   const layer=document.createElementNS(svgNS,custom?'g':'path');
   if(custom){
    const doc=new DOMParser().parseFromString(decodeURIComponent(source.slice(source.indexOf(',')+1)),'image/svg+xml');
    const inner=document.createElementNS(svgNS,'g');inner.setAttribute('transform','translate(0 74) scale(.48)');
    for(const node of doc.documentElement.children){
     const copy=document.importNode(node,true);
     if(copy.tagName.toLowerCase()==='defs'){const gradient=copy.querySelector('linearGradient');if(gradient){gradient.id='growthTrunk-'+i+'-'+j;gradient.querySelectorAll('stop').forEach(stop=>stop.setAttribute('stop-color','currentColor'))}}
     if(copy.tagName.toLowerCase()==='path'){if(copy.getAttribute('fill')==='url(#growthTrunk)')copy.setAttribute('fill','url(#growthTrunk-'+i+'-'+j+')');else copy.removeAttribute('fill')}
     inner.append(copy);
    }
    layer.setAttribute('fill','#183a29');layer.append(inner);
   }else{layer.setAttribute('d',source);layer.setAttribute('fill','#183a29')}
   layer.classList.add('tree-layer');const depth=sources.length>1?j/(sources.length-1):0;layer.style.setProperty('--depth-width',String(1-.10*depth));layer.style.setProperty('--open-width',String(1-.40*depth));layer.style.setProperty('--layer-delay',(j*24)+'ms');layers.append(layer);
  });
  const label=document.createElementNS(svgNS,'text');label.classList.add('tree-label');label.setAttribute('x','98');label.setAttribute('y','384');label.setAttribute('text-anchor','middle');label.textContent=p.title;
  const hit=document.createElementNS(svgNS,'path');hit.classList.add('tree-hit');
  hit.setAttribute('d','M96 0 L124 70 L155 135 L181 210 L200 325 L140 350 L110 362 L83 362 L50 350 L-8 325 L12 210 L38 135 L68 70Z');
  const fruits=document.createElementNS(svgNS,'g');fruits.classList.add('fallen-fruits');fruits.setAttribute('aria-hidden','true');tree.append(layers,fruits,hit);forest.append(tree);labelOverlay.append(label);labels.push(label);tree.addEventListener('pointerenter',()=>label.classList.add('label-hover'));tree.addEventListener('pointerleave',()=>{if(!tree.classList.contains('tree-preview'))label.classList.remove('label-hover')});tree.addEventListener('focus',()=>label.classList.add('label-hover'));tree.addEventListener('blur',()=>{if(!tree.classList.contains('tree-preview'))label.classList.remove('label-hover')});
  const activate=e=>{e.stopPropagation();if(phase==='intro'||phase==='explore')openFromTree(items.indexOf(p),tree)};
  let holdTimer=0,held=false,touchPress=false,downX=0,downY=0;
  const preview=()=>{forest.querySelectorAll('.tree-preview').forEach(t=>t.classList.remove('tree-preview'));labels.forEach(l=>l.classList.remove('label-hover'));tree.classList.add('tree-preview');label.classList.add('label-hover')};
  const clearHold=()=>{clearTimeout(holdTimer);holdTimer=0};
  tree.addEventListener('pointerdown',e=>{touchPress=e.pointerType==='touch';if(!touchPress)return;held=false;downX=e.clientX;downY=e.clientY;clearHold();holdTimer=setTimeout(()=>{if(phase!=='intro')return;held=true;preview()},380)});
  tree.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-downX,e.clientY-downY)>12)clearHold()});tree.addEventListener('pointerup',clearHold);tree.addEventListener('pointercancel',clearHold);tree.addEventListener('contextmenu',e=>e.preventDefault());
  tree.addEventListener('click',e=>{e.stopPropagation();if(held){held=false;return}if(touchPress&&phase==='intro'&&!tree.classList.contains('tree-preview')){preview();return}tree.classList.remove('tree-preview');activate(e)});tree.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e)}});
  for(const event of ['pointerdown','touchstart','touchend','touchmove'])tree.addEventListener(event,e=>e.stopPropagation(),{passive:true});
  return tree;
 });
 let labelPaper=null,labelLayoutKey='';
 function placeForestLabels(paper){
  const W=scene.clientWidth,H=scene.clientHeight,margin=8;
  if(!W||!H)return;
  if(paper&&Number.isFinite(paper.left))labelPaper=paper;
  const w=introPaperWidth(W,H)*1.15,h=w*9.5/7;
  const card=labelPaper||{left:(W-w)/2,right:(W+w)/2,top:(H-h)/2,bottom:(H+h)/2};
  const key=[W,H,card.left,card.right,card.top,card.bottom].map(v=>Math.round(v*2)/2).join('|');
  if(key===labelLayoutKey)return;
  labelLayoutKey=key;
  labelOverlay.setAttribute('viewBox','0 0 '+W+' '+H);
  const growing=$('stillGrowing').getBoundingClientRect(),sr=scene.getBoundingClientRect();
  const title={left:growing.left-sr.left,right:growing.right-sr.left,top:card.top-29,bottom:card.top-7};
  const obstacles=[card],placed=[];
  trees.forEach((tree,i)=>{
   const label=labels[i],bx=Number(tree.dataset.baseX),by=Number(tree.dataset.baseY),s=Number(tree.dataset.treeScale);
   if(!label||!s||!Number.isFinite(bx)||!Number.isFinite(by))return;
   const height=362*s,treeHalf=105*s,half=Math.max(12,label.getComputedTextLength()/2)+5,vertical=11;
   const idealX=bx,idealY=by-height/2;
   const minX=Math.min(W/2,margin+half),maxX=Math.max(minX,W-margin-half);
   const minY=Math.min(H/2,60),maxY=Math.max(minY,H-vertical-8);
   const cx=v=>clamp(v,minX,maxX),cy=v=>clamp(v,minY,maxY);
   const xs=[idealX,treeHalf+8,W-treeHalf-8],ys=[idealY,height/2+8,H-height/2-8];
   for(const o of [...obstacles,...placed]){
    xs.push(o.left-half-7,o.right+half+7);
    ys.push(o.top-vertical-7,o.bottom+vertical+7);
   }
   let best=null,bestScore=Infinity;
   for(const xv of xs)for(const yv of ys){
    const x=cx(xv),y=cy(yv),rect={left:x-half,right:x+half,top:y-vertical,bottom:y+vertical};
    const intersect=o=>rect.right>o.left-5&&rect.left<o.right+5&&rect.bottom>o.top-5&&rect.top<o.bottom+5;
    if(obstacles.some(intersect))continue;
    const overlap=placed.some(intersect);
    const clip=Math.max(0,treeHalf+6-x,x+treeHalf+6-W)+Math.max(0,height/2+6-y,y+height/2+6-H);
    const displacement=Math.hypot(x-idealX,y-idealY);
    const score=displacement+clip*1.1+(overlap?10000:0);
    if(score<bestScore){bestScore=score;best={x,y,rect}}
   }
   // Tiny viewports may not fit a full name beside the stack. Prefer a free center above or below it.
   if(!best){
    const x=cx(idealX),above=card.top-vertical-8,below=card.bottom+vertical+8;
    const free=[above,below].filter(y=>y>=minY&&y<=maxY);
    const y=free.length?free.sort((a,b)=>Math.abs(a-idealY)-Math.abs(b-idealY))[0]:cy(idealY);
    best={x,y,rect:{left:x-half,right:x+half,top:y-vertical,bottom:y+vertical}};
   }
   const x=best.x,y=best.y+height/2;
   tree.setAttribute('transform','translate('+x+' '+y+') scale('+s+') translate(-96 -362)');
   tree.dataset.treeX=String(x);tree.dataset.treeY=String(y);
   const foliage=[...tree.querySelectorAll('[data-layer]')];let center=181;if(foliage.length){const bounds=foliage.map(n=>n.getBBox());center=74+.48*(Math.min(...bounds.map(b=>b.y))+Math.max(...bounds.map(b=>b.y+b.height)))/2;}label.setAttribute('x',String(x));label.setAttribute('y',String(y+(center-362)*s));label.setAttribute('dominant-baseline','central');
   placed.push(best.rect);
  });
 }
 updateForestLabels=placeForestLabels;
 function layoutForest(){
  const W=scene.clientWidth,H=scene.clientHeight;
  if(!W||!H)return;
  forestSvg.setAttribute('viewBox','0 0 '+W+' '+H);
  // Continuous interpolation between two asymmetric compositions, no breakpoint jump.
  const t=ease(clamp((W/H-.60)/1.05));
  const portrait=[{x:.19,y:.74,h:.35,alpha:.80},{x:.32,y:.31,h:.22,alpha:.80},{x:.83,y:.51,h:.27,alpha:.80},{x:.73,y:.92,h:.24,alpha:.80},{x:.66,y:.23,h:.15,alpha:.80}];
  const landscape=[{x:.14,y:.84,h:.62,alpha:.80},{x:.29,y:.51,h:.35,alpha:.80},{x:.84,y:.64,h:.43,alpha:.80},{x:.72,y:.91,h:.34,alpha:.80},{x:.64,y:.35,h:.24,alpha:.80}];
  trees.forEach((tree,i)=>{
   const fallback={x:.09+((i*157)%820)/1000,y:.78+(i%3)*.05,h:.26+(i%4)*.04,alpha:.38};
   const slot=({'My Journey':3,'라온이음':1,'EChORD':2,'Glow-I':0,'PRESCRIBED':4})[forestProjects[i]?.title]??i;
   const p=portrait[slot]||fallback,l=landscape[slot]||fallback;
   const height=Math.min(H*mix(p.h,l.h,t),W*mix(.35,.29,t)*362/192);
   const scale=height/362,half=height*96/362+height*.025;
   const x=clamp(W*mix(p.x,l.x,t),half+8,W-half-8),y=H*(mix(p.y,l.y,t)-(forestProjects[i]?.id==='personal-history'?.065:0));
   tree.setAttribute('transform','translate('+x+' '+y+') scale('+scale+') translate(-96 -362)');
   tree.dataset.baseX=String(x);tree.dataset.baseY=String(y);tree.dataset.treeX=String(x);tree.dataset.treeY=String(y);tree.dataset.treeScale=String(scale);tree.querySelectorAll('.fallen-fruits image').forEach(img=>sizeCone(img,scale));
   tree.style.setProperty('--tree-opacity',String(mix(p.alpha,l.alpha,t)));tree.style.setProperty('--label-size',String(11/scale)+'px');
  });
  labelPaper=null;labelLayoutKey='';placeForestLabels();
 }
 layoutForest();
 document.fonts?.ready.then(()=>{labelLayoutKey='';placeForestLabels()});
 window.addEventListener('resize',layoutForest,{passive:true});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(layoutForest).observe(scene);
}
const detail=$('detail');detail.removeAttribute('open');detail.setAttribute('aria-hidden','true');
const touchLayout=()=>matchMedia('(pointer:coarse)').matches;
function setPhase(p){phase=p;scene.dataset.phase=p;if(p==='intro')showFallenFruit();$('foldEdge').hidden=true;$('fold').hidden=p!=='explore'||(!touchLayout()&&(focus>-.965||target>-.965))}
items.forEach((p,i)=>{
 const card=document.createElement('button');card.className='layer';card.type='button';card.disabled=true;card.setAttribute('aria-label',p.title);card.style.setProperty('--color',p.color);
 const shell=document.createElement('div');shell.className='sheet';const strips=[];
 
 card.append(shell);root.append(card);
 const anchor=document.createElement('button');anchor.type='button';anchor.className='anchor';anchor.setAttribute('aria-label',p.title);const y=document.createElement('span');y.textContent=p.year;const title=document.createElement('b');title.textContent=p.title;anchor.append(y,title);root.append(anchor);
 const select=()=>{if(phase==='intro'&&i===0){start();return}if(performance.now()<blockClick||phase!=='explore')return;if(i!==Math.round(focus)){target=i;wheelAt=0;return}open(i)};
 card.addEventListener('click',select);anchor.addEventListener('click',()=>{if(phase==='explore'&&performance.now()>blockClick){if(i!==Math.round(focus)){target=i;wheelAt=0}else open(i)}});
 card.addEventListener('focus',()=>{if(phase==='explore'&&!mobile()){target=i;wheelAt=0}});
 cards.push({card,shell,strips});anchors.push(anchor);lift.push(0);
});

/* Continuous projected mesh: sheet bending and perspective are calculated in
   local coordinates; the final silhouette is rendered as one seamless surface.
   References: book-flip/src/bendMaterial.ts (bow during flip), Codrops circular
   gallery (damped continuous navigation), radial-gallery (spatial picking).
   Original implementation; no external example code copied. */
const surface=document.createElement('canvas');surface.id='optical-scene';surface.setAttribute('aria-hidden','true');root.prepend(surface);
const ctx=surface.getContext('2d');let silhouettes=[],velocity=0,lastDragX=0,lastDragT=0,impactPose=null,impactAnchor=null;const OPEN_MS=1320,CLOSE_MS=780;const HIT=.19,PUSH=.57;let closeFrom=1,wheelAt=0,scrollSpeed=0,lastWheel=0,unfold=0,unfoldTarget=0,returnFocus=0,autoUnfold=false,gate=false;const RANGE=8;
// A fixed, very fine fiber pattern reads as paper without shimmering in motion.
const grainTile=document.createElement('canvas');grainTile.width=grainTile.height=96;
const grainCtx=grainTile.getContext('2d');let grainSeed=17;
const grainRandom=()=>((grainSeed=(grainSeed*1664525+1013904223)>>>0)/4294967296);
for(let i=0;i<320;i++){
 const x=grainRandom()*96,y=grainRandom()*96;
 grainCtx.fillStyle=i%3?'rgba(81,91,75,.13)':'rgba(255,255,247,.28)';
 grainCtx.fillRect(x,y,grainRandom()*1.1+.2,grainRandom()*1.1+.2);
}
const paperGrain=ctx.createPattern(grainTile,'repeat');
function project(x,y,z,m){const camera=Math.max(780,m.W*1.05),k=camera/Math.max(180,camera-z);return [m.W*.5+(x-m.W*.5)*k,m.H*.4+(y-m.H*.4)*k,z]}
function mesh(p,m,i){
 const rows=p.fall>0.0001?64:1, L=[],R=[],rad=Math.PI/180,ry=p.ry*rad,rz=p.rz*rad,cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
 let yy=0,zz=0;
 const convert=(x,y,z)=>{x*=p.scale;y*=p.scale;z*=p.scale;const a=x*cz-y*sz,b=x*sz+y*cz;return project(p.x+a*cy+z*sy,p.y+b,p.z-a*sy+z*cy,m)};
 for(let j=0;j<=rows;j++){
  if(j){const u=(j-.5)/rows,t=p.fall;const a=Math.PI*.5*ease(clamp(t*1.7+u*.7-.7))+Math.sin(Math.PI*t)*Math.sin(Math.PI*u)*.26;yy-=Math.cos(a)*m.h/rows;zz+=Math.sin(a)*m.h/rows}
  L.push(convert(-m.w/2,yy,zz));R.push(convert(m.w/2,yy,zz))
 }
 const poly=L.concat(R.slice().reverse());
 return {i,L,R,p,poly}
}
// A folded sheet can project onto itself. Build a union of its projected
// strips, all with the same winding, rather than canceling the folded region.
function sheetPath(s){
 const {L,R,poly}=s;
 if(L.length===2){shape(poly);return}
 ctx.beginPath();
 for(let j=1;j<L.length;j++){
  let q=[L[j-1],L[j],R[j],R[j-1]],a=0;
  for(let k=0;k<4;k++){const v=q[k],w=q[(k+1)%4];a+=v[0]*w[1]-w[0]*v[1]}
  if(a<0)q.reverse();
  ctx.moveTo(q[0][0],q[0][1]);for(let k=1;k<4;k++)ctx.lineTo(q[k][0],q[k][1]);ctx.closePath();
 }
}
// Intro projection has horizontal cross-sections. Trace the exterior envelope
// so the fold is a filled surface, with no internal strip outlines.
function paperOutline(s){
 const {L,R,p,poly}=s;
 if(L.length===2||Math.abs(p.ry)+Math.abs(p.rz)>.001)return poly;
 const ys=[...new Set(L.map(v=>v[1]))].sort((a,b)=>a-b),left=[],right=[];
 for(const y of ys){
  let lo=Infinity,hi=-Infinity;
  for(let j=1;j<L.length;j++){
   const a=L[j-1],b=L[j],c=R[j-1],d=R[j],dy=b[1]-a[1];
   if(y<Math.min(a[1],b[1])-1e-7||y>Math.max(a[1],b[1])+1e-7)continue;
   if(Math.abs(dy)<1e-8){lo=Math.min(lo,a[0],b[0]);hi=Math.max(hi,c[0],d[0]);continue}
   const t=clamp((y-a[1])/dy);lo=Math.min(lo,mix(a[0],b[0],t));hi=Math.max(hi,mix(c[0],d[0],t));
  }
  if(Number.isFinite(lo)){left.push([lo,y]);right.push([hi,y])}
 }
 return left.concat(right.reverse());
}
function shape(poly){ctx.beginPath();if(poly.length===4){for(let i=0;i<4;i++){const p=poly[(i+3)%4],q=poly[i],r=poly[(i+1)%4],a=Math.min(2.5,Math.hypot(q[0]-p[0],q[1]-p[1])*.035),b=Math.min(2.5,Math.hypot(r[0]-q[0],r[1]-q[1])*.035),da=Math.hypot(q[0]-p[0],q[1]-p[1])||1,db=Math.hypot(r[0]-q[0],r[1]-q[1])||1,x=q[0]+(p[0]-q[0])*a/da,y=q[1]+(p[1]-q[1])*a/da;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);ctx.quadraticCurveTo(q[0],q[1],q[0]+(r[0]-q[0])*b/db,q[1]+(r[1]-q[1])*b/db)}}else poly.forEach((q,j)=>j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath()}
// Blend the blurred image once, through a continuously feathered overlap mask.
// Never cut and paste separate strips into the rendered paper.
const seamSource=document.createElement('canvas'),seamBlur=document.createElement('canvas');
const seamMask=document.createElement('canvas'),seamFeather=document.createElement('canvas');
const seamSourceCtx=seamSource.getContext('2d'),seamBlurCtx=seamBlur.getContext('2d');
const seamMaskCtx=seamMask.getContext('2d'),seamFeatherCtx=seamFeather.getContext('2d');
function diffuseCanvas(out,source,radius,w,h){
 out.setTransform(1,0,0,1,0,0);out.globalAlpha=1;out.globalCompositeOperation='source-over';out.clearRect(0,0,w,h);
 if(typeof out.filter==='string'){
  out.filter='blur('+radius+'px)';out.drawImage(source,0,0);out.filter='none';
 }else{
  out.globalCompositeOperation='lighter';
  const weights=[1,4,6,4,1];
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
   out.globalAlpha=weights[i]*weights[j]/256;
   out.drawImage(source,(i-2)*radius,(j-2)*radius);
  }
  out.globalAlpha=1;out.globalCompositeOperation='source-over';
 }
}
function softenOverlapSeams(m,dpr,w,h){
 const sheets=silhouettes.filter(s=>s.p.opacity>.05&&s.L.length===2);
 if(sheets.length<2)return;
 const bounds=sheets.map(s=>({s,minX:Math.min(...s.poly.map(v=>v[0])),maxX:Math.max(...s.poly.map(v=>v[0])),minY:Math.min(...s.poly.map(v=>v[1])),maxY:Math.max(...s.poly.map(v=>v[1]))}));
 const pairs=bounds.map(a=>bounds.filter(b=>a!==b&&a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY));
 if(!pairs.some(p=>p.length))return;
 if(seamSource.width!==w||seamSource.height!==h){seamSource.width=seamBlur.width=w;seamSource.height=seamBlur.height=h}
 const mw=Math.ceil(m.W),mh=Math.ceil(m.viewportH);
 if(seamMask.width!==mw||seamMask.height!==mh){seamMask.width=seamFeather.width=mw;seamMask.height=seamFeather.height=mh}
 const mask=seamMaskCtx;
 mask.setTransform(1,0,0,1,0,0);mask.clearRect(0,0,mw,mh);mask.setTransform(1,0,0,1,0,m.topInset);
 const trace=poly=>{mask.beginPath();poly.forEach((p,i)=>i?mask.lineTo(p[0],p[1]):mask.moveTo(p[0],p[1]));mask.closePath()};
 mask.strokeStyle='#fff';mask.lineWidth=8;mask.lineJoin='round';mask.lineCap='round';
 bounds.forEach((a,i)=>{
  if(!pairs[i].length)return;
  mask.save();trace(a.s.poly);mask.clip();
  for(const b of pairs[i]){trace(b.s.poly);mask.stroke()}
  mask.restore();
 });
 // Feather the mask itself, so the blur strength fades smoothly to zero.
 diffuseCanvas(seamFeatherCtx,seamMask,2.5,mw,mh);
 seamSourceCtx.setTransform(1,0,0,1,0,0);seamSourceCtx.clearRect(0,0,w,h);seamSourceCtx.drawImage(surface,0,0);
 diffuseCanvas(seamBlurCtx,seamSource,1.8*dpr,w,h);
 seamBlurCtx.globalCompositeOperation='destination-in';seamBlurCtx.drawImage(seamFeather,0,0,w,h);
 seamBlurCtx.globalCompositeOperation='source-over';
 // Premultiplied-alpha interpolation: original*(1-mask) + blur*mask.
 // A single composition avoids repeated anti-aliased clip boundaries.
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
 ctx.globalCompositeOperation='destination-out';ctx.drawImage(seamFeather,0,0,w,h);
 ctx.globalCompositeOperation='lighter';ctx.drawImage(seamBlur,0,0);
 ctx.restore();
}
// Central growth emblem: actual project foliage, one leaf per translucent sheet.
const centralOrder=['My Journey','라온이음','Glow-I','EChORD','PRESCRIBED'];
// Generated with the actual Tree Studio legacyPath algorithm, including bend, tip and detail.
const centralLeaves=["M196.94 513.47 L189.15 516.35 L176.84 519.35 L164.91 521.90 L174.44 521.63 L161.45 525.35 L153.66 526.38 L154.53 527.00 L151.93 527.76 L137.97 529.27 L125.96 530.02 L133.75 530.26 L134.62 530.90 L132.89 531.26 L137.22 531.50 L136.04 531.94 L128.01 533.18 L126.83 533.60 L106.05 533.41 L108.05 534.26 L107.78 534.43 L98.26 534.16 L83.55 532.52 L87.01 533.67 L85.28 533.91 L74.03 531.96 L75.13 532.76 L74.89 532.99 L60.18 530.36 L57.58 530.82 L42.00 528.31 L50.10 530.66 L59.31 532.90 L58.45 533.49 L50.66 533.22 L51.52 533.62 L66.24 534.70 L66.50 534.89 L64.51 535.55 L76.62 536.36 L62.77 538.36 L73.16 538.75 L73.40 538.97 L72.30 539.34 L75.76 539.56 L83.55 538.71 L83.81 538.90 L81.82 539.59 L84.41 539.73 L93.07 538.52 L93.94 539.20 L89.61 540.64 L80.95 541.82 L87.88 541.86 L94.80 540.87 L97.40 541.29 L89.61 543.57 L95.36 542.94 L98.26 542.30 L99.13 543.31 L110.38 540.68 L110.62 540.91 L108.65 542.27 L119.90 539.80 L120.77 540.46 L114.71 543.02 L118.28 542.66 L119.90 542.74 L111.25 545.90 L120.77 544.69 L122.50 545.02 L130.29 543.02 L130.53 543.24 L126.83 545.99 L133.75 544.27 L141.54 540.84 L142.41 541.79 L139.81 543.17 L149.33 540.25 L149.50 540.84 L147.60 543.57 L144.14 545.65 L153.66 542.02 L155.39 542.92 L160.59 539.08 L163.18 538.94 L162.32 539.96 L167.51 536.41 L167.51 538.69 L172.70 536.08 L173.57 537.00 L169.24 542.17 L176.43 537.97 L183.09 533.41 L183.96 534.65 L181.36 539.40 L187.42 534.73 L187.42 537.33 L194.34 531.92 L194.69 532.22 L194.34 535.18 L200.00 527.66 L200.00 513.00 Z M200.00 513.00 L200.00 527.66 L205.66 535.18 L205.31 532.22 L205.66 531.92 L212.58 537.33 L212.58 534.73 L218.64 539.40 L216.04 534.65 L216.91 533.41 L223.57 537.97 L230.76 542.17 L226.43 537.00 L227.30 536.08 L232.49 538.69 L232.49 536.41 L237.68 539.96 L236.82 538.94 L239.41 539.08 L244.61 542.92 L246.34 542.02 L255.86 545.65 L252.40 543.57 L250.50 540.84 L250.67 540.25 L260.19 543.17 L257.59 541.79 L258.46 540.84 L266.25 544.27 L273.17 545.99 L269.47 543.24 L269.71 543.02 L277.50 545.02 L279.23 544.69 L288.75 545.90 L280.10 542.74 L281.72 542.66 L285.29 543.02 L279.23 540.46 L280.10 539.80 L291.35 542.27 L289.38 540.91 L289.62 540.68 L300.87 543.31 L301.74 542.30 L304.64 542.94 L310.39 543.57 L302.60 541.29 L305.20 540.87 L312.12 541.86 L319.05 541.82 L310.39 540.64 L306.06 539.20 L306.93 538.52 L315.59 539.73 L318.18 539.59 L316.19 538.90 L316.45 538.71 L324.24 539.56 L327.70 539.34 L326.60 538.97 L326.84 538.75 L337.23 538.36 L323.38 536.36 L335.49 535.55 L333.50 534.89 L333.76 534.70 L348.48 533.62 L349.34 533.22 L341.55 533.49 L340.69 532.90 L349.90 530.66 L358.00 528.31 L342.42 530.82 L339.82 530.36 L325.11 532.99 L324.87 532.76 L325.97 531.96 L314.72 533.91 L312.99 533.67 L316.45 532.52 L301.74 534.16 L292.22 534.43 L291.95 534.26 L293.95 533.41 L273.17 533.60 L271.99 533.18 L263.96 531.94 L262.78 531.50 L267.11 531.26 L265.38 530.90 L266.25 530.26 L274.04 530.02 L262.03 529.27 L248.07 527.76 L245.47 527.00 L246.34 526.38 L238.55 525.35 L225.56 521.63 L235.09 521.90 L223.16 519.35 L210.85 516.35 L203.06 513.47 Z","M198.41 477.83 L192.25 481.67 L182.95 486.15 L174.14 490.23 L181.35 489.56 L171.48 494.94 L165.94 496.95 L166.30 497.44 L164.30 498.52 L153.66 500.70 L144.62 502.20 L150.31 502.74 L151.11 503.32 L149.95 503.56 L153.15 503.93 L152.10 504.36 L146.33 506.60 L145.28 506.99 L129.54 507.08 L131.05 507.84 L130.85 507.90 L123.63 507.64 L112.48 506.07 L114.58 507.74 L113.80 507.94 L105.19 505.69 L106.10 506.48 L105.96 506.60 L94.72 503.49 L92.85 503.71 L81.00 500.60 L87.30 503.53 L94.12 506.69 L93.31 507.23 L87.82 507.36 L88.22 507.68 L99.32 509.38 L99.54 509.49 L98.09 509.99 L107.24 511.27 L96.74 514.03 L104.61 514.68 L104.80 514.80 L103.96 515.13 L106.58 515.41 L112.48 514.92 L112.69 515.00 L111.17 515.60 L113.14 515.77 L119.70 514.07 L119.98 514.68 L116.61 516.57 L110.52 518.60 L115.73 518.50 L121.10 517.50 L122.98 517.77 L117.08 520.90 L121.36 519.87 L123.72 519.27 L124.07 520.09 L132.94 517.00 L133.00 517.10 L131.25 518.53 L140.03 515.46 L140.26 516.17 L136.10 519.88 L138.86 519.55 L140.03 519.41 L133.47 523.81 L140.64 521.95 L141.79 522.09 L147.90 519.59 L147.77 519.80 L145.28 523.65 L150.26 521.01 L156.43 516.39 L156.64 517.60 L155.12 519.56 L162.33 515.38 L162.06 516.12 L160.62 519.84 L158.40 522.79 L165.61 517.65 L166.92 518.80 L171.28 513.64 L172.76 513.18 L171.88 514.50 L176.11 509.66 L176.11 512.73 L180.04 509.05 L180.28 510.27 L177.42 517.35 L182.57 511.38 L187.91 505.11 L188.20 506.79 L186.60 513.23 L191.66 506.88 L190.65 510.06 L196.44 502.72 L196.44 503.16 L196.44 507.11 L200.00 496.72 L200.00 477.00 Z M200.00 477.00 L200.00 496.72 L203.56 507.11 L203.56 503.16 L203.56 502.72 L209.35 510.06 L208.34 506.88 L213.40 513.23 L211.80 506.79 L212.09 505.11 L217.43 511.38 L222.58 517.35 L219.72 510.27 L219.96 509.05 L223.89 512.73 L223.89 509.66 L228.12 514.50 L227.24 513.18 L228.72 513.64 L233.08 518.80 L234.39 517.65 L241.60 522.79 L239.38 519.84 L237.94 516.12 L237.67 515.38 L244.88 519.56 L243.36 517.60 L243.57 516.39 L249.74 521.01 L254.72 523.65 L252.23 519.80 L252.10 519.59 L258.21 522.09 L259.36 521.95 L266.53 523.81 L259.97 519.41 L261.14 519.55 L263.90 519.88 L259.74 516.17 L259.97 515.46 L268.75 518.53 L267.00 517.10 L267.06 517.00 L275.93 520.09 L276.28 519.27 L278.64 519.87 L282.92 520.90 L277.02 517.77 L278.90 517.50 L284.27 518.50 L289.48 518.60 L283.39 516.57 L280.02 514.68 L280.30 514.07 L286.86 515.77 L288.83 515.60 L287.31 515.00 L287.52 514.92 L293.42 515.41 L296.04 515.13 L295.20 514.80 L295.39 514.68 L303.26 514.03 L292.76 511.27 L301.91 509.99 L300.46 509.49 L300.68 509.38 L311.78 507.68 L312.18 507.36 L306.69 507.23 L305.88 506.69 L312.70 503.53 L319.00 500.60 L307.15 503.71 L305.28 503.49 L294.04 506.60 L293.90 506.48 L294.81 505.69 L286.20 507.94 L285.42 507.74 L287.52 506.07 L276.37 507.64 L269.15 507.90 L268.95 507.84 L270.46 507.08 L254.72 506.99 L253.67 506.60 L247.90 504.36 L246.85 503.93 L250.05 503.56 L248.89 503.32 L249.69 502.74 L255.38 502.20 L246.34 500.70 L235.70 498.52 L233.70 497.44 L234.06 496.95 L228.52 494.94 L218.65 489.56 L225.86 490.23 L217.05 486.15 L207.75 481.67 L201.59 477.83 Z","M198.94 451.52 L193.71 453.00 L185.50 454.01 L177.45 454.67 L183.84 455.73 L175.13 457.43 L169.90 457.46 L170.48 458.13 L168.74 458.56 L159.40 458.71 L151.32 458.54 L156.55 459.24 L157.13 459.89 L155.97 460.10 L158.87 460.65 L158.15 461.05 L152.62 461.51 L151.90 461.92 L137.97 461.14 L139.44 461.90 L139.13 462.10 L132.74 461.86 L122.87 460.72 L125.19 461.67 L124.03 461.95 L116.48 460.64 L117.37 461.30 L117.06 461.56 L107.19 459.97 L105.45 460.56 L95.00 459.26 L100.37 460.99 L106.61 462.39 L106.03 462.99 L100.81 463.26 L101.39 463.57 L111.26 463.63 L111.57 463.84 L110.10 464.54 L118.23 464.60 L108.94 467.26 L115.90 467.01 L116.21 467.24 L115.32 467.61 L117.65 467.63 L122.87 466.48 L123.18 466.70 L121.71 467.38 L123.45 467.40 L129.26 466.01 L129.84 466.63 L126.94 468.08 L121.13 469.49 L125.77 469.27 L130.42 468.16 L132.16 468.51 L126.94 470.81 L130.86 470.15 L132.74 469.44 L133.32 470.37 L140.87 467.94 L141.17 468.20 L139.71 469.40 L147.26 467.38 L147.84 468.02 L143.77 470.21 L146.15 469.89 L147.26 470.11 L141.45 472.82 L147.84 471.96 L149.00 472.34 L154.23 470.89 L154.53 471.15 L151.90 473.45 L156.55 472.28 L161.77 469.70 L162.35 470.67 L160.61 471.72 L167.00 469.90 L167.27 470.51 L165.84 472.82 L163.52 474.42 L169.90 472.03 L171.06 473.06 L174.55 470.11 L176.29 470.31 L175.71 471.15 L179.19 468.52 L179.19 470.65 L182.68 468.94 L183.26 469.92 L180.35 474.12 L185.31 471.29 L189.65 467.97 L190.23 469.26 L188.48 473.29 L192.55 469.85 L192.55 472.28 L197.19 468.30 L197.54 468.64 L197.19 471.33 L200.00 465.65 L200.00 452.00 Z M200.00 452.00 L200.00 465.65 L202.81 471.33 L202.46 468.64 L202.81 468.30 L207.45 472.28 L207.45 469.85 L211.52 473.29 L209.77 469.26 L210.35 467.97 L214.69 471.29 L219.65 474.12 L216.74 469.92 L217.32 468.94 L220.81 470.65 L220.81 468.52 L224.29 471.15 L223.71 470.31 L225.45 470.11 L228.94 473.06 L230.10 472.03 L236.48 474.42 L234.16 472.82 L232.73 470.51 L233.00 469.90 L239.39 471.72 L237.65 470.67 L238.23 469.70 L243.45 472.28 L248.10 473.45 L245.47 471.15 L245.77 470.89 L251.00 472.34 L252.16 471.96 L258.55 472.82 L252.74 470.11 L253.85 469.89 L256.23 470.21 L252.16 468.02 L252.74 467.38 L260.29 469.40 L258.83 468.20 L259.13 467.94 L266.68 470.37 L267.26 469.44 L269.14 470.15 L273.06 470.81 L267.84 468.51 L269.58 468.16 L274.23 469.27 L278.87 469.49 L273.06 468.08 L270.16 466.63 L270.74 466.01 L276.55 467.40 L278.29 467.38 L276.82 466.70 L277.13 466.48 L282.35 467.63 L284.68 467.61 L283.79 467.24 L284.10 467.01 L291.06 467.26 L281.77 464.60 L289.90 464.54 L288.43 463.84 L288.74 463.63 L298.61 463.57 L299.19 463.26 L293.97 462.99 L293.39 462.39 L299.63 460.99 L305.00 459.26 L294.55 460.56 L292.81 459.97 L282.94 461.56 L282.63 461.30 L283.52 460.64 L275.97 461.95 L274.81 461.67 L277.13 460.72 L267.26 461.86 L260.87 462.10 L260.56 461.90 L262.03 461.14 L248.10 461.92 L247.38 461.51 L241.85 461.05 L241.13 460.65 L244.03 460.10 L242.87 459.89 L243.45 459.24 L248.68 458.54 L240.60 458.71 L231.26 458.56 L229.52 458.13 L230.10 457.46 L224.87 457.43 L216.16 455.73 L222.55 454.67 L214.50 454.01 L206.29 453.00 L201.06 451.52 Z","M197.77 421.00 L191.04 423.49 L180.53 425.89 L170.12 427.66 L178.34 428.10 L167.13 431.23 L160.40 431.86 L161.15 432.59 L158.91 433.28 L146.92 434.44 L136.49 434.70 L143.22 435.19 L143.96 435.92 L142.47 436.25 L146.20 436.68 L145.37 437.30 L138.07 438.05 L137.24 438.67 L119.30 438.25 L121.37 439.08 L120.80 439.37 L112.58 439.15 L99.87 437.69 L102.86 438.86 L101.37 439.17 L91.65 437.41 L92.97 438.20 L92.40 438.52 L79.69 436.26 L77.45 436.89 L64.00 434.90 L70.82 437.26 L78.95 439.10 L78.20 439.80 L71.47 439.89 L72.22 440.28 L84.92 440.77 L85.50 441.09 L83.43 441.79 L93.89 442.16 L81.94 444.97 L90.90 444.94 L91.47 445.27 L90.16 445.63 L93.15 445.73 L99.87 444.52 L100.45 444.84 L98.38 445.55 L100.62 445.62 L108.09 444.05 L108.84 444.79 L105.10 446.48 L97.63 448.04 L103.61 447.87 L109.59 446.61 L111.83 447.04 L105.10 449.71 L110.24 449.06 L112.58 448.13 L113.32 449.23 L123.04 446.25 L123.60 446.59 L121.54 448.01 L131.26 445.37 L132.01 446.11 L126.77 448.86 L129.80 448.31 L131.26 448.61 L123.78 452.03 L132.01 450.78 L133.50 451.17 L140.23 449.15 L140.79 449.48 L137.24 452.33 L143.22 450.65 L149.94 447.17 L150.69 448.26 L148.45 449.66 L156.67 446.91 L157.21 447.62 L155.17 450.49 L152.18 452.60 L160.40 449.12 L161.90 450.22 L166.38 446.32 L168.62 446.34 L167.88 447.42 L172.36 443.87 L172.36 446.38 L176.84 443.91 L177.59 444.99 L173.85 450.35 L180.41 446.39 L185.81 441.81 L186.56 443.25 L184.32 448.27 L189.55 443.62 L189.55 446.50 L195.53 441.13 L196.12 441.49 L195.53 444.72 L200.00 437.18 L200.00 421.00 Z M200.00 421.00 L200.00 437.18 L204.47 444.72 L203.88 441.49 L204.47 441.13 L210.45 446.50 L210.45 443.62 L215.68 448.27 L213.44 443.25 L214.19 441.81 L219.59 446.39 L226.15 450.35 L222.41 444.99 L223.16 443.91 L227.64 446.38 L227.64 443.87 L232.12 447.42 L231.38 446.34 L233.62 446.32 L238.10 450.22 L239.60 449.12 L247.82 452.60 L244.83 450.49 L242.79 447.62 L243.33 446.91 L251.55 449.66 L249.31 448.26 L250.06 447.17 L256.78 450.65 L262.76 452.33 L259.21 449.48 L259.77 449.15 L266.50 451.17 L267.99 450.78 L276.22 452.03 L268.74 448.61 L270.20 448.31 L273.23 448.86 L267.99 446.11 L268.74 445.37 L278.46 448.01 L276.40 446.59 L276.96 446.25 L286.68 449.23 L287.42 448.13 L289.76 449.06 L294.90 449.71 L288.17 447.04 L290.41 446.61 L296.39 447.87 L302.37 448.04 L294.90 446.48 L291.16 444.79 L291.91 444.05 L299.38 445.62 L301.62 445.55 L299.55 444.84 L300.13 444.52 L306.85 445.73 L309.84 445.63 L308.53 445.27 L309.10 444.94 L318.06 444.97 L306.11 442.16 L316.57 441.79 L314.50 441.09 L315.08 440.77 L327.78 440.28 L328.53 439.89 L321.80 439.80 L321.05 439.10 L329.18 437.26 L336.00 434.90 L322.55 436.89 L320.31 436.26 L307.60 438.52 L307.03 438.20 L308.35 437.41 L298.63 439.17 L297.14 438.86 L300.13 437.69 L287.42 439.15 L279.20 439.37 L278.63 439.08 L280.70 438.25 L262.76 438.67 L261.93 438.05 L254.63 437.30 L253.80 436.68 L257.53 436.25 L256.04 435.92 L256.78 435.19 L263.51 434.70 L253.08 434.44 L241.09 433.28 L238.85 432.59 L239.60 431.86 L232.87 431.23 L221.66 428.10 L229.88 427.66 L219.47 425.89 L208.96 423.49 L202.23 421.00 Z","M198.82 385.28 L193.45 387.14 L184.97 388.21 L176.74 388.95 L183.31 390.54 L174.35 392.58 L168.98 392.49 L169.58 393.39 L167.79 393.91 L158.16 393.77 L149.89 393.45 L155.26 394.51 L155.85 395.40 L154.66 395.64 L157.65 396.44 L156.83 396.85 L151.30 397.54 L150.48 397.96 L136.16 396.58 L137.54 397.69 L137.35 397.89 L130.79 397.42 L120.65 395.67 L123.03 397.00 L121.84 397.35 L114.08 395.42 L114.84 396.35 L114.68 396.65 L104.53 394.29 L102.74 395.04 L92.00 393.01 L97.59 395.38 L103.94 397.51 L103.34 398.30 L97.97 398.52 L98.56 398.94 L108.71 399.28 L108.89 399.51 L107.52 400.46 L115.87 400.74 L106.32 404.06 L113.48 403.89 L113.65 404.16 L112.89 404.68 L115.27 404.76 L120.65 403.36 L120.83 403.59 L119.45 404.52 L121.24 404.60 L127.21 402.87 L127.81 403.72 L124.82 405.58 L118.85 407.33 L123.63 407.14 L128.40 405.77 L130.19 406.28 L124.82 409.22 L128.79 408.34 L130.79 407.54 L131.39 408.79 L139.15 405.72 L139.31 406.03 L137.95 407.65 L145.71 405.13 L146.31 406.00 L142.13 408.82 L144.59 408.56 L145.71 408.77 L139.74 412.25 L146.31 411.26 L147.50 411.79 L152.87 409.98 L153.04 410.28 L150.48 413.34 L155.26 411.90 L160.63 408.59 L161.23 409.89 L159.44 411.25 L166.00 409.00 L166.11 409.76 L164.81 412.86 L162.42 414.92 L168.98 411.90 L170.18 413.31 L173.76 409.47 L175.55 409.78 L174.95 410.89 L178.53 407.47 L178.53 410.31 L182.11 408.12 L182.71 409.44 L179.73 414.97 L184.68 411.23 L189.27 407.00 L189.87 408.73 L188.08 414.07 L192.26 409.57 L192.26 412.81 L197.03 407.61 L197.27 408.06 L197.03 411.65 L200.00 404.20 L200.00 386.00 Z M200.00 386.00 L200.00 404.20 L202.97 411.65 L202.73 408.06 L202.97 407.61 L207.74 412.81 L207.74 409.57 L211.92 414.07 L210.13 408.73 L210.73 407.00 L215.32 411.23 L220.27 414.97 L217.29 409.44 L217.89 408.12 L221.47 410.31 L221.47 407.47 L225.05 410.89 L224.45 409.78 L226.24 409.47 L229.82 413.31 L231.02 411.90 L237.58 414.92 L235.19 412.86 L233.89 409.76 L234.00 409.00 L240.56 411.25 L238.77 409.89 L239.37 408.59 L244.74 411.90 L249.52 413.34 L246.96 410.28 L247.13 409.98 L252.50 411.79 L253.69 411.26 L260.26 412.25 L254.29 408.77 L255.41 408.56 L257.87 408.82 L253.69 406.00 L254.29 405.13 L262.05 407.65 L260.69 406.03 L260.85 405.72 L268.61 408.79 L269.21 407.54 L271.21 408.34 L275.18 409.22 L269.81 406.28 L271.60 405.77 L276.37 407.14 L281.15 407.33 L275.18 405.58 L272.19 403.72 L272.79 402.87 L278.76 404.60 L280.55 404.52 L279.17 403.59 L279.35 403.36 L284.73 404.76 L287.11 404.68 L286.35 404.16 L286.52 403.89 L293.68 404.06 L284.13 400.74 L292.48 400.46 L291.11 399.51 L291.29 399.28 L301.44 398.94 L302.03 398.52 L296.66 398.30 L296.06 397.51 L302.41 395.38 L308.00 393.01 L297.26 395.04 L295.47 394.29 L285.32 396.65 L285.16 396.35 L285.92 395.42 L278.16 397.35 L276.97 397.00 L279.35 395.67 L269.21 397.42 L262.65 397.89 L262.46 397.69 L263.84 396.58 L249.52 397.96 L248.70 397.54 L243.17 396.85 L242.35 396.44 L245.34 395.64 L244.15 395.40 L244.74 394.51 L250.11 393.45 L241.84 393.77 L232.21 393.91 L230.42 393.39 L231.02 392.49 L225.65 392.58 L216.69 390.54 L223.26 388.95 L215.03 388.21 L206.55 387.14 L201.18 385.28 Z"].map(d=>new Path2D(d));
function drawCentralLeaf(s,m){
 const rank=centralOrder.indexOf(items[s.i]?.title),leaf=centralLeaves[rank];if(!leaf)return;
 const {p,L,R}=s;
 const reveal=1;
 const scale=m.w/368,rows=L.length-1;
 // Paint the same artwork in paper-local coordinates, including every bent strip.
 for(let j=0;j<rows;j++){
  const bl=L[j],br=R[j],tl=L[j+1],tr=R[j+1];
  const cx=(bl[0]+br[0]+tl[0]+tr[0])/4,cy=(bl[1]+br[1]+tl[1]+tr[1])/4;
  const stripH=m.h/rows;
  const ax=(br[0]-bl[0]+tr[0]-tl[0])/(2*m.w),ay=(br[1]-bl[1]+tr[1]-tl[1])/(2*m.w);
  const bx=(bl[0]-tl[0]+br[0]-tr[0])/(2*stripH),by=(bl[1]-tl[1]+br[1]-tr[1])/(2*stripH);
  ctx.save();shape([bl,tl,tr,br]);ctx.clip();ctx.transform(ax,ay,bx,by,cx,cy);
  ctx.translate(0,(j+.5)*stripH);ctx.scale(scale,scale);ctx.translate(-200,-558);
  ctx.globalAlpha=p.opacity*reveal;
  {const g=ctx.createLinearGradient(0,19,0,558);g.addColorStop(0,'rgba(32,58,40,.03)');g.addColorStop(.65,'rgba(32,58,40,.25)');g.addColorStop(.78,'rgba(32,58,40,.9)');g.addColorStop(1,'#203a28');ctx.fillStyle=g;ctx.fill(new Path2D('M200 19 Q202 282 205 541 L212 558 H188 L195 541 Q198 282 200 19Z'));}
  ctx.fillStyle='#203a28';ctx.fill(leaf);ctx.restore();
 }
}
function opticalRender(m){
 // Render on the entire scene, not just the lower world layout box.
 const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(m.W*dpr),h=Math.round(m.viewportH*dpr);
 if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
 surface.style.top=(-m.topInset)+'px';surface.style.width=m.W+'px';surface.style.height=m.viewportH+'px';
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 ctx.setTransform(dpr,0,0,dpr,0,m.topInset*dpr);
 silhouettes=poses.map((p,i)=>mesh(p,m,i)).sort((a,b)=>(a.p.z+(a.i===selected?500:0))-(b.p.z+(b.i===selected?500:0)));
 for(const s of silhouettes){const {p,L,R,poly}=s;if(p.opacity<.01)continue;
  ctx.save();ctx.globalAlpha=p.opacity;sheetPath(s);
   const g=ctx.createLinearGradient(L[0][0],L[0][1],R[R.length-1][0],R[R.length-1][1]);
   const translucent=phase==='intro';g.addColorStop(0,translucent?'rgba(253,252,245,.24)':'rgba(253,252,245,.52)');g.addColorStop(.28,translucent?'rgba(247,248,240,.16)':'rgba(247,248,240,.38)');g.addColorStop(.72,translucent?'rgba(250,250,242,.19)':'rgba(250,250,242,.42)');g.addColorStop(1,translucent?'rgba(238,243,234,.22)':'rgba(238,243,234,.47)');
   ctx.fillStyle=g;const contact=p.growthContact;ctx.shadowColor=contact===undefined?'rgba(49,65,60,.09)':'rgba(25,48,34,'+mix(.20,.09,ease(contact))+')';ctx.shadowBlur=contact===undefined?8:mix(24,8,ease(contact));ctx.shadowOffsetY=contact===undefined?4:mix(13,4,ease(contact));ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
   ctx.save();sheetPath(s);ctx.clip();ctx.globalAlpha=p.opacity*(phase==='intro'?.12:.4);ctx.fillStyle=paperGrain;ctx.fillRect(0,-m.topInset,m.W,m.viewportH);ctx.restore();
   // Let the translucent paper fill define its silhouette, without a drawn outline.
   drawCentralLeaf(s,m);
   ctx.restore()
 }
 if(phase==='explore')softenOverlapSeams(m,dpr,w,h);
}
function inside(x,y,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit}
function pick(e){const r=root.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(let j=silhouettes.length-1;j>=0;j--){let s=silhouettes[j];if(s.p.opacity>.3&&inside(x,y,s.poly))return s.i}return -1}
scene.addEventListener('click',e=>{if(treeReturn||e.target.closest('.project-tree'))return;if(phase==='intro'){if(performance.now()>=blockClick&&!e.target.closest('#nav, #reset, #detail'))start();return}if(phase!=='explore'||performance.now()<blockClick||e.target.closest('.anchor, #nav, #reset, #detail, .heading'))return;const i=pick(e);if(i<0)return;if(i!==Math.round(focus)){target=i;wheelAt=0;return}open(i)});

function measure(){
 const r=root.getBoundingClientRect(),s=scene.getBoundingClientRect(),W=r.width,V=s.height;
 // Fixed intro paper size; shrink only to fit a small viewport.
 const w=Math.min(185,W*.43); // Restore original intro stack size; keep revised forest layout.
 // Layout is determined by the available viewport, not the input device.
 const compact=Math.max(ease(clamp((1.45-W/Math.max(1,V))/.65)),ease(clamp((850-W)/350)));
 const galleryW=Math.min(260,W*.43,Math.max(185,W*.19)); // Monotonic width; compact layout changes spacing, not paper size.
 return {W,H:r.height,w,h:w*(9.5/7),topInset:r.top-s.top,viewportH:V,compact,galleryW,
  trackW:Math.min(W,V*1.6),trackStep:mix(Math.min(W*.84/Math.max(1,Math.min(N-1,7)),galleryW*.70),galleryW*.55,compact)};
}
function introPose(i,m){return {x:m.W*.5,y:m.viewportH*.5-m.topInset+m.h*1.15/2,z:-(N-1-i)*Math.min(12,84/Math.max(1,N-1)),ry:0,rz:0,fall:0,opacity:1,scale:1.15}}
// Reference composition: ascending convex arc, cards hanging below their anchors.
// A single continuous arc, shared by the entire stack and its timeline.
// The stack opens onto a shallow continuous curved track.
// A single reference parabola, uniformly scaled in both dimensions.
function trackY(x,m){
 const q=.5+(x-m.W*.5)/Math.max(1,m.trackW);
 return m.viewportH*(.15+.10*m.compact)-m.topInset+(.62/1.6)*m.trackW*(1-q)*(1-q);
}
function anchorAt(i,m,f=focus){
 const effective=f<0?f*mix(.85,.38,m.compact):f;
 // At the final stop, leave a longer continuation on narrow portrait screens.
 const tailShift=m.W<=650?Math.min(42,m.W*.095)*ease(clamp(f-(N-2))):0;
 const x=m.W*.5+(i-effective)*m.trackStep-tailShift;
 return {x,y:trackY(x,m)};
}
function backAt(m){
 const pad=Math.min(48,m.W*.16);
 const x=touchLayout()&&m.W<=700?m.W*.26:clamp(m.W*.5-1.65*m.trackStep,pad,m.W-pad);
 return {x,y:trackY(x,m)};
}
// Exact projection of the top midpoint for upright sheets; no iterative mesh calculations.
function topCenter(p,m){const ry=p.ry*Math.PI/180,rz=p.rz*Math.PI/180,a=m.h*p.scale*Math.sin(rz),b=-m.h*p.scale*Math.cos(rz);const z=p.z-a*Math.sin(ry);const v=project(p.x+a*Math.cos(ry),p.y+b,z,m);return {x:v[0],y:v[1]}}
function alignTop(p,m,i,x,y){const e=topCenter(p,m),ry=p.ry*Math.PI/180,rz=p.rz*Math.PI/180,z=p.z-m.h*p.scale*Math.sin(rz)*Math.sin(ry),camera=Math.max(780,m.W*1.05),k=camera/Math.max(180,camera-z);p.x+=(x-e.x)/k;p.y+=(y-e.y)/k;return p}
// A single impact transfers velocity to the circle. It flies independently.
function flight(u,m){
 const t=clamp((u-HIT)/(PUSH-HIT)),s=t*t*(3-2*t);
 const y0=impactAnchor.y+5, room=y0+m.topInset-38;
 const rise=Math.max(0,Math.min(m.viewportH*.125,105,room));
 const dx=clamp(m.W*.045,16,60);
 const sign=impactAnchor.x>m.W*.80?-1:1;
 return {x:impactAnchor.x+sign*dx*s,y:y0-rise*s};
}
// Contact uses the restored circle radius, including squash.
function circleBottom(u){const stretch=u>=HIT?1+.06*Math.sin(Math.PI*clamp((u-HIT)/.12)):1;return 7*stretch}
function currentDot(u,m){return flight(u,m)}
// Codrops 3DStackMotion: coherent group orientation and successive depth offsets.
 // Keep the planes parallel, like the supplied blue bank-card reference.
// Common track geometry, continuous through the intro-to-gallery handoff.
function archivePose(i,m,f=focus,amount=1){
 const d=i-f,a=anchorAt(i,m,f),t=clamp(a.x/m.W),k=m.galleryW/260;
 const size=m.galleryW/m.w*mix(.96,1.04,m.compact);
 const p={x:a.x,y:a.y+m.h,z:(55+t*105+lift[i]*.35*amount)*k,ry:-38+t*14,rz:-24+t*12,fall:0,opacity:clamp(1-(Math.abs(d)-4.1)*.65),scale:size};
 const compactGap=m.galleryW*.32+5;
 return alignTop(p,m,i,a.x+mix(Math.min(m.galleryW*.16,25),0,m.compact),a.y+mix(Math.max(35,88-lift[i]*amount*.48)*k,compactGap,m.compact));
}
const actualMobileReader=()=>navigator.maxTouchPoints>0&&(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
let fullReader=false;
function panelTarget(m){
 const W=m.W,H=m.viewportH,rotated=fullReader&&actualMobileReader()&&H>W;
 const pad=fullReader?0:clamp(W*.018,8,22);
 const iw=fullReader?Math.min(rotated?H:W,(rotated?W:H)*16/9):Math.min(W*(mobile()?.92:.86)-2*pad,(H*.72-2*pad)*16/9);
 const w=iw+2*pad,h=iw*9/16+2*pad;
 detail.classList.toggle('mobile-rotated-reader',rotated);
 return {x:(W-w)/2,y:(H-h)/2,w,h,pad,rotated};
}
function detailProgress(now){return phase==='closing'?closeFrom*(1-clamp((now-closingAt)/CLOSE_MS)):phase==='detail'?1:clamp((now-openedAt)/OPEN_MS)}
function renderPanel(m,u){
 if(!impactAnchor||u<PUSH){detail.classList.remove('morphing','visible','content-ready');return}
 const t=ease(clamp((u-PUSH)/(.92-PUSH))),dest=panelTarget(m),r=7,dot=currentDot(PUSH,m);
 const w=mix(r*2,dest.w,t),h=mix(r*2,dest.h,t);
 const x=mix(dot.x-r,dest.x,t),y=mix(dot.y+m.topInset-r,dest.y,t);
 detail.style.left=x+'px';detail.style.top=y+'px';detail.style.width=w+'px';detail.style.height=h+'px';detail.style.borderRadius=mix(r,2,t)+'px';
 detail.style.setProperty('--reader-angle',dest.rotated?String(-90*t)+'deg':'0deg');
 detail.style.setProperty('--paper-pad',dest.pad+'px');
 // Render the finished page at its native aspect ratio inside the same growing silhouette.
 detail.style.setProperty('--page-width',dest.w+'px');detail.style.setProperty('--page-height',dest.h+'px');
 detail.style.setProperty('--page-scale-x',String(w/dest.w));detail.style.setProperty('--page-scale-y',String(h/dest.h));
 detail.style.setProperty('--page-clip-radius',mix(r,2,t)+'px');
 detail.style.setProperty('--reveal',String(ease(clamp((u-.76)/.24))));
 detail.classList.add('morphing');detail.classList.toggle('content-ready',u>=PUSH);detail.classList.toggle('visible',phase==='detail');
}
function between(a,b,t){const o={};for(const k in a)o[k]=mix(a[k],b[k],t);return o}
function drawSheet(obj,p,m,i){const {card,strips}=obj;card.style.width=m.w+'px';card.style.height=m.h+'px';card.style.transform='translate3d('+ (p.x-m.w/2)+'px,'+(p.y-m.h)+'px,'+p.z+'px) rotateY('+p.ry+'deg) rotateZ('+p.rz+'deg) scale('+p.scale+')';card.style.opacity=p.opacity;card.style.zIndex=String(Math.round(100+p.z+(selected===i&&phase!=='explore'?500:0)));

}
const FALL_STAGGER=Math.min(.12,.84/Math.max(1,N-1)),FALL_DURATION=.68,DOWN_END=(N-1)*FALL_STAGGER+FALL_DURATION,LAUNCH_START=DOWN_END+.10,LAUNCH_END=LAUNCH_START+1.35;
function settleTarget(v){const n=Math.round(v);return Math.abs(n-v)<.24?n:v}
function frame(now){
 const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(elapsed,.05),playDt=Math.min(elapsed,.15);last=now;const m=measure();if(phase==='explore'&&!drag&&Math.abs(velocity)>.015){target=clamp(target+velocity*dt,-1,N-1);velocity*=Math.exp(-dt*8);if(Math.abs(velocity)<.18||(target===-1&&velocity<0)||(target===N-1&&velocity>0)){velocity=0;target=settleTarget(target)}}if(phase==='explore'&&wheelAt){
 const idle=now-wheelAt;
 if(idle>150){
  target=settleTarget(target);wheelAt=0;scrollSpeed=0;wheelDirection=0;
 }
}focus=mix(focus,target,1-Math.exp(-dt*(drag?35:22)));if(Math.abs(focus-target)<.001)focus=target;
 if(phase==='animation'){
  if(returning){unfold=Math.max(0,unfold-dt/LAUNCH_END)}
  else{unfold=Math.min(1,unfold+playDt/(LAUNCH_END*1.5));unfoldTarget=1}
  if(drag){drag=null;scene.classList.remove('dragging')}
 }
 if(phase==='animation'&&returning&&unfold===0&&unfoldTarget===0){returning=false;launchLocked=false;lastWheel=performance.now();setPhase('intro');$('eyebrow').textContent='01 / LAYERS';$('headline').textContent='지금의 나를 이루기까지';$('hint').textContent=mobile()?'터치하여 레이어를 펼치세요.':'클릭하여 레이어를 펼치세요.';$('nav').hidden=true;cards.forEach((o,i)=>o.card.disabled=i!==0)}
 if(phase==='animation'&&unfold===1&&unfoldTarget===1){clearIntroControl();autoUnfold=false;launchLocked=false;gate=true;lastWheel=performance.now();setPhase('explore');unfold=unfoldTarget=1;$('nav').hidden=false;$('hint').textContent=mobile()?'좌우로 탐색 · 아래로 드래그하여 접기':'스크롤하여 탐색';$('eyebrow').textContent='02 / EXPLORE';$('headline').textContent='';cards.forEach(o=>o.card.disabled=false)}
 const time=unfold*LAUNCH_END;const archive=phase==='explore'||(!treeReturn&&(phase==='opening'||phase==='detail'||phase==='closing'));
 const active=archive||phase==='animation'&&unfold*LAUNCH_END>=LAUNCH_START;
 for(let i=0;i<N;i++){const d=i-focus;const want=active?100*Math.exp(-Math.pow(Math.abs(d)/.60,2)):0;lift[i]=phase==='animation'?want:mix(lift[i],want,1-Math.exp(-dt*14))}
 let points=[];
 for(let i=0;i<N;i++){
  let p=introPose(i,m);
  if(phase==='animation'){
   if(i<N){
    const peel=N-1-i,fall=ease((time-peel*FALL_STAGGER)/FALL_DURATION);
    p.fall=fall;p.y+=p.fall*i*Math.min(2,14/Math.max(1,N-1));p.z+=p.fall*i*Math.min(3,21/Math.max(1,N-1));
   }
   if(time>=LAUNCH_START){const t=clamp((time-LAUNCH_START)/1.35),q=ease(t);const dest=archivePose(i,m,focus,1);p=between(p,dest,q);p.y-=Math.sin(Math.PI*t)*m.H*.24;p.z+=Math.sin(Math.PI*t)*45}
  }else if(archive){
   p=archivePose(i,m);
   if(selected>=0&&(phase==='opening'||phase==='detail'||phase==='closing')){
    const u=detailProgress(now),hit=impactAnchor||anchorAt(selected,m);
    if(i===selected){
     const start=impactPose||p;
     const contact=alignTop({...start},m,i,hit.x,hit.y+5+circleBottom(HIT));
     const release=HIT+(PUSH-HIT)*.56;
     const pushedDot=flight(release,m);
     const pushed=alignTop({...contact},m,i,pushedDot.x,pushedDot.y+circleBottom(release));
     if(u<HIT){
      const q=clamp(u/HIT);p=between(start,contact,ease(q));
     }else if(u<=release){
      // The paper edge stays in contact with the underside of the moving dot.
      const dot=flight(u,m);
      p=alignTop({...contact},m,i,dot.x,dot.y+circleBottom(u));
     }else{
      // Only after the shared push does the paper peel away.
      const t=clamp((u-release)/(1-release)),q=ease(t);
      const dest={...p,x:m.W*(mobile()?.5:.27),y:m.viewportH*(mobile()?.48:.78)-m.topInset,z:120,ry:-13,rz:-7,scale:mobile()?1.10:1.26,opacity:1};
      p=between(pushed,dest,q);
      p.opacity*=1-ease(clamp((t-.08)/.65));
     }
    }else{const q=ease(clamp((u-.24)/.55));p.y-=q*m.viewportH*.035;p.opacity*=1-q*.83}
   }
  }
  if(treeReturn){p.opacity=0;}else if(phase==='intro'){p.opacity*=ease(clamp((now-homeRevealAt)/650));}
  poses[i]=p;cards[i].card.classList.toggle('selected',selected===i&&phase!=='explore');drawSheet(cards[i],p,m,i);
  const base=selected===i&&impactAnchor?impactAnchor:anchorAt(i,m);const a=anchors[i];const ax=base.x,ay=base.y;points.push([ax,ay+5]);
  a.style.left=ax+'px';a.style.top=ay+'px';const firstEndpoint=i===0&&phase==='explore'&&focus<-.5;a.querySelectorAll('span,b').forEach(el=>el.style.visibility=m.compact>.55&&Math.abs(i-Math.round(focus))>0&&!firstEndpoint?'hidden':'');a.classList.toggle('first-endpoint',firstEndpoint);const edge=Math.min(ax,m.W-ax);a.style.visibility=edge<(m.compact>.55?-7:20)||ay+m.topInset<45||ay+m.topInset>m.viewportH-24?'hidden':'visible';a.style.setProperty('--edge-fade',String(m.compact>.55?clamp((edge+7)/17):1));a.classList.toggle('active',Math.abs(i-focus)<.5);a.classList.toggle('visited',visited.has(i));a.classList.toggle('picked',selected===i);a.disabled=phase!=='explore';
  const u=selected===i&&phase!=='explore'?detailProgress(now):0;
  const flying=selected===i&&impactAnchor&&u>=HIT;
  const dot=flying?currentDot(u,m):null;
  a.classList.toggle('absorbed',selected===i&&u>=PUSH);
  a.style.setProperty('--bump',dot?(dot.y-(ay+5))+'px':'0px');
  a.style.setProperty('--fly-x',dot?(dot.x-ax)+'px':'0px');
  const squash=flying?1+.06*Math.sin(Math.PI*clamp((u-HIT)/.12)):1;
  a.style.setProperty('--dot-stretch',String(squash));
  if(selected===i&&u>=HIT&&u<PUSH){a.style.visibility='visible'}

 }
 opticalRender(m);
 const growing=$('stillGrowing');
 if(phase==='intro'){
  const vertices=silhouettes.flatMap(s=>s.poly);
  const top=Math.min(...vertices.map(v=>v[1])),left=Math.min(...vertices.map(v=>v[0])),right=Math.max(...vertices.map(v=>v[0]));
  const bottom=Math.max(...vertices.map(v=>v[1]));
  growing.style.left=(right-12)+'px';
  growing.style.top=(bottom+m.topInset-12)+'px';
  updateForestLabels({left,right,top:top+m.topInset,bottom:bottom+m.topInset});
 }
 svg.setAttribute('viewBox','0 0 '+m.W+' '+m.H);
 const touchBack=touchLayout(),atStart=phase==='explore'&&focus<-.965&&target<-.965;
 const ba=backAt(m),a0=atStart?ba:anchorAt(0,m),a1=anchorAt(N-1,m);
 // Exact quadratic between the same track coordinates used by the anchors.
 const midX=(a0.x+a1.x)/2,midY=2*trackY(midX,m)-(a0.y+a1.y)/2;
 const trackD='M '+a0.x+' '+(a0.y+5)+' Q '+midX+' '+(midY+5)+' '+a1.x+' '+(a1.y+5);
 // Draw the chevron at the exact curve endpoint in the same SVG coordinate space.
 const angle=Math.atan2(trackY(ba.x+1,m)-trackY(ba.x-1,m),2);
 const ux=Math.cos(angle),uy=Math.sin(angle),vx=-uy,vy=ux;
 const tipX=ba.x,tipY=ba.y+5,arm=10*19/28,spread=6*19/28;
 const wing=(sign)=>(tipX+ux*arm+sign*vx*spread)+' '+(tipY+uy*arm+sign*vy*spread);
 path.setAttribute('d',atStart?'M '+wing(-1)+' L '+tipX+' '+tipY+' L '+wing(1)+' '+trackD:trackD);
 const futureFade=phase==='explore'?clamp((focus-(N-1.65))/.65):0;
 const endX=m.W-Math.min(12,m.W*.035),startX=a1.x,midFuture=(startX+endX)/2;
 const endY=trackY(endX,m),controlY=2*trackY(midFuture,m)-(a1.y+endY)/2;
 const futureVisible=futureFade>0&&endX>startX+24;
 futurePath.setAttribute('d',futureVisible?'M '+startX+' '+(a1.y+5)+' Q '+midFuture+' '+(controlY+5)+' '+endX+' '+(endY+5):'');
 futurePath.style.opacity=String(futureFade*.72);futureText.style.opacity=String(futureVisible?futureFade:0);
 const seedEntry=$('contactBloom');if(seedEntry){
  const seedScale=1+.30*clamp((m.W-600)/1000);
  const seedRight=endX-(m.W<=650?6:36);
  // SVG is 120x95 for a 240x190 viewBox. Its transformed centerline
  // is 15px left of the entry right edge, and its 84% pivot is 35px below entry top.
  // The bud center (120,31) is 64.3 CSS px above that pivot at scale 1.
  const budX=seedRight-15;
  const budTrackY=trackY(budX,m)+5+m.topInset;
  const budCenterOffset=2*seedScale;
  const seedTop=budTrackY+budCenterOffset-35+64.3*seedScale;
  seedEntry.hidden=!futureVisible||futureFade<.2;seedEntry.style.left=seedRight+'px';seedEntry.style.top=seedTop+'px';
  seedEntry.style.opacity=String(futureFade);seedEntry.style.setProperty('--seed-scale',String(seedScale));
 }
 // Letter baselines follow the same quadratic curve, 10px above the dotted track.
 futureLabelPath.setAttribute('d',futureVisible?'M '+startX+' '+(a1.y-5)+' Q '+midFuture+' '+(controlY-5)+' '+endX+' '+(endY-5):'');
 futureTextPath.setAttribute('startOffset','54%');
 futureText.setAttribute('font-size','11');futureText.setAttribute('letter-spacing','.35');
 const back=$('fold'),br=root.getBoundingClientRect();
 back.hidden=touchBack?phase!=='explore':!atStart;back.classList.toggle('mobile-fold',touchBack);back.style.left=touchBack?'50%':(br.left+ba.x)+'px';back.style.top=touchBack?'auto':(br.top+ba.y+5)+'px';
 const tangent=Math.atan2(trackY(ba.x+1,m)-trackY(ba.x-1,m),2)*180/Math.PI;
 back.style.setProperty('--back-angle',touchBack?'-90deg':tangent+'deg');
 const edgeBack=$('foldEdge');edgeBack.hidden=!touchBack||!atStart;edgeBack.style.left=(br.left+ba.x)+'px';edgeBack.style.top=(br.top+ba.y+5)+'px';edgeBack.style.setProperty('--back-angle',tangent+'deg');$('counter').textContent=(Math.max(0,Math.round(focus)+1))+' / '+N;$('prev').disabled=target<=-1;$('next').disabled=target>=N-1;
 if(selected>=0&&['opening','detail','closing'].includes(phase)){if(treeReturn)renderTreePanel(m,detailProgress(now));else renderPanel(m,detailProgress(now));}
 if(treeReturn)updateForestLabels();
 if(phase==='opening'&&now-openedAt>=OPEN_MS){addFruit(items[selected]);setPhase('detail');detail.classList.add('visible');detail.setAttribute('aria-hidden','false')}
 if(phase==='closing'&&now-closingAt>=CLOSE_MS){target=Math.round(focus);selected=-1;impactPose=null;impactAnchor=null;detail.classList.remove('morphing','visible','content-ready');if(treeReturn){const back=treeReturn;treeReturn=null;back.tree?.classList.remove('tree-chosen');scene.classList.remove('tree-route');if(back.phase==='intro')homeRevealAt=now;setPhase(back.phase);updateForestLabels();$('nav').hidden=back.phase==='intro';}else setPhase('explore')}
 requestAnimationFrame(frame)
}
function enterTransition(){
 if(phase==='explore'){
  returnFocus=focus;target=focus;velocity=0;scrollSpeed=0;wheelAt=0;
  unfold=unfoldTarget=1;gate=false;
 }
 if(phase==='intro'||phase==='explore'){setPhase('animation');cards.forEach(o=>o.card.disabled=true);$('nav').hidden=true}
 scene.classList.remove('intro-card-hover');
}
function start(){if(phase!=='intro')return;enterTransition();clearIntroControl();target=focus=returnFocus=-1;autoUnfold=true;unfoldTarget=1;$('hint').textContent=''}
function navigate(delta,axis='y'){
 if(returning||phase==='animation')return;
 if(!delta||!['intro','explore'].includes(phase))return;
 if(axis==='x'){
  if(phase==='explore')target=clamp(target+delta,-1,N-1);
  return;
 }
 if(phase==='explore'){if(delta>=0)return;enterTransition();clearIntroControl();autoUnfold=false;unfoldTarget=0;returning=true;return}
 if(phase==='intro'){if(delta<=0)return;start();return}
}
function reset(){introTouch=null;clearIntroControl();returning=false;gate=false;launchLocked=false;unfold=unfoldTarget=0;returnFocus=-1;autoUnfold=false;velocity=0;wheelAt=0;scrollSpeed=0;lastWheel=0;selected=-1;impactPose=null;impactAnchor=null;detail.classList.remove('visible','morphing','content-ready');detail.setAttribute('aria-hidden','true');setPhase('intro');scene.classList.remove('intro-card-hover');cards.forEach((o,i)=>o.card.disabled=i!==0);$('eyebrow').textContent='01 / LAYERS';$('headline').textContent='지금의 나를 이루기까지';$('hint').textContent=mobile()?'터치하여 레이어를 펼치세요.':'클릭하여 레이어를 펼치세요.';$('nav').hidden=true;hover=false;target=focus=Math.floor((N-1)/2);lift.fill(0)}

let projectPages=[],readerTitle='';
function pagesFor(p){return Array.isArray(p.pages)?p.pages.filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()):[]}
let raonSlideIndex=0,raonTouchStart=null,slideBusy=false,slideEpoch=0;
const pageCache=new Map();
function preparePage(i,pages=projectPages){
 const url=pages[i];if(!url)return Promise.reject(new Error('Missing page'));
 if(!pageCache.has(url)){
  const img=new Image();img.src=url;
  const ready=img.decode().then(()=>img).catch(err=>{pageCache.delete(url);throw err});
  pageCache.set(url,ready);
 }
 return pageCache.get(url);
}
function updatePageNav(){
 $('raonCount').textContent=String(raonSlideIndex+1).padStart(2,'0')+' / '+String(projectPages.length).padStart(2,'0');
 $('raonPrev').disabled=slideBusy||raonSlideIndex===0;
 $('raonNext').disabled=slideBusy||raonSlideIndex===projectPages.length-1;
}
function warmPages(i){for(const j of [i-1,i+1])if(j>=0&&j<projectPages.length)preparePage(j).catch(()=>{})}
async function renderRaonSlide(){
 const epoch=++slideEpoch;slideBusy=true;updatePageNav();
 const media=$('raonReader').querySelector('.raon-reader-media');media.querySelectorAll('.page-turn-copy').forEach(el=>el.remove());
 const image=$('raonSlide');image.getAnimations().forEach(a=>a.cancel());
 try{
  const ready=await preparePage(raonSlideIndex);
  if(epoch!==slideEpoch||!detail.classList.contains('has-slides'))return;
  image.src=ready.src;image.alt=readerTitle+' 포트폴리오 '+(raonSlideIndex+1)+' / '+projectPages.length+' 페이지';
  await image.decode();
  if(epoch!==slideEpoch||!detail.classList.contains('has-slides'))return;
  image.style.visibility='visible';detail.classList.add('slide-loaded');warmPages(raonSlideIndex);
 }catch(err){if(epoch===slideEpoch)detail.classList.remove('slide-loaded')}
 finally{if(epoch===slideEpoch){slideBusy=false;updatePageNav()}}
}
// Project a flexible sheet strip by strip, including perspective along its height.
function turnPaper(canvas,front,back,direction,epoch){
 const media=$('raonSlide').parentElement,W=media.clientWidth,H=media.clientHeight;
 const pad=Math.ceil(Math.max(W,H)*.65),dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.ceil((W+2*pad)*dpr);canvas.height=Math.ceil((H+2*pad)*dpr);
 Object.assign(canvas.style,{left:-pad+'px',top:-pad+'px',width:W+2*pad+'px',height:H+2*pad+'px'});
 const g=canvas.getContext('2d'),N=64,cam=Math.max(W*3.5,800);
 // Perspective is anchored at the fixed left binding, not the page centre.
 const project=(x,y,z)=>{const k=cam/(cam-z);return [x*k,H/2+(y-H/2)*k]};
 function triangle(img,s0,s1,s2,d0,d1,d2){
  const ax=s1[0]-s0[0],ay=s1[1]-s0[1],bx=s2[0]-s0[0],by=s2[1]-s0[1],det=ax*by-ay*bx;
  if(Math.abs(det)<1e-9)return;
  const X=d1[0]-d0[0],Y=d1[1]-d0[1],U=d2[0]-d0[0],V=d2[1]-d0[1];
  const A=(X*by-U*ay)/det,B=(Y*by-V*ay)/det,C=(U*ax-X*bx)/det,D=(V*ax-Y*bx)/det;
  // Expand only the texture sampling triangles, then clip the entire sheet once.
  // This covers subpixel antialias gaps without drawing outside the paper.
  const points=[d0,d1,d2],cx=(d0[0]+d1[0]+d2[0])/3,cy=(d0[1]+d1[1]+d2[1])/3;
  const expanded=points.map(p=>{const dx=p[0]-cx,dy=p[1]-cy,k=1+1.5/Math.max(.01,Math.hypot(dx,dy));return [cx+dx*k,cy+dy*k]});
  // Use offset edge lines rather than radial expansion for narrow triangles.
  const edges=points.map((p,i)=>{const q=points[(i+1)%3],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)||1;let nx=-dy/len,ny=dx/len;if((cx-p[0])*nx+(cy-p[1])*ny>0){nx=-nx;ny=-ny}return {x:p[0]+nx*.85,y:p[1]+ny*.85,dx,dy}});
  const clip=edges.map((e,i)=>{const f=edges[(i+2)%3],den=e.dx*f.dy-e.dy*f.dx;if(Math.abs(den)<1e-8)return expanded[i];const t=((f.x-e.x)*f.dy-(f.y-e.y)*f.dx)/den;return [e.x+e.dx*t,e.y+e.dy*t]});
  g.save();g.beginPath();g.moveTo(...clip[0]);g.lineTo(...clip[1]);g.lineTo(...clip[2]);g.closePath();g.clip();
  g.transform(A,B,C,D,d0[0]-A*s0[0]-C*s0[1],d0[1]-B*s0[0]-D*s0[1]);g.drawImage(img,0,0);g.restore();
 }
 return new Promise(resolve=>{
  const start=performance.now(),duration=1050;
  function frameTurn(now){
   if(epoch!==slideEpoch||phase!=='detail'){resolve(false);return}
   const t=clamp((now-start)/duration),progress=t*t*(3-2*t),q=direction>0?progress:1-progress;
   g.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);g.clearRect(-pad,-pad,W+2*pad,H+2*pad);
   // Moving bend travels from the free edge toward the hinge.
   const nodes=[],bend=Math.sin(Math.PI*q),radius=.95;
   let x=0,z=0;
   for(let j=0;j<=N;j++){
    const u=j/N;
    if(j){const v=(j-.5)/N,angle=Math.PI*.5*q+bend*radius*(v-.5);x+=Math.cos(angle)*W/N;z+=Math.sin(angle)*W/N;}
    const xx=x;
    const lift=Math.sin(Math.PI*u)*bend*H*.035;
    nodes.push({u,x:xx,z,top:project(xx,-lift,z),bottom:project(xx,H+lift,z)});
   }
   // Paint the turning sheet over the already decoded next page.
   const strips=Array.from({length:N},(_,j)=>j).sort((a,b)=>nodes[a].z+nodes[a+1].z-nodes[b].z-nodes[b+1].z);
   g.globalAlpha=1;
   g.save();g.beginPath();
   // Union of the quadrilaterals: consistent winding even as the sheet curls.
   for(let j=0;j<N;j++){let poly=[nodes[j].top,nodes[j+1].top,nodes[j+1].bottom,nodes[j].bottom];let area=0;for(let k=0;k<4;k++){const a=poly[k],b=poly[(k+1)%4];area+=a[0]*b[1]-b[0]*a[1]}if(area<0)poly.reverse();g.moveTo(...poly[0]);for(let k=1;k<4;k++)g.lineTo(...poly[k]);g.closePath()}
   g.clip();
   for(const j of strips){
    const a=nodes[j],b=nodes[j+1],face=b.x-a.x>=0;
    const img=front,sw=img.naturalWidth,sh=img.naturalHeight;
    const u0=a.u*sw,u1=b.u*sw;
    if(face){
     triangle(img,[u0,0],[u1,0],[u1,sh],a.top,b.top,b.bottom);
     triangle(img,[u0,0],[u1,sh],[u0,sh],a.top,b.bottom,a.bottom);
    }else{
     g.fillStyle='#eee9d9';g.beginPath();g.moveTo(...a.top);g.lineTo(...b.top);g.lineTo(...b.bottom);g.lineTo(...a.bottom);g.closePath();g.fill();
    }
   }
   // A single continuous gradient over the sheet avoids individual strip shadows.
   const x0=Math.min(...nodes.map(n=>n.top[0])),x1=Math.max(...nodes.map(n=>n.top[0]));
   if(x1-x0>.01){
    const shade=g.createLinearGradient(x0,0,x1,0);
    for(let j=0;j<=16;j++){const u=j/16,angle=Math.PI*.5*q+bend*radius*(u-.5);shade.addColorStop(u,'rgba(30,42,32,'+Math.min(.23,Math.abs(Math.sin(angle))*.16)+')')}
    g.fillStyle=shade;g.fillRect(-pad,-pad,W+2*pad,H+2*pad);
   }
   g.restore();g.globalAlpha=1;
   if(t<1)requestAnimationFrame(frameTurn);else resolve(true);
  }
  requestAnimationFrame(frameTurn);
 });
}
async function moveRaonSlide(direction){
 if(slideBusy||!detail.classList.contains('has-slides')||phase!=='detail')return;
 const next=clamp(raonSlideIndex+direction,0,projectPages.length-1);if(next===raonSlideIndex)return;
 resetPageZoom();
 const epoch=slideEpoch;slideBusy=true;updatePageNav();
 let overlay;
 try{
  const [ready,front]=await Promise.all([preparePage(next),preparePage(raonSlideIndex)]);
  if(epoch!==slideEpoch||phase!=='detail')return;
  const old=$('raonSlide'),media=old.parentElement;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   overlay=document.createElement('canvas');overlay.className='page-turn-mesh';overlay.setAttribute('aria-hidden','true');media.append(overlay);
   // Keep the old page in place until the first canvas frame is ready.
   const turn=turnPaper(overlay,direction>0?front:ready,direction>0?ready:front,direction,epoch);
   if(direction>0){await new Promise(requestAnimationFrame);old.src=ready.src;await old.decode()}
   if(!await turn)return;
   if(direction<0){old.src=ready.src;await old.decode()}
  }else{old.src=ready.src;await old.decode()}
  if(epoch!==slideEpoch||phase!=='detail')return;
  raonSlideIndex=next;old.alt=readerTitle+' 포트폴리오 '+(next+1)+' / '+projectPages.length+' 페이지';warmPages(next);
 }catch(err){}finally{overlay?.remove();if(epoch===slideEpoch){slideBusy=false;updatePageNav()}}
}
$('raonPrev').addEventListener('click',()=>moveRaonSlide(-1));
$('raonNext').addEventListener('click',()=>moveRaonSlide(1));
// Touch gestures are confined to the page viewport, not the browser viewport.
const pageMedia=$('raonReader').querySelector('.raon-reader-media');
const pageTouches=new Map();let pageZoom=1,pagePanX=0,pagePanY=0,pageGesture=null;
function applyPageZoom(){
 const W=pageMedia.clientWidth,H=pageMedia.clientHeight;
 pagePanX=clamp(pagePanX,-W*(pageZoom-1)/2,W*(pageZoom-1)/2);
 pagePanY=clamp(pagePanY,-H*(pageZoom-1)/2,H*(pageZoom-1)/2);
 $('raonSlide').style.transform='translate('+pagePanX+'px,'+pagePanY+'px) scale('+pageZoom+')';
 pageMedia.classList.toggle('page-zoomed',pageZoom>1.001);
}
function resetPageZoom(){pageZoom=1;pagePanX=pagePanY=0;pageTouches.clear();pageGesture=null;applyPageZoom()}
function pagePoint(e){
 const r=pageMedia.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
 return detail.classList.contains('mobile-rotated-reader')?{x:-y,y:x}:{x,y};
}
function beginPinch(){
 const [a,b]=[...pageTouches.values()];
 pageGesture={kind:'pinch',distance:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),scale:pageZoom,x:(a.x+b.x)/2,y:(a.y+b.y)/2,panX:pagePanX,panY:pagePanY};
}
pageMedia.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||phase!=='detail'||slideBusy)return;
 e.preventDefault();pageMedia.setPointerCapture(e.pointerId);const p=pagePoint(e);pageTouches.set(e.pointerId,p);
 if(pageTouches.size===2)beginPinch();
 else if(pageTouches.size===1)pageGesture={kind:pageZoom>1.001?'pan':'swipe',x:p.x,y:p.y,panX:pagePanX,panY:pagePanY};
});
pageMedia.addEventListener('pointermove',e=>{
 if(!pageTouches.has(e.pointerId)||!pageGesture)return;
 const p=pagePoint(e);pageTouches.set(e.pointerId,p);const g=pageGesture;
 if(g.kind==='pinch'&&pageTouches.size>=2){
  const [a,b]=[...pageTouches.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  pageZoom=clamp(g.scale*Math.hypot(b.x-a.x,b.y-a.y)/g.distance,1,5);
  const k=pageZoom/g.scale;pagePanX=mx-(g.x-g.panX)*k;pagePanY=my-(g.y-g.panY)*k;applyPageZoom();
 }else if(g.kind==='pan'){pagePanX=g.panX+p.x-g.x;pagePanY=g.panY+p.y-g.y;applyPageZoom()}
});
function finishPagePointer(e){
 if(!pageTouches.has(e.pointerId))return;
 const p=pagePoint(e),g=pageGesture;pageTouches.delete(e.pointerId);
 if(pageTouches.size===1){const v=[...pageTouches.values()][0];pageGesture={kind:'pan',x:v.x,y:v.y,panX:pagePanX,panY:pagePanY};return}
 if(pageTouches.size){beginPinch();return}
 pageGesture=null;
 if(e.type==='pointerup'&&g?.kind==='swipe'&&pageZoom<=1.001){const dx=p.x-g.x,dy=p.y-g.y;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.3)moveRaonSlide(dx<0?1:-1)}
}
pageMedia.addEventListener('pointerup',finishPagePointer);pageMedia.addEventListener('pointercancel',finishPagePointer);
const fullButton=$('readerFullscreen');
let nativeReaderFullscreen=false;
function setReaderFullscreen(active){
 fullReader=active;detail.classList.remove('arrow-key-reading');detail.classList.toggle('reader-fullscreen',active);document.body.classList.toggle('reader-fullscreen-active',active);
 fullButton.setAttribute('aria-label',active?'Exit fullscreen':'View fullscreen');
 fullButton.setAttribute('aria-pressed',String(active));
 resetPageZoom();
 if(phase==='detail'){if(treeReturn)renderTreePanel(measure(),1);else renderPanel(measure(),1)}
}
function exitReaderFullscreen(){
 if(!fullReader)return;
 setReaderFullscreen(false);
 if(nativeReaderFullscreen&&document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 nativeReaderFullscreen=false;
}
fullButton.addEventListener('click',()=>{
 if(phase!=='detail'||slideBusy)return;
 if(fullReader){exitReaderFullscreen();return}
 setReaderFullscreen(true);
 // The CSS reading mode works even when the browser cannot enter native fullscreen.
 if(document.documentElement.requestFullscreen){
  document.documentElement.requestFullscreen().then(()=>{if(fullReader)nativeReaderFullscreen=true;else if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}).catch(()=>{});
 }
});
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement&&nativeReaderFullscreen){nativeReaderFullscreen=false;if(fullReader)setReaderFullscreen(false)}
});
window.addEventListener('resize',()=>{if(fullReader)resetPageZoom()});
let openingRequest=0;
function renderTreePanel(m,u){
 const dest=panelTarget(m),origin=treeReturn.origin;
 // One continuous, restrained translation and uniform enlargement.
 const t=ease(clamp((u-.12)/.88)),appear=ease(clamp((u-.08)/.32));
 if(u<.08){detail.classList.remove('morphing','visible','content-ready');return}
 const initialScale=clamp(Math.min(origin.w/dest.w,origin.h/dest.h)*.62,.06,.20);
 const scale=mix(initialScale,1,t),w=dest.w*scale,h=dest.h*scale;
 const cx=mix(origin.x,dest.x+dest.w/2,t),cy=mix(origin.y,dest.y+dest.h/2,t);
 detail.style.left=(cx-w/2)+'px';detail.style.top=(cy-h/2)+'px';detail.style.width=w+'px';detail.style.height=h+'px';detail.style.borderRadius=mix(4,2,t)+'px';
 detail.style.setProperty('--tree-reveal',String(appear));
 detail.style.setProperty('--reader-angle',dest.rotated?String(-90*t)+'deg':'0deg');
 detail.style.setProperty('--paper-pad',dest.pad+'px');detail.style.setProperty('--page-width',dest.w+'px');detail.style.setProperty('--page-height',dest.h+'px');
 detail.style.setProperty('--page-scale-x',String(scale));detail.style.setProperty('--page-scale-y',String(scale));detail.style.setProperty('--page-clip-radius',mix(4,2,t)+'px');detail.style.setProperty('--reveal',String(ease(clamp((u-.65)/.35))));
 detail.classList.add('morphing','content-ready');detail.classList.toggle('visible',phase==='detail');
}
async function openFromTree(i,tree){
 if(treeOpening||treeReturn||i<0||!['intro','explore'].includes(phase))return;
 treeOpening=true;const b=tree.querySelector('.project-tree-layers').getBoundingClientRect(),from=phase;
 treeReturn={phase:from,tree,origin:{x:b.left+b.width/2,y:b.top+b.height*.48,w:b.width,h:b.height}};
 drag=null;velocity=0;wheelAt=0;
 try{await open(i)}finally{treeOpening=false}
}
async function open(i,restore=null){
 if((phase!=='explore'&&!treeReturn)||!items[i])return;
 const request=++openingRequest,p=items[i],pages=pagesFor(p),hasPages=pages.length>0;
 const pageIndex=hasPages?clamp(Math.trunc(restore?.pageIndex||0),0,pages.length-1):0;
 let loaded=false;
 if(hasPages){
  try{const ready=await preparePage(pageIndex,pages);if(request!==openingRequest||(phase!=='explore'&&!treeReturn))return;const img=$('raonSlide');img.src=ready.src;await img.decode();loaded=true;}catch(err){}
  if(request!==openingRequest||(phase!=='explore'&&!treeReturn))return;
 }
 target=focus;wheelAt=0;scrollSpeed=0;selected=i;visited.add(i);velocity=0;
 const m=measure();impactPose=restore?archivePose(i,m):{...poses[i]};impactAnchor=anchorAt(i,m);
 ++slideEpoch;slideBusy=false;projectPages=pages;readerTitle=p.title;resetPageZoom();
 detail.classList.remove('raon-mode');detail.classList.add('portfolio-mode');detail.classList.toggle('has-slides',hasPages);fullButton.hidden=!hasPages;
 const reader=$('raonReader');reader.hidden=!hasPages;reader.setAttribute('aria-label',p.title+' 포트폴리오 '+pages.length+'페이지');detail.classList.remove('slide-loaded');
 $('category').textContent=p.category||'';
 $('projectTitle').textContent=p.title;
 $('projectDesc').textContent=p.description||'';
 const ph=$('placeholder');ph.replaceChildren();
 if(hasPages){raonSlideIndex=pageIndex;const img=$('raonSlide');if(loaded){img.alt=readerTitle+' 포트폴리오 '+(pageIndex+1)+' / '+pages.length+' 페이지';img.style.visibility='visible';detail.classList.add('slide-loaded');updatePageNav();warmPages(pageIndex)}else renderRaonSlide();}
 else if(p.url){const link=document.createElement('a');link.href=p.url;link.textContent='View project';ph.append(link);}
 if(treeReturn){treeReturn.tree?.classList.add('tree-chosen');scene.classList.add('tree-route')}
 openedAt=performance.now();if(restore){setPhase('detail');if(treeReturn)renderTreePanel(m,1);else renderPanel(m,1);detail.setAttribute('aria-hidden','false')}else setPhase('opening');
}
function close(){
 if(phase!=='detail'&&phase!=='opening')return;
 if(fullReader){exitReaderFullscreen();return}
 closeFrom=detailProgress(performance.now());detail.classList.remove('visible');
 detail.setAttribute('aria-hidden','true');closingAt=performance.now();setPhase('closing')
}
$('close').onclick=close;function foldBack(){if(phase==='explore'){enterTransition();clearIntroControl();autoUnfold=false;unfoldTarget=0;gate=false;returning=true;}}$('fold').onclick=foldBack;$('foldEdge').onclick=foldBack;
let foldTouch=null;const foldButton=$('fold');
foldButton.addEventListener('contextmenu',e=>{if(touchLayout())e.preventDefault()});
foldButton.addEventListener('pointerdown',e=>{
 if(!touchLayout()||phase!=='explore'||e.isPrimary===false)return;
 e.preventDefault();foldTouch={id:e.pointerId,y:e.clientY,dy:0};foldButton.setPointerCapture(e.pointerId);
 foldButton.classList.add('fold-grabbed');
});
foldButton.addEventListener('pointermove',e=>{
 if(!foldTouch||foldTouch.id!==e.pointerId)return;
 foldTouch.dy=Math.max(0,foldTouch.y-e.clientY);
 foldButton.style.setProperty('--fold-pull',(-Math.min(52,foldTouch.dy*.65))+'px');
});
function finishFold(e){
 if(!foldTouch||foldTouch.id!==e.pointerId)return;
 const commit=e.type==='pointerup'&&foldTouch.dy>=28;
 foldTouch=null;foldButton.classList.remove('fold-grabbed');foldButton.style.removeProperty('--fold-pull');
 if(commit)foldBack();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])foldButton.addEventListener(type,finishFold);

function step(d){if(phase==='explore'){gate=false;target=clamp(Math.round(target)+d,-1,N-1);wheelAt=0}}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
let wheelAxis=null,wheelDirection=0,returning=false,launchLocked=false;
function clearIntroControl(){drag=null;scene.classList.remove('dragging')}
scene.addEventListener('wheel',e=>{
 if(treeReturn||!['intro','animation','explore'].includes(phase))return;e.preventDefault();
 const now=performance.now(),gap=now-lastWheel;lastWheel=now;
 if(returning||phase==='animation')return;
 if(phase==='explore'&&gate){if(gap<120)return;gate=false;}
 const gallery=phase==='explore';
 let delta=gallery?(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY):e.deltaY;
 if(e.deltaMode===1)delta*=16;if(e.deltaMode===2)delta*=innerHeight;
 if(gallery){
  if(!delta)return;
  const direction=Math.sign(delta);
  const fresh=!wheelAt||gap>190;
  if(fresh){scrollSpeed=0;velocity=0;}
  if(wheelDirection&&direction!==wheelDirection){target=focus;scrollSpeed=0}
  wheelDirection=direction;
  const units=clamp(delta/160,-1.5,1.5);
  wheelAt=now;target=clamp(target+units,-1,N-1);
 }else navigate(clamp(delta/105,-1.5,1.5),'y');
},{passive:false});
scene.addEventListener('pointerdown',e=>{
 // Touch gestures during the intro are owned exclusively by the touch handlers below.
 if(e.pointerType==='touch'&&(phase==='intro'||phase==='animation'))return;
 if(phase==='intro'&&e.pointerType==='pen'&&e.isPrimary!==false){e.preventDefault();start();return}
 if(returning||!['intro','explore'].includes(phase)||e.target.closest('#nav')||e.button!==0)return;
 if(phase==='explore'){wheelAt=0;scrollSpeed=0;wheelDirection=0;target=focus}
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false,axis:null,lastY:e.clientY,startTarget:target,touch:e.pointerType==='touch'};velocity=0;lastDragX=e.clientX;lastDragT=performance.now();
});
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id||phase==='animation')return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.axis&&Math.hypot(dx,dy)>7){drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';drag.moved=true;scene.classList.add('dragging')}
 if(!drag.axis||launchLocked||returning)return;
 const now=performance.now(),m=measure();
 if(drag.axis==='y'&&(mobile()||phase!=='explore'))navigate(-(e.clientY-drag.lastY)/(m.viewportH*.16),'y');
 if(drag.axis==='x'&&phase==='explore'){gate=false;const delta=-(e.clientX-lastDragX)/(Math.max(48,m.trackStep));navigate(delta,'x');const v=delta*1000/Math.max(8,now-lastDragT);velocity=clamp(mix(velocity,v,.65),drag.touch?-8:-5,drag.touch?8:5)}
 drag.lastY=e.clientY;lastDragX=e.clientX;lastDragT=now;
});
function endDrag(e){
 if(!drag||(e&&e.pointerId!==drag.id))return;
 let coast=false;
 if(drag.moved){
  blockClick=performance.now()+350;
  if(drag.axis==='x'&&phase==='explore'){
   if(performance.now()-lastDragT>100||e?.type==='pointercancel')velocity=0;
   const dx=lastDragX-drag.x;
   if(drag.touch&&Math.abs(velocity)>1.8){coast=true;wheelAt=0}
   else{
    target=clamp(settleTarget(target),-1,N-1);
   }
  }
 }
 if(!coast)velocity=0;
 drag=null;
 scene.classList.remove('dragging');
}
// The pointer only highlights the unopened stack; playback cannot be scrubbed.
scene.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&phase==='intro')scene.classList.toggle('intro-card-hover',pick(e)>=0);
});
scene.addEventListener('pointerleave',()=>scene.classList.remove('intro-card-hover'));
// Own the initial touch and consume further touches until the transition is complete.
let introTouch=null;
scene.addEventListener('touchstart',e=>{
 if(!['intro','animation'].includes(phase)||e.target.closest('#nav, #reset, #detail, .project-tree'))return;
 const t=e.changedTouches[0];if(!t)return;
 if(e.cancelable)e.preventDefault();
 if(introTouch)return;
 introTouch={id:t.identifier};drag=null;
 if(phase==='intro')start();
},{passive:false});
window.addEventListener('touchmove',e=>{
 if(introTouch&&e.cancelable)e.preventDefault();
},{passive:false});
function finishIntroTouch(e){
 if(!introTouch||!Array.from(e.changedTouches).some(v=>v.identifier===introTouch.id))return;
 if(e.cancelable)e.preventDefault();
 introTouch=null;drag=null;
}
window.addEventListener('touchend',finishIntroTouch,{passive:false});
window.addEventListener('touchcancel',finishIntroTouch,{passive:false});
window.addEventListener('blur',()=>{introTouch=null;drag=null});
window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
window.addEventListener('pointerdown',()=>detail.classList.remove('arrow-key-reading'),true);
window.addEventListener('keydown',e=>{if(e.key==='Tab')detail.classList.remove('arrow-key-reading');if($('contactDialog')?.open)return;if(e.key==='Escape')close();else if(detail.classList.contains('has-slides')&&['detail','opening'].includes(phase)&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();detail.classList.add('arrow-key-reading');moveRaonSlide(e.key==='ArrowRight'?1:-1)}else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(['intro','animation','explore'].includes(phase)){e.preventDefault();navigate(e.key==='ArrowDown'?1:-1,'y')}}});
// Persist only the current tab's reading position, not the rendered geometry.
const VIEW_KEY='folio-view-v1';
const itemKey=p=>p?String(p.id||p.year+'|'+p.title):null;
const indexFor=key=>items.findIndex(p=>itemKey(p)===key);
let restoring=true;
function saveView(){
 if(restoring)return;
 const anchor=Math.round(focus),p=items[anchor];
 const state={phase,treeOrigin:treeReturn?.phase||null,focus,anchor:itemKey(p),offset:focus-anchor,unfold,returning,selected:itemKey(items[selected]),page:raonSlideIndex,pageUrl:projectPages[raonSlideIndex]||null,visited:[...visited].map(i=>itemKey(items[i])).filter(Boolean)};
 try{sessionStorage.setItem(VIEW_KEY,JSON.stringify(state))}catch(err){}
}
function savedFocus(s){
 if(s.focus<=-0.965)return -1;
 const i=indexFor(s.anchor);
 return clamp(i>=0?i+(Number(s.offset)||0):Number(s.focus)||0,-1,N-1);
}
async function restoreView(){
 let s=null;try{s=JSON.parse(sessionStorage.getItem(VIEW_KEY)||'null')}catch(err){}
 reset();
 if(!s||s.phase==='intro')return;
 focus=target=returnFocus=savedFocus(s);
 if(Array.isArray(s.visited))for(const key of s.visited){const i=indexFor(key);if(i>=0)visited.add(i)}
 if(s.phase==='animation'){
  unfold=clamp(Number(s.unfold)||0);returning=!!s.returning;
  unfoldTarget=returning?0:1;autoUnfold=!returning;launchLocked=!returning&&unfold>=DOWN_END/LAUNCH_END;
  setPhase('animation');cards.forEach(o=>o.card.disabled=true);return;
 }
 unfold=unfoldTarget=1;gate=false;setPhase('explore');$('nav').hidden=false;cards.forEach(o=>o.card.disabled=false);
 for(let i=0;i<N;i++)lift[i]=100*Math.exp(-Math.pow(Math.abs(i-focus)/.60,2));
 if(s.phase==='detail'||s.phase==='opening'){
  const i=indexFor(s.selected);
  if(i>=0){
   if(s.treeOrigin){const tree=[...forest.querySelectorAll('.project-tree')][forestProjects.indexOf(items[i])];if(tree){const b=tree.getBoundingClientRect();treeReturn={phase:s.treeOrigin,tree,origin:{x:b.left+b.width/2,y:b.top+b.height*.48,w:b.width,h:b.height}};tree.classList.add('tree-chosen');scene.classList.add('tree-route')}}
   focus=target=i;
   for(let j=0;j<N;j++)lift[j]=100*Math.exp(-Math.pow(Math.abs(j-focus)/.60,2));
   const pages=pagesFor(items[i]),byUrl=pages.indexOf(s.pageUrl);
   await open(i,{pageIndex:byUrl>=0?byUrl:Number(s.page)||0});
  }
 }
}
window.addEventListener('pagehide',saveView);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveView()});
restoreView().catch(()=>{}).finally(()=>{restoring=false;last=performance.now();requestAnimationFrame(frame);saveView()});


// Temporary material comparison controls; no changes to project content.
const paperStudy=document.getElementById('paperStudy');
if(paperStudy){const setPaper=value=>{detail.dataset.paper=value;paperStudy.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.paper===value)))};paperStudy.addEventListener('click',e=>{const b=e.target.closest('button[data-paper]');if(b)setPaper(b.dataset.paper)});setPaper('tracing')}

}
