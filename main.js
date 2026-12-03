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
  const t=matchMedia('(pointer:coarse)').matches && W<H ? 0 : 1;
  const portrait=[{x:.19,y:.74,h:.35,alpha:.80},{x:.32,y:.31,h:.22,alpha:.80},{x:.83,y:.51,h:.27,alpha:.80},{x:.73,y:.92,h:.24,alpha:.80},{x:.66,y:.23,h:.15,alpha:.80}];
  const landscape=[{x:.14,y:.84,h:.70,alpha:.80},{x:.29,y:.51,h:.49,alpha:.80},{x:.84,y:.64,h:.55,alpha:.80},{x:.72,y:.91,h:.48,alpha:.80},{x:.64,y:.35,h:.34,alpha:.80}];
  trees.forEach((tree,i)=>{
   const fallback={x:.09+((i*157)%820)/1000,y:.78+(i%3)*.05,h:.26+(i%4)*.04,alpha:.38};
   const slot=({'My Journey':3,'라온이음':1,'EChORD':2,'Glow-I':0,'PRESCRIBED':4})[forestProjects[i]?.title]??i;
   const p=portrait[slot]||fallback,l=landscape[slot]||fallback;
   const height=Math.min(H*mix(p.h,l.h,t),W*mix(.35,.34,t)*362/192);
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
 mask.strokeStyle='#fff';mask.lineWidth=2.5;mask.lineJoin='round';mask.lineCap='round';
 bounds.forEach((a,i)=>{
  if(!pairs[i].length)return;
  mask.save();trace(a.s.poly);mask.clip();
  for(const b of pairs[i]){trace(b.s.poly);mask.stroke()}
  mask.restore();
 });
 // Feather the mask itself, so the blur strength fades smoothly to zero.
 diffuseCanvas(seamFeatherCtx,seamMask,.85,mw,mh);
 seamSourceCtx.setTransform(1,0,0,1,0,0);seamSourceCtx.clearRect(0,0,w,h);seamSourceCtx.drawImage(surface,0,0);
 diffuseCanvas(seamBlurCtx,seamSource,.75*dpr,w,h);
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
const centralLeaves=[[[[196.94,502.99],[189.15,506.33],[176.84,509.33],[164.91,511.79],[174.44,512.44],[161.45,516.55],[153.66,517.32],[154.53,518.31],[151.93,519.21],[137.97,520.32],[125.96,520.72],[133.75,521.51],[134.62,522.51],[132.89,522.93],[137.22,523.57],[136.04,524.15],[128.01,525.5],[126.83,526.07],[106.05,525.1],[108.05,526.4],[107.78,526.64],[98.26,526.13],[83.55,523.79],[87.01,525.46],[85.28,525.83],[74.03,523.15],[75.13,524.31],[74.89,524.66],[60.18,521.17],[57.58,521.93],[42,518.71],[50.1,521.95],[59.31,524.96],[58.45,525.86],[50.66,525.72],[51.52,526.28],[66.24,527.42],[66.5,527.7],[64.51,528.74],[76.62,529.61],[62.77,532.96],[73.16,533.23],[73.4,533.56],[72.3,534.14],[75.76,534.38],[83.55,532.97],[83.81,533.24],[81.82,534.3],[84.41,534.47],[93.07,532.59],[93.94,533.61],[89.61,535.76],[80.95,537.63],[87.88,537.59],[94.8,536.07],[97.4,536.71],[89.61,540.11],[95.36,539.14],[98.26,538.21],[99.13,539.7],[110.38,535.95],[110.62,536.31],[108.65,538.28],[119.9,534.96],[120.77,535.96],[114.71,539.55],[118.28,539.12],[119.9,539.3],[111.25,543.73],[120.77,542.24],[122.5,542.8],[130.29,540.22],[130.53,540.56],[126.83,544.43],[133.75,542.29],[141.54,537.73],[142.41,539.21],[139.81,541.06],[149.33,537.49],[149.5,538.38],[147.6,542.27],[144.14,545.06],[153.66,540.51],[155.39,542.01],[160.59,536.82],[163.18,536.88],[162.32,538.31],[167.51,533.58],[167.51,536.96],[172.7,533.67],[173.57,535.14],[169.24,542.31],[176.43,536.89],[183.09,530.92],[183.96,532.86],[181.36,539.59],[187.42,533.37],[187.42,537.24],[194.34,530.04],[194.69,530.52],[194.34,534.87],[200,524.74],[200,503]],[[200,503],[200,524.74],[205.66,534.87],[205.31,530.52],[205.66,530.04],[212.58,537.24],[212.58,533.37],[218.64,539.59],[216.04,532.86],[216.91,530.92],[223.57,536.89],[230.76,542.31],[226.43,535.14],[227.3,533.67],[232.49,536.96],[232.49,533.58],[237.68,538.31],[236.82,536.88],[239.41,536.82],[244.61,542.01],[246.34,540.51],[255.86,545.06],[252.4,542.27],[250.5,538.38],[250.67,537.49],[260.19,541.06],[257.59,539.21],[258.46,537.73],[266.25,542.29],[273.17,544.43],[269.47,540.56],[269.71,540.22],[277.5,542.8],[279.23,542.24],[288.75,543.73],[280.1,539.3],[281.72,539.12],[285.29,539.55],[279.23,535.96],[280.1,534.96],[291.35,538.28],[289.38,536.31],[289.62,535.95],[300.87,539.7],[301.74,538.21],[304.64,539.14],[310.39,540.11],[302.6,536.71],[305.2,536.07],[312.12,537.59],[319.05,537.63],[310.39,535.76],[306.06,533.61],[306.93,532.59],[315.59,534.47],[318.18,534.3],[316.19,533.24],[316.45,532.97],[324.24,534.38],[327.7,534.14],[326.6,533.56],[326.84,533.23],[337.23,532.96],[323.38,529.61],[335.49,528.74],[333.5,527.7],[333.76,527.42],[348.48,526.28],[349.34,525.72],[341.55,525.86],[340.69,524.96],[349.9,521.95],[358,518.71],[342.42,521.93],[339.82,521.17],[325.11,524.66],[324.87,524.31],[325.97,523.15],[314.72,525.83],[312.99,525.46],[316.45,523.79],[301.74,526.13],[292.22,526.64],[291.95,526.4],[293.95,525.1],[273.17,526.07],[271.99,525.5],[263.96,524.15],[262.78,523.57],[267.11,522.93],[265.38,522.51],[266.25,521.51],[274.04,520.72],[262.03,520.32],[248.07,519.21],[245.47,518.31],[246.34,517.32],[238.55,516.55],[225.56,512.44],[235.09,511.79],[223.16,509.33],[210.85,506.33],[203.06,502.99]]],[[[198.15,464.34],[191.9,468.6],[181.94,472.5],[172.48,476.04],[180.11,476.35],[169.71,481.61],[163.47,482.78],[164.16,483.88],[162.08,484.98],[150.83,486.32],[141.27,487.18],[147.52,488.02],[148.21,489.15],[146.82,489.65],[150.29,490.32],[149.18,490.72],[143.08,492.89],[141.97,493.28],[125.32,492.02],[126.6,493.67],[126.71,493.81],[119.08,493.02],[107.29,489.85],[110.06,491.89],[108.68,492.25],[99.66,488.7],[100.22,490.11],[100.35,490.46],[88.56,485.72],[86.48,486.45],[74,481.88],[80.66,485.81],[87.87,490],[87.18,490.98],[80.94,490.38],[81.63,491.06],[93.42,493.18],[93.31,493.29],[92.03,494.59],[101.74,496.18],[90.65,499.31],[98.97,500.15],[98.83,500.35],[98.27,501.14],[101.05,501.58],[107.29,500.31],[107.18,500.42],[105.9,501.76],[107.98,502.06],[114.92,500.23],[115.61,501.41],[112.15,503.73],[105.21,505.51],[110.76,505.74],[116.31,504.25],[118.39,505.05],[112.15,508.68],[116.58,507.48],[119.08,506.78],[119.77,508.51],[128.79,504.46],[128.65,504.73],[127.4,507.09],[136.42,503.4],[137.11,504.55],[132.26,508.6],[135.18,508.44],[136.42,508.36],[129.48,513.33],[137.11,511.71],[138.5,512.35],[144.74,509.38],[144.6,509.63],[141.97,514.2],[147.52,511.7],[153.76,506.37],[154.45,508.04],[152.37,510.19],[160,505.9],[159.76,506.85],[158.61,511.4],[155.84,514.67],[163.47,509.21],[164.85,510.85],[169.02,504.74],[171.1,504.7],[170.4,506.37],[174.56,500.76],[174.56,504.62],[178.73,500.62],[179.42,502.25],[175.95,510.63],[181.39,503.95],[187.05,496.95],[187.74,499.11],[185.66,506.93],[190.52,499.51],[190.52,503.91],[196.06,495.31],[196.06,495.86],[196.06,500.82],[200,488.78],[200,464]],[[200,464],[200,488.78],[203.94,500.82],[203.94,495.86],[203.94,495.31],[209.48,503.91],[209.48,499.51],[214.34,506.93],[212.26,499.11],[212.95,496.95],[218.61,503.95],[224.05,510.63],[220.58,502.25],[221.27,500.62],[225.44,504.62],[225.44,500.76],[229.6,506.37],[228.9,504.7],[230.98,504.74],[235.15,510.85],[236.53,509.21],[244.16,514.67],[241.39,511.4],[240.24,506.85],[240,505.9],[247.63,510.19],[245.55,508.04],[246.24,506.37],[252.48,511.7],[258.03,514.2],[255.4,509.63],[255.26,509.38],[261.5,512.35],[262.89,511.71],[270.52,513.33],[263.58,508.36],[264.82,508.44],[267.74,508.6],[262.89,504.55],[263.58,503.4],[272.6,507.09],[271.35,504.73],[271.21,504.46],[280.23,508.51],[280.92,506.78],[283.42,507.48],[287.85,508.68],[281.61,505.05],[283.69,504.25],[289.24,505.74],[294.79,505.51],[287.85,503.73],[284.39,501.41],[285.08,500.23],[292.02,502.06],[294.1,501.76],[292.82,500.42],[292.71,500.31],[298.95,501.58],[301.73,501.14],[301.17,500.35],[301.03,500.15],[309.35,499.31],[298.26,496.18],[307.97,494.59],[306.69,493.29],[306.58,493.18],[318.37,491.06],[319.06,490.38],[312.82,490.98],[312.13,490],[319.34,485.81],[326,481.88],[313.52,486.45],[311.44,485.72],[299.65,490.46],[299.78,490.11],[300.34,488.7],[291.32,492.25],[289.94,491.89],[292.71,489.85],[280.92,493.02],[273.29,493.81],[273.4,493.67],[274.68,492.02],[258.03,493.28],[256.92,492.89],[250.82,490.72],[249.71,490.32],[253.18,489.65],[251.79,489.15],[252.48,488.02],[258.73,487.18],[249.17,486.32],[237.92,484.98],[235.84,483.88],[236.53,482.78],[230.29,481.61],[219.89,476.35],[227.52,476.04],[218.06,472.5],[208.1,468.6],[201.85,464.34]]],[[[198.78,424.87],[193.37,427.98],[184.85,430.78],[176.51,432.9],[183.13,433.69],[174.1,437.49],[168.68,438.15],[169.28,439.13],[167.47,439.97],[157.79,441.06],[149.41,441.28],[154.83,442.08],[155.43,443.06],[154.23,443.46],[157.24,444.11],[156.49,444.78],[150.76,445.83],[150.01,446.5],[135.56,445.58],[137.09,446.77],[136.76,447.08],[130.14,446.63],[119.9,444.49],[122.31,446.08],[121.11,446.47],[113.28,443.99],[114.19,445.08],[113.88,445.45],[103.65,442.27],[101.84,443.06],[91,440.18],[96.56,443.31],[103.04,445.99],[102.44,446.88],[97.02,446.88],[97.62,447.41],[107.86,448.28],[108.18,448.63],[106.66,449.6],[115.09,450.26],[105.45,453.74],[112.68,453.85],[112.99,454.24],[112.08,454.75],[114.48,454.94],[119.9,453.46],[120.23,453.81],[118.7,454.78],[120.51,454.92],[126.53,452.99],[127.13,453.97],[124.12,456.12],[118.1,458.04],[122.91,457.92],[127.73,456.37],[129.54,456.97],[124.12,460.37],[128.19,459.48],[130.14,458.43],[130.74,459.89],[138.57,456.16],[138.88,456.56],[137.37,458.44],[145.19,455.17],[145.8,456.15],[141.58,459.66],[144.04,459.12],[145.19,459.42],[139.17,463.75],[145.8,462.29],[147,462.83],[152.42,460.34],[152.73,460.73],[150.01,464.44],[154.83,462.37],[160.25,457.97],[160.85,459.42],[159.04,461.2],[165.67,457.81],[165.94,458.71],[164.46,462.46],[162.05,465.15],[168.68,460.8],[169.88,462.28],[173.49,457.28],[175.3,457.38],[174.7,458.76],[178.31,454.22],[178.31,457.53],[181.92,454.4],[182.53,455.84],[179.52,462.78],[184.66,457.68],[189.15,451.88],[189.75,453.8],[187.95,460.33],[192.16,454.37],[192.16,458.14],[196.98,451.24],[197.34,451.72],[196.98,455.96],[200,446.24],[200,425]],[[200,425],[200,446.24],[203.02,455.96],[202.66,451.72],[203.02,451.24],[207.84,458.14],[207.84,454.37],[212.05,460.33],[210.25,453.8],[210.85,451.88],[215.34,457.68],[220.48,462.78],[217.47,455.84],[218.08,454.4],[221.69,457.53],[221.69,454.22],[225.3,458.76],[224.7,457.38],[226.51,457.28],[230.12,462.28],[231.32,460.8],[237.95,465.15],[235.54,462.46],[234.06,458.71],[234.33,457.81],[240.96,461.2],[239.15,459.42],[239.75,457.97],[245.17,462.37],[249.99,464.44],[247.27,460.73],[247.58,460.34],[253,462.83],[254.2,462.29],[260.83,463.75],[254.81,459.42],[255.96,459.12],[258.42,459.66],[254.2,456.15],[254.81,455.17],[262.63,458.44],[261.12,456.56],[261.43,456.16],[269.26,459.89],[269.86,458.43],[271.81,459.48],[275.88,460.37],[270.46,456.97],[272.27,456.37],[277.09,457.92],[281.9,458.04],[275.88,456.12],[272.87,453.97],[273.47,452.99],[279.49,454.92],[281.3,454.78],[279.77,453.81],[280.1,453.46],[285.52,454.94],[287.92,454.75],[287.01,454.24],[287.32,453.85],[294.55,453.74],[284.91,450.26],[293.34,449.6],[291.82,448.63],[292.14,448.28],[302.38,447.41],[302.98,446.88],[297.56,446.88],[296.96,445.99],[303.44,443.31],[309,440.18],[298.16,443.06],[296.35,442.27],[286.12,445.45],[285.81,445.08],[286.72,443.99],[278.89,446.47],[277.69,446.08],[280.1,444.49],[269.86,446.63],[263.24,447.08],[262.91,446.77],[264.44,445.58],[249.99,446.5],[249.24,445.83],[243.51,444.78],[242.76,444.11],[245.77,443.46],[244.57,443.06],[245.17,442.08],[250.59,441.28],[242.21,441.06],[232.53,439.97],[230.72,439.13],[231.32,438.15],[225.9,437.49],[216.87,433.69],[223.49,432.9],[215.15,430.78],[206.63,427.98],[201.22,424.87]]],[[[197.81,387.11],[191.13,390.9],[180.69,394.56],[170.35,397.21],[178.52,397.81],[167.39,402.44],[160.71,403.35],[161.45,404.42],[159.23,405.42],[147.32,406.95],[136.97,407.06],[143.65,407.96],[144.39,409.06],[142.9,409.51],[146.61,410.22],[145.78,411.11],[138.54,412.03],[137.71,412.91],[119.9,411.62],[121.96,412.93],[121.39,413.33],[113.23,412.6],[100.61,409.7],[103.58,411.62],[102.1,411.98],[92.45,408.74],[93.76,410],[93.19,410.42],[80.58,406.14],[78.35,406.89],[65,402.82],[71.77,406.88],[79.84,410.26],[79.1,411.22],[72.42,410.8],[73.16,411.43],[85.77,413.17],[86.34,413.7],[84.29,414.56],[94.68,415.88],[82.81,419.12],[91.71,419.74],[92.27,420.27],[90.97,420.7],[93.94,421.07],[100.61,419.74],[101.18,420.25],[99.13,421.15],[101.35,421.4],[108.77,419.55],[109.52,420.68],[105.81,422.94],[98.39,424.76],[104.32,424.9],[110.26,423.4],[112.48,424.15],[105.81,427.7],[110.91,427.03],[113.23,425.8],[113.97,427.46],[123.61,423.54],[124.18,424.07],[122.13,426.06],[131.77,422.57],[132.52,423.67],[127.32,427.53],[130.32,426.83],[131.77,427.32],[124.35,432.05],[132.52,430.54],[134,431.17],[140.68,428.4],[141.24,428.9],[137.71,432.98],[143.65,430.67],[150.32,425.7],[151.06,427.31],[148.84,429.33],[157,425.42],[157.54,426.46],[155.52,430.65],[152.55,433.71],[160.71,428.69],[162.19,430.32],[166.65,424.61],[168.87,424.65],[168.13,426.22],[172.58,421],[172.58,424.7],[177.03,421.04],[177.77,422.62],[174.06,430.52],[180.57,424.66],[185.94,417.87],[186.68,419.98],[184.45,427.38],[189.65,420.48],[189.65,424.71],[195.58,416.72],[196.17,417.23],[195.58,422],[200,410.76],[200,387]],[[200,387],[200,410.76],[204.42,422],[203.83,417.23],[204.42,416.72],[210.35,424.71],[210.35,420.48],[215.55,427.38],[213.32,419.98],[214.06,417.87],[219.43,424.66],[225.94,430.52],[222.23,422.62],[222.97,421.04],[227.42,424.7],[227.42,421],[231.87,426.22],[231.13,424.65],[233.35,424.61],[237.81,430.32],[239.29,428.69],[247.45,433.71],[244.48,430.65],[242.46,426.46],[243,425.42],[251.16,429.33],[248.94,427.31],[249.68,425.7],[256.35,430.67],[262.29,432.98],[258.76,428.9],[259.32,428.4],[266,431.17],[267.48,430.54],[275.65,432.05],[268.23,427.32],[269.68,426.83],[272.68,427.53],[267.48,423.67],[268.23,422.57],[277.87,426.06],[275.82,424.07],[276.39,423.54],[286.03,427.46],[286.77,425.8],[289.09,427.03],[294.19,427.7],[287.52,424.15],[289.74,423.4],[295.68,424.9],[301.61,424.76],[294.19,422.94],[290.48,420.68],[291.23,419.55],[298.65,421.4],[300.87,421.15],[298.82,420.25],[299.39,419.74],[306.06,421.07],[309.03,420.7],[307.73,420.27],[308.29,419.74],[317.19,419.12],[305.32,415.88],[315.71,414.56],[313.66,413.7],[314.23,413.17],[326.84,411.43],[327.58,410.8],[320.9,411.22],[320.16,410.26],[328.23,406.88],[335,402.82],[321.65,406.89],[319.42,406.14],[306.81,410.42],[306.24,410],[307.55,408.74],[297.9,411.98],[296.42,411.62],[299.39,409.7],[286.77,412.6],[278.61,413.33],[278.04,412.93],[280.1,411.62],[262.29,412.91],[261.46,412.03],[254.22,411.11],[253.39,410.22],[257.1,409.51],[255.61,409.06],[256.35,407.96],[263.03,407.06],[252.68,406.95],[240.77,405.42],[238.55,404.42],[239.29,403.35],[232.61,402.44],[221.48,397.81],[229.65,397.21],[219.31,394.56],[208.87,390.9],[202.19,387.11]]],[[[198.71,347.75],[193.19,350.93],[184.48,353.58],[176.03,355.69],[182.77,356.74],[173.58,360.55],[168.06,361.09],[168.68,362.16],[166.84,363.01],[156.95,363.78],[148.45,363.94],[153.97,364.93],[154.58,365.99],[153.35,366.39],[156.42,367.17],[155.59,367.74],[149.9,368.98],[149.06,369.56],[134.35,368.26],[135.77,369.63],[135.58,369.89],[128.84,369.29],[118.42,366.83],[120.87,368.57],[119.65,368.97],[111.68,366.2],[112.46,367.41],[112.29,367.77],[101.87,364.21],[100.03,365.03],[89,361.76],[94.74,365.1],[101.26,368.19],[100.65,369.14],[95.13,369.05],[95.74,369.62],[106.16,370.72],[106.35,371.01],[104.94,372.11],[113.52,372.95],[103.71,376.54],[111.06,376.76],[111.24,377.1],[110.45,377.71],[112.9,377.95],[118.42,376.44],[118.61,376.73],[117.19,377.84],[119.03,378.01],[125.16,376.04],[125.77,377.11],[122.71,379.36],[116.58,381.32],[121.48,381.27],[126.39,379.69],[128.23,380.36],[122.71,383.91],[126.78,382.9],[128.84,381.93],[129.45,383.5],[137.42,379.66],[137.59,380.03],[136.19,382.08],[144.16,378.73],[144.77,379.8],[140.48,383.47],[143.01,383.07],[144.16,383.28],[138.03,387.8],[144.77,386.37],[146,386.98],[151.52,384.43],[151.69,384.79],[149.06,388.77],[153.97,386.67],[159.48,382.1],[160.1,383.67],[158.26,385.53],[165,382.07],[165.12,383.01],[163.77,387.02],[161.32,389.84],[168.06,385.36],[169.29,386.98],[172.97,381.73],[174.81,381.89],[174.19,383.35],[177.87,378.6],[177.87,382.14],[181.55,378.89],[182.16,380.46],[179.1,387.8],[184.19,382.4],[188.9,376.42],[189.52,378.48],[187.68,385.43],[191.97,379.16],[191.97,383.21],[196.87,375.95],[197.12,376.47],[196.87,381.01],[200,370.75],[200,348]],[[200,348],[200,370.75],[203.13,381.01],[202.88,376.47],[203.13,375.95],[208.03,383.21],[208.03,379.16],[212.32,385.43],[210.48,378.48],[211.1,376.42],[215.81,382.4],[220.9,387.8],[217.84,380.46],[218.45,378.89],[222.13,382.14],[222.13,378.6],[225.81,383.35],[225.19,381.89],[227.03,381.73],[230.71,386.98],[231.94,385.36],[238.68,389.84],[236.23,387.02],[234.88,383.01],[235,382.07],[241.74,385.53],[239.9,383.67],[240.52,382.1],[246.03,386.67],[250.94,388.77],[248.31,384.79],[248.48,384.43],[254,386.98],[255.23,386.37],[261.97,387.8],[255.84,383.28],[256.99,383.07],[259.52,383.47],[255.23,379.8],[255.84,378.73],[263.81,382.08],[262.41,380.03],[262.58,379.66],[270.55,383.5],[271.16,381.93],[273.22,382.9],[277.29,383.91],[271.77,380.36],[273.61,379.69],[278.52,381.27],[283.42,381.32],[277.29,379.36],[274.23,377.11],[274.84,376.04],[280.97,378.01],[282.81,377.84],[281.39,376.73],[281.58,376.44],[287.1,377.95],[289.55,377.71],[288.76,377.1],[288.94,376.76],[296.29,376.54],[286.48,372.95],[295.06,372.11],[293.65,371.01],[293.84,370.72],[304.26,369.62],[304.87,369.05],[299.35,369.14],[298.74,368.19],[305.26,365.1],[311,361.76],[299.97,365.03],[298.13,364.21],[287.71,367.77],[287.54,367.41],[288.32,366.2],[280.35,368.97],[279.13,368.57],[281.58,366.83],[271.16,369.29],[264.42,369.89],[264.23,369.63],[265.65,368.26],[250.94,369.56],[250.1,368.98],[244.41,367.74],[243.58,367.17],[246.65,366.39],[245.42,365.99],[246.03,364.93],[251.55,363.94],[243.05,363.78],[233.16,363.01],[231.32,362.16],[231.94,361.09],[226.42,360.55],[217.23,356.74],[223.97,355.69],[215.52,353.58],[206.81,350.93],[201.29,347.75]]]];
const centralTrunk=[[200,16],[200.063232421875,24.171875],[200.1279296875,32.34375],[200.194091796875,40.515625],[200.26171875,48.6875],[200.330810546875,56.859375],[200.4013671875,65.03125],[200.473388671875,73.203125],[200.546875,81.375],[200.621826171875,89.546875],[200.6982421875,97.71875],[200.776123046875,105.890625],[200.85546875,114.0625],[200.936279296875,122.234375],[201.0185546875,130.40625],[201.102294921875,138.578125],[201.1875,146.75],[201.274169921875,154.921875],[201.3623046875,163.09375],[201.451904296875,171.265625],[201.54296875,179.4375],[201.635498046875,187.609375],[201.7294921875,195.78125],[201.824951171875,203.953125],[201.921875,212.125],[202.020263671875,220.296875],[202.1201171875,228.46875],[202.221435546875,236.640625],[202.32421875,244.8125],[202.428466796875,252.984375],[202.5341796875,261.15625],[202.641357421875,269.328125],[202.75,277.5],[202.860107421875,285.671875],[202.9716796875,293.84375],[203.084716796875,302.015625],[203.19921875,310.1875],[203.315185546875,318.359375],[203.4326171875,326.53125],[203.551513671875,334.703125],[203.671875,342.875],[203.793701171875,351.046875],[203.9169921875,359.21875],[204.041748046875,367.390625],[204.16796875,375.5625],[204.295654296875,383.734375],[204.4248046875,391.90625],[204.555419921875,400.078125],[204.6875,408.25],[204.821044921875,416.421875],[204.9560546875,424.59375],[205.092529296875,432.765625],[205.23046875,440.9375],[205.369873046875,449.109375],[205.5107421875,457.28125],[205.653076171875,465.453125],[205.796875,473.625],[205.942138671875,481.796875],[206.0888671875,489.96875],[206.237060546875,498.140625],[206.38671875,506.3125],[206.537841796875,514.484375],[206.6904296875,522.65625],[206.844482421875,530.828125],[207,539],[213,558],[187,558],[193,539],[193.155517578125,530.828125],[193.3095703125,522.65625],[193.462158203125,514.484375],[193.61328125,506.3125],[193.762939453125,498.140625],[193.9111328125,489.96875],[194.057861328125,481.796875],[194.203125,473.625],[194.346923828125,465.453125],[194.4892578125,457.28125],[194.630126953125,449.109375],[194.76953125,440.9375],[194.907470703125,432.765625],[195.0439453125,424.59375],[195.178955078125,416.421875],[195.3125,408.25],[195.444580078125,400.078125],[195.5751953125,391.90625],[195.704345703125,383.734375],[195.83203125,375.5625],[195.958251953125,367.390625],[196.0830078125,359.21875],[196.206298828125,351.046875],[196.328125,342.875],[196.448486328125,334.703125],[196.5673828125,326.53125],[196.684814453125,318.359375],[196.80078125,310.1875],[196.915283203125,302.015625],[197.0283203125,293.84375],[197.139892578125,285.671875],[197.25,277.5],[197.358642578125,269.328125],[197.4658203125,261.15625],[197.571533203125,252.984375],[197.67578125,244.8125],[197.778564453125,236.640625],[197.8798828125,228.46875],[197.979736328125,220.296875],[198.078125,212.125],[198.175048828125,203.953125],[198.2705078125,195.78125],[198.364501953125,187.609375],[198.45703125,179.4375],[198.548095703125,171.265625],[198.6376953125,163.09375],[198.725830078125,154.921875],[198.8125,146.75],[198.897705078125,138.578125],[198.9814453125,130.40625],[199.063720703125,122.234375],[199.14453125,114.0625],[199.223876953125,105.890625],[199.3017578125,97.71875],[199.378173828125,89.546875],[199.453125,81.375],[199.526611328125,73.203125],[199.5986328125,65.03125],[199.669189453125,56.859375],[199.73828125,48.6875],[199.805908203125,40.515625],[199.8720703125,32.34375],[199.936767578125,24.171875],[200,16]];
// Project ink using the very same 3D coordinates as the paper mesh. No affine
// approximation or separate orientation at the final unfolded frame.
function drawCentralLeaf(s,m){
 const rank=centralOrder.indexOf(items[s.i]?.title),leaf=centralLeaves[rank];if(!leaf)return;
 const {p,L,R}=s,rows=L.length-1,scale=m.w/368;
 const camera=Math.max(780,m.W*1.05),ox=m.W*.5,oy=m.H*.4;
 const unproject=v=>{const k=camera/Math.max(180,camera-v[2]);return [ox+(v[0]-ox)/k,oy+(v[1]-oy)/k,v[2]]};
 const left=L.map(unproject),right=R.map(unproject);
 const inkPoint=(x,y)=>{
  const u=.5+(x-200)*scale/m.w,v=clamp((558-y)*scale/m.h)*rows,j=Math.min(rows-1,Math.floor(v)),f=v-j;
  const xyz=left[j].map((n,k)=>mix(mix(n,right[j][k],u),mix(left[j+1][k],right[j+1][k],u),f));
  return project(...xyz,m);
 };
 const trace=contours=>{ctx.beginPath();for(const line of contours){if(!line.length)continue;let prev=line[0],q=inkPoint(...prev);ctx.moveTo(q[0],q[1]);for(let i=1;i<=line.length;i++){const next=line[i%line.length],n=Math.max(1,Math.ceil(Math.abs(next[1]-prev[1])*scale/m.h*rows));for(let k=1;k<=n;k++){q=inkPoint(mix(prev[0],next[0],k/n),mix(prev[1],next[1],k/n));ctx.lineTo(q[0],q[1])}prev=next}ctx.closePath()}};
 ctx.save();sheetPath(s);ctx.clip();ctx.globalAlpha=p.opacity;
 const top=inkPoint(200,16),bottom=inkPoint(200,558);
 if(Math.hypot(bottom[0]-top[0],bottom[1]-top[1])>.01){
  const g=ctx.createLinearGradient(top[0],top[1],bottom[0],bottom[1]),stop=Math.max(0,Math.min(1,(348-.66*45-25)/542));
  g.addColorStop(0,'rgba(32,58,40,0)');g.addColorStop(.24,'rgba(32,58,40,.008)');g.addColorStop(stop*.72,'rgba(32,58,40,.055)');g.addColorStop(stop*.90,'rgba(32,58,40,.28)');g.addColorStop(stop,'rgba(32,58,40,.82)');g.addColorStop(1,'#203a28');
  ctx.fillStyle=g;trace([centralTrunk]);ctx.fill();
 }
 ctx.fillStyle='#203a28';trace(leaf);ctx.fill();ctx.restore();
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
   // One warm tracing-paper material in every view. Natural source-over overlap.
   const g=ctx.createLinearGradient(L[0][0],L[0][1],R[R.length-1][0],R[R.length-1][1]);
   g.addColorStop(0,'rgba(244,238,220,.24)');
   g.addColorStop(.48,'rgba(244,238,220,.20)');
   g.addColorStop(1,'rgba(244,238,220,.23)');
   ctx.fillStyle=g;ctx.shadowColor='rgba(24,46,34,.025)';ctx.shadowBlur=.8;ctx.shadowOffsetY=.4;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
   ctx.save();sheetPath(s);ctx.clip();ctx.globalAlpha=p.opacity*.055;ctx.fillStyle=paperGrain;ctx.fillRect(0,-m.topInset,m.W,m.viewportH);ctx.restore();
   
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
function introPose(i,m){return {x:m.W*.5,y:m.viewportH*.5-m.topInset+m.h*1.15/2,z:-(N-1-i)*Math.min(8,56/Math.max(1,N-1)),ry:0,rz:0,fall:0,opacity:1,scale:1.15}}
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
 const pad=fullReader?0:clamp(W*.018,8,22)*.5;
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
 if(coverLinkLayer)coverLinkLayer.style.visibility=phase==='detail'?'visible':'hidden';
}
function between(a,b,t){const o={};for(const k in a)o[k]=mix(a[k],b[k],t);return o}
function drawSheet(obj,p,m,i){const {card,strips}=obj;card.style.width=m.w+'px';card.style.height=m.h+'px';card.style.transform='translate3d('+ (p.x-m.w/2)+'px,'+(p.y-m.h)+'px,'+p.z+'px) rotateY('+p.ry+'deg) rotateZ('+p.rz+'deg) scale('+p.scale+')';card.style.opacity=p.opacity;card.style.zIndex=String(Math.round(100+p.z+(selected===i&&phase!=='explore'?500:0)));

}
const FALL_STAGGER=Math.min(.12,.84/Math.max(1,N-1)),FALL_DURATION=.68,DOWN_END=(N-1)*FALL_STAGGER+FALL_DURATION,LAUNCH_START=DOWN_END+.10,LAUNCH_END=LAUNCH_START+1.35;
function settleTarget(v){const n=Math.round(v);return Math.abs(n-v)<.24?n:v}
function frame(now){
 const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(elapsed,.05),playDt=Math.min(elapsed,.15);last=now;const m=measure();if(phase==='explore'&&!drag&&Math.abs(velocity)>.015){target=clamp(target+velocity*dt,-1,N-1);velocity*=Math.exp(-dt*8);if(Math.abs(velocity)<.18||(target===-1&&velocity<0)||(target===N-1&&velocity>0)){velocity=0;target=settleTarget(target)}}if(phase==='explore'&&wheelAt){
 const idle=now-wheelAt;
 if(idle>170){
  target=clamp(Math.round(target),-1,N-1);wheelAt=0;scrollSpeed=0;wheelDirection=0;wheelAxis=null;
 }
}focus=mix(focus,target,1-Math.exp(-dt*(drag?35:wheelAt?29:19)));if(Math.abs(focus-target)<.001)focus=target;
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
  const img=new Image();
  const ready=(async()=>{
   if(url==='./assets/final/journey/01.png'){
    const chunks=await Promise.all(Array.from({length:6},(_,j)=>fetch(url+'.part'+j).then(r=>{if(!r.ok)throw Error('Missing image part');return r.arrayBuffer()})));
    img.src=URL.createObjectURL(new Blob(chunks,{type:'image/png'}));
   }else img.src=url;
   await img.decode();return img;
  })().catch(err=>{pageCache.delete(url);throw err});
  pageCache.set(url,ready);
 }
 return pageCache.get(url);
}
const portfolioCoverLinks={"Glow-I":{"url":"https://d.exhibition.yonsei.ac.kr/bbs/board.php?bo_table=BD_2025&wr_id=3","label":"S-Awards 전시작 링크","right":340.26171875},"라온이음":{"url":"https://d.exhibition.yonsei.ac.kr/bbs/board.php?bo_table=ID_2025_2&wr_id=3","label":"S-Awards 전시작 링크","right":340.26171875},"PRESCRIBED":{"url":"https://dohee916-alt.github.io/DCD-Project-DHG/","label":"캠페인 링크","right":243.03515625}};
let coverLinkLayer=null;
function syncCoverLink(){
 const media=$('raonSlide').parentElement;
 if(!coverLinkLayer){
  coverLinkLayer=document.createElement('div');
  Object.assign(coverLinkLayer.style,{position:'absolute',inset:'0',zIndex:'4',pointerEvents:'none',transformOrigin:'center center'});
  media.appendChild(coverLinkLayer);
 }
 const link=portfolioCoverLinks[readerTitle],active=!!link&&raonSlideIndex===0&&!slideBusy&&detail.classList.contains('slide-loaded');
 const key=active?readerTitle:'';
 if(coverLinkLayer.dataset.key!==key){
  coverLinkLayer.replaceChildren();coverLinkLayer.dataset.key=key;
  if(active){
   const a=document.createElement('a');a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',link.label);
   Object.assign(a.style,{position:'absolute',left:(152/1920*100)+'%',top:(873.06640625/1080*100)+'%',width:((link.right-152)/1920*100)+'%',height:((896.93359375-873.06640625)/1080*100)+'%',pointerEvents:'auto',cursor:'pointer',touchAction:'manipulation',background:'transparent'});
   a.addEventListener('pointerdown',e=>e.stopPropagation());
   a.addEventListener('click',e=>{e.stopPropagation();if(phase!=='detail'||slideBusy)e.preventDefault()});
   coverLinkLayer.appendChild(a);
  }
 }
 coverLinkLayer.style.transform=$('raonSlide').style.transform||'none';
 coverLinkLayer.style.visibility=phase==='detail'?'visible':'hidden';
}
function updatePageNav(){
 syncCoverLink();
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
 if(coverLinkLayer)coverLinkLayer.style.transform=$('raonSlide').style.transform;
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
 if(phase!=='explore'){
  let delta=e.deltaY;if(e.deltaMode===1)delta*=16;if(e.deltaMode===2)delta*=innerHeight;
  navigate(clamp(delta/105,-1.5,1.5),'y');return;
 }
 const fresh=!wheelAt||gap>170;
 if(fresh){wheelAxis=null;velocity=0;scrollSpeed=0;}
 if(!wheelAxis)wheelAxis=Math.abs(e.deltaX)>Math.abs(e.deltaY)?'x':'y';
 let delta=wheelAxis==='x'?e.deltaX:e.deltaY;
 if(!delta)return;
 const discrete=e.deltaMode!==0||(Math.abs(delta)>=80&&Number.isInteger(delta)&&!e.deltaX);
 if(e.deltaMode===1)delta*=16;if(e.deltaMode===2)delta*=innerHeight;
 const units=discrete?Math.sign(delta)*clamp(Math.abs(delta)/100,.55,1.25):clamp(delta/125,-1.25,1.25);
 wheelDirection=Math.sign(delta);wheelAt=now;
 // Preserve accumulated input on reversals, but bound the visual lag.
 target=clamp(clamp(target+units,focus-1.35,focus+1.35),-1,N-1);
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
