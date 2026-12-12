// A locally drawn handheld. Scroll changes the camera; no animation clock is needed.
const SHELL = [
  [-220,-107],[-191,-119],[-139,-119],[-124,-110],[125,-110],[140,-119],
  [191,-119],[223,-106],[244,-78],[250,-35],[250,59],[239,95],
  [217,117],[177,124],[149,118],[134,102],[-133,102],[-149,118],
  [-177,124],[-216,117],[-240,96],[-250,60],[-250,-39],[-244,-77],
];
const DISPLAY = { x: -113, y: -71, w: 226, h: 139 };
const textures = new WeakMap();
const TAU = 2 * Math.PI;

function path(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}
function plate(ctx, points, fill, line, weight = 1) {
  path(ctx, points);
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) {
    ctx.strokeStyle = line;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}
function chamfer(x,y,w,h,r) {
  return [[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]];
}
function disc(ctx,x,y,r,fill,line) {
  ctx.beginPath(); ctx.arc(x,y,r,0,TAU);
  ctx.fillStyle = fill; ctx.fill();
  if (line) { ctx.strokeStyle=line; ctx.lineWidth=1; ctx.stroke(); }
}
function stroke(ctx,points,color,width=1) {
  ctx.beginPath(); ctx.moveTo(...points[0]);
  for (let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
  ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
}
function dot(ctx,x,y,size,fill) {
  ctx.fillStyle=fill; ctx.fillRect(x,y,size,size);
}
function smooth(a,b,n) {
  const p=Math.min(1,Math.max(0,(n-a)/(b-a)));
  return p*p*(3-2*p);
}
function prepare(canvas) {
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if (!w || !h) return null;
  const dpr=Math.min(canvas.ownerDocument.defaultView.devicePixelRatio || 1,2);
  const pixelW=Math.round(w*dpr), pixelH=Math.round(h*dpr);
  if (canvas.width!==pixelW || canvas.height!==pixelH) {
    canvas.width=pixelW; canvas.height=pixelH;
  }
  const ctx=canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(pixelW/w,0,0,pixelH/h,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.lineCap="round"; ctx.lineJoin="round"; ctx.globalAlpha=1;
  return {ctx,w,h};
}

// A tiny original city scene rendered at the virtual LCD's native resolution.
function skyline(doc) {
  const image=doc.createElement("canvas");
  image.width=226; image.height=139;
  const ctx=image.getContext("2d");
  ctx.fillStyle="#101d18"; ctx.fillRect(0,0,226,139);
  let seed=2174;
  function random() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  for(let i=0;i<80;i++) dot(ctx,Math.floor(random()*226),Math.floor(random()*73),1,i%4?"#254637":"#71935a");
  // A segmented low sun makes the miniature composition legible even on a phone.
  for(let y=-21;y<=21;y++) {
    if(y>0 && (y+1)%5<2) continue;
    const half=Math.floor(Math.sqrt(21*21-y*y));
    ctx.fillStyle=y<-6?"#d9f6a0":"#a2ca6f";
    ctx.fillRect(66-half,42+y,half*2+1,1);
  }
  for(let i=0;i<14;i++) {
    const x=Math.floor(random()*213),y=Math.floor(15+random()*44);
    ctx.fillStyle="#547451"; ctx.fillRect(x,y,4+Math.floor(random()*14),1);
  }
  for(let x=-3;x<228;) {
    const width=3+Math.floor(random()*10),top=52+Math.floor(random()*25);
    ctx.fillStyle=random()>.4?"#456846":"#365b41";
    ctx.fillRect(x,top,width,83-top);ctx.fillRect(x+1,top-2,width-2,2);
    x+=width-1;
  }
  // Different shoulders, setbacks and roof antennae in the foreground skyline.
  const buildings=[[-5,54,20],[13,61,12],[25,38,19],[44,52,16],[61,61,13],[75,50,19],[95,44,14],[111,26,19],[132,42,15],[148,59,14],[164,33,18],[184,47,18],[204,54,25]];
  for(let i=0;i<buildings.length;i++) {
    const [x,y,w]=buildings[i];
    ctx.fillStyle="#1b322a";ctx.fillRect(x,y,w,86-y);
    ctx.fillStyle="#2d4a37";ctx.fillRect(x+2,y-3,w-5,3);
    if(i%3!==1) {
      ctx.fillStyle="#87a768";ctx.fillRect(x+3,y-3,1,88-y);
      ctx.fillRect(x+2,y-4,w-6,1);
    }
    if(i===7 || i===2 || i===10) {
      ctx.fillStyle="#66875a";ctx.fillRect(x+Math.floor(w/2),y-15,1,12);
      dot(ctx,x+Math.floor(w/2),y-16,2,"#d9f8a2");
    }
    for(let yy=y+4;yy<82;yy+=5) for(let xx=x+6;xx<x+w-2;xx+=4) {
      if(random()>.4) {ctx.fillStyle=random()>.3?"#66865a":"#a7cd79";ctx.fillRect(xx,yy,2,2);}
    }
  }
  ctx.fillStyle="#17271f";ctx.fillRect(0,84,226,55);
  const horizon=84,vanish=116;
  for(let x=-180;x<420;x+=29) stroke(ctx,[[vanish,horizon],[x,141]],"#35533a",.8);
  for(const y of [86,90,96,105,120,137]) { ctx.fillStyle="#34513b";ctx.fillRect(0,y,226,1); }
  ctx.fillStyle="#91ae6d";ctx.fillRect(0,83,226,1);
  // Two broken rails lead from the foreground into the city.
  stroke(ctx,[[31,139],[70,115],[81,115],[105,86]],"#b1d77d",1.5);
  stroke(ctx,[[168,139],[145,117],[151,115],[125,86]],"#7fa767",1.5);
  for(const [x,y] of [[68,116],[79,115],[145,117],[151,115]]) dot(ctx,x,y,2,"#dbf9a6");
  ctx.fillStyle="rgba(6,15,10,.12)";
  for(let y=1;y<139;y+=3) ctx.fillRect(0,y,226,1);
  return image;
}
function hardware(doc) {
  const face=doc.createElement("canvas");
  face.width=1032; face.height=524;
  const ctx=face.getContext("2d");
  ctx.setTransform(2,0,0,2,516,262);
  ctx.lineJoin="round";
  const caseTone=ctx.createLinearGradient(-200,-125,115,125);
  caseTone.addColorStop(0,"#7d748c");
  caseTone.addColorStop(.25,"#585463");
  caseTone.addColorStop(.65,"#42434e");
  caseTone.addColorStop(1,"#363a42");
  plate(ctx,SHELL,caseTone,"#93909e",1.5);
  // Inset side grips, with ribs that follow the chamfered shell.
  for(const side of [-1,1]) {
    ctx.save();ctx.scale(side,1);
    plate(ctx,[[152,-101],[189,-108],[217,-94],[232,-68],[239,-27],[239,55],[230,85],[210,103],[181,113],[159,107],[147,89]],"#363943","#696776",1);
    for(let y=65;y<98;y+=5) stroke(ctx,[[174,y],[210,y-6],[223,y-15]],"#494b56",1.5);
    for(const [x,y] of [[217,-72],[214,86],[153,-90]]) {
      disc(ctx,x,y,3.5,"#242932","#63646e");stroke(ctx,[[x-1.6,y],[x+1.6,y]],"#88828d",.8);
    }
    ctx.restore();
  }
  // A recessed double bezel and a hard LCD edge.
  plate(ctx,chamfer(-137,-92,274,183,12),"#292c31","#8e8796",2);
  plate(ctx,chamfer(-131,-87,262,174,9),"#171d1b","#232524",2);
  plate(ctx,chamfer(-118,-76,236,149,4),"#141d16","#454d41",2);
  ctx.fillStyle="#233326";ctx.fillRect(DISPLAY.x,DISPLAY.y,DISPLAY.w,DISPLAY.h);
  // D-pad: raised cross, lower lip and four bevels.
  disc(ctx,-188,-6,36,"#262b31","#5a5864");
  disc(ctx,-188,-6,31,"#1d2327","#41434a");
  ctx.save();ctx.translate(-188,-8);
  const cross=[[-9,-26],[9,-26],[9,-9],[26,-9],[26,9],[9,9],[9,26],[-9,26],[-9,9],[-26,9],[-26,-9],[-9,-9]];
  ctx.save();ctx.translate(0,4);plate(ctx,cross,"#12191b");ctx.restore();
  const padTone=ctx.createLinearGradient(-20,-20,20,26);padTone.addColorStop(0,"#686375");padTone.addColorStop(1,"#3c404c");
  plate(ctx,cross,padTone,"#777180",1);
  const arrows=[[[0,-20],[-3,-16],[3,-16]],[[20,0],[16,-3],[16,3]],[[0,20],[-3,16],[3,16]],[[-20,0],[-16,-3],[-16,3]]];
  for(const icon of arrows) plate(ctx,icon,"#96909f");
  disc(ctx,0,0,5,"#454853");
  ctx.restore();
  // Two playable buttons, plus two low-profile function buttons.
  for(const [x,y,label,bright] of [[173,5,"B",true],[206,-13,"A",true],[172,-32,"Y",false],[204,-49,"X",false]]) {
    const radius=bright?13:8;
    disc(ctx,x,y+1,radius+3,"#20282a","#5c5c68");
    disc(ctx,x,y+2,radius,bright?"#506533":"#393d46");
    disc(ctx,x,y-1.4,radius,bright?"#c3ea85":"#64636f",bright?"#d2f29d":"#797685");
    ctx.fillStyle=bright?"#30452a":"#dddae0";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font=(bright?"bold 12px":"bold 8px")+" Consolas, monospace";
    ctx.fillText(label,x,y-1);
  }
  for(const x of [-197,-178]) {
    plate(ctx,chamfer(x,49,13,5,2),"#24292d","#76727d",.7);
  }
  for(let i=0;i<7;i++) plate(ctx,chamfer(147+i*6,52-(i%2),3,12,1),"#202729");
  for(let i=0;i<7;i++) {ctx.fillStyle=i%2?"#a8c979":"#29372a";ctx.fillRect(-113+i*3,78,1.4,3);}
  disc(ctx,115,80,2.2,"#c1f18a");
  // A tiny stamped pixel K on the bezel.
  ctx.fillStyle="#a0a49c";
  for(const [x,y] of [[0,0],[0,1],[0,2],[0,3],[0,4],[1,2],[2,1],[3,0],[2,3],[3,4]]) ctx.fillRect(-3+x*1.5,77+y*1.1,1.4,1);
  return face;
}
function assets(canvas) {
  let set=textures.get(canvas);
  if(!set) {
    set={face:hardware(canvas.ownerDocument), city:skyline(canvas.ownerDocument)};
    textures.set(canvas,set);
  }
  return set;
}
function projection(turn) {
  const yaw=-.37*(1-turn), pitch=.72*(1-turn), roll=-.18*(1-turn);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  return (x,y,z=0)=>{
    const a=x*cy+z*sy, b=y*cp-(z*cy-x*sy)*sp;
    return [a*cr-b*sr,a*sr+b*cr];
  };
}

export function drawHero(canvas, progress, origin) {
  const stage=prepare(canvas);
  if(!stage) return;
  const {ctx,w,h}=stage;
  const p = Math.max(0, Math.min(1, progress));
  const turn = smooth(0, 0.59, p);
  const zoom = smooth(0.23, 0.96, p);
  // The drawing spans the whole stage so the hardware can cross the original column edges.
  const center = smooth(0.12, 0.61, p);
  const centerX = origin.x + center * (w / 2 - origin.x);
  const centerY = origin.y + center * (h / 2 - origin.y);
  const at=projection(turn);
  const hull=SHELL.flatMap(([x,y])=>[at(x,y),at(x,y,-28)]);
  const xs=hull.map(q=>q[0]),ys=hull.map(q=>q[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const fit = Math.min(origin.width * 0.93 / (maxX - minX), origin.height * 0.84 / (maxY - minY));
  const final = Math.max(w / DISPLAY.w, h / DISPLAY.h) * 1.06;
  const scale=fit*Math.pow(final/fit,zoom);
  const focusX=(minX+maxX)*.5*(1-zoom);
  const focusY=(minY+maxY)*.5*(1-zoom)+(DISPLAY.y+DISPLAY.h*.5)*zoom;
  const {face,city}=assets(canvas);
  ctx.save();
  if(zoom<.97) {
    // A quiet pool of colored light and a grounded shadow, behind the device.
    ctx.save();ctx.globalAlpha=1-zoom;
    ctx.translate(centerX, centerY); ctx.scale(origin.width * 0.58, origin.height * 0.54);
    const glow=ctx.createRadialGradient(0,0,.04,0,0,1);
    glow.addColorStop(0,"rgba(105,93,129,.22)");glow.addColorStop(.67,"rgba(68,67,77,.15)");glow.addColorStop(1,"rgba(20,24,24,0)");
    ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    ctx.save();ctx.globalAlpha=(1-zoom)*.52;
    ctx.translate(centerX, centerY + origin.height * 0.30); ctx.rotate(-0.10); ctx.scale(origin.width * 0.37, origin.height * 0.078);
    const shade=ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,"rgba(0,0,0,.95)");shade.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.translate(centerX - focusX * scale, centerY - focusY * scale); ctx.scale(scale, scale);
  const facePoints=SHELL.map(([x,y])=>at(x,y));
  const back=SHELL.map(([x,y])=>at(x,y,-28));
  plate(ctx,back,"#21262c","#555661");
  // Draw back-facing facets first; the front face occludes hidden edges.
  for(let i=0;i<SHELL.length;i++) {
    const j=(i+1)%SHELL.length;
    const dx=SHELL[j][0]-SHELL[i][0],dy=SHELL[j][1]-SHELL[i][1];
    const light=(1+(-dx*.7-dy*.4)/Math.hypot(dx,dy))*.5;
    const tone=Math.round(39+light*22);
    const facet="rgb("+tone+","+(tone+1)+","+(tone+10)+")";
    plate(ctx,[back[i],back[j],facePoints[j],facePoints[i]],facet,facet,.6);
    const [x1,y1]=SHELL[i],[x2,y2]=SHELL[j];
    stroke(ctx,[at(x1,y1,-13),at(x2,y2,-13)],"#292d36",1.3);
    stroke(ctx,[at(x1,y1,-25),at(x2,y2,-25)],"#595963",.7);
  }
  // All controls are attached to the same physical face as the LCD.
  const u=at(1,0),v=at(0,1);
  ctx.transform(u[0],u[1],v[0],v[1],0,0);
  ctx.imageSmoothingEnabled=true;ctx.drawImage(face,-258,-131,516,262);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(city,DISPLAY.x,DISPLAY.y,DISPLAY.w,DISPLAY.h);
  // One train glides along the skyline as the camera approaches.
  const trainX=-103+Math.round(p*176);
  ctx.fillStyle="#bdde86";ctx.fillRect(trainX,11,13,1);ctx.fillRect(trainX+1,10,9,1);
  ctx.fillStyle="#f4ffc1";ctx.fillRect(trainX+12,11,2,1);
  ctx.restore();
}

export function drawEgg(canvas) {
  const stage=prepare(canvas);
  if(!stage) return;
  const {ctx,w,h}=stage;
  ctx.save();ctx.translate(w/2,h*.51);const fit=Math.min(w/240,h/205);ctx.scale(fit,fit);
  const halo=ctx.createRadialGradient(0,-8,3,0,-8,90);
  halo.addColorStop(0,"rgba(156,191,97,.14)"); halo.addColorStop(.6,"rgba(93,110,66,.08)"); halo.addColorStop(1,"rgba(68,76,53,0)");
  ctx.fillStyle=halo;ctx.fillRect(-100,-110,200,205);
  // Layered pad, drawn as an isometric bezel rather than a flat shadow.
  const pad=[[-80,52],[-57,38],[49,35],[80,49],[80,60],[57,73],[-51,77],[-80,65]];
  plate(ctx,pad.map(([x,y])=>[x,y+6]),"#20272a","#44484e");
  plate(ctx,pad,"#34333f","#767181");
  plate(ctx,pad.map(([x,y])=>[x*.81,56+(y-56)*.69]),"#171e1b","#555b54");
  stroke(ctx,[[-51,74],[-23,73]],"#b3d87c",2.3);
  stroke(ctx,[[48,70],[59,67],[70,62]],"#817297",2);
  ctx.beginPath();ctx.ellipse(0,54,31,7,0,0,TAU);ctx.fillStyle="#101912";ctx.fill();
  const colors=["#333745","#4e4b61","#74697c","#9c8297","#c3a9b5","#dcd6c2"];
  const px=2.55;
  for(let row=0;row<45;row++) {
    const y=(row-22)/22;
    const rx=Math.sqrt(Math.max(0,1-y*y))*(14+2.7*y);
    for(let x=-17;x<=17;x++) {
      if(!rx || Math.abs(x)>=rx) continue;
      const nx=x/rx,nz=Math.sqrt(Math.max(0,1-nx*nx));
      const light=.44-.26*nx-.17*y+.23*nz+((x+row)%2===0?.033:-.033);
      const level=Math.max(0,Math.min(5,Math.floor(light*6)));
      const stripe=row-Math.round(2.8*Math.cos(x*.32));
      let color=colors[level];
      if(stripe>=23 && stripe<=26) color=level>=3?"#c3eb90":"#74865b";
      if(stripe===28 && (x+35)%5<2) color="#9bb477";
      ctx.fillStyle=color;ctx.fillRect(Math.round(x*px*10)/10,(row-26)*px-9,px+.04,px+.04);
    }
  }
  for(const [x,y,s] of [[-54,-38,4],[48,-53,3],[55,-1,2],[-47,10,2]]) {
    ctx.fillStyle="#a7c583";ctx.fillRect(x-s,y,2*s+1,1);ctx.fillRect(x,y-s,1,2*s+1);
  }
  ctx.restore();
}
