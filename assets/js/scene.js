/* ============================================================
   scene.js — Canvas 씬 애니메이션 (하늘·사람들·소개 글로브)
   수정: 배경 그림·캐릭터·대관람차·롤러코스터 이곳에서 관리
============================================================ */

'use strict';

/* ── 공유 상태 ── */
// isDay 는 app.js 에서 선언·관리. scene.js 는 그 값을 읽음

/* ==========================================
   SKY / HERO CANVAS
========================================== */
const skyC   = document.getElementById('sky-canvas');
const skyCtx = skyC.getContext('2d');
let   skyT   = 0;

function resizeSky(){
  skyC.width  = skyC.parentElement.offsetWidth;
  skyC.height = skyC.parentElement.offsetHeight;
}
resizeSky();
window.addEventListener('resize', resizeSky);

/* 별 */
const stars = [];
for(let i=0;i<260;i++)
  stars.push({x:Math.random(),y:Math.random()*0.85,r:Math.random()*1.4+0.3,o:Math.random(),s:Math.random()*0.012+0.004});

/* 구름 */
const clouds = [];
for(let i=0;i<6;i++)
  clouds.push({x:Math.random(),y:0.12+Math.random()*0.28,r:60+Math.random()*80,speed:0.00008+Math.random()*0.00006,o:0.6+Math.random()*0.3});

function drawCloud(ctx,cx,cy,r,o){
  ctx.save(); ctx.globalAlpha=o; ctx.fillStyle='#fff';
  [[0,0,r],[r*0.55,-r*0.3,r*0.7],[-r*0.55,-r*0.2,r*0.65],[r*0.9,0,r*0.55],[-r*0.9,r*0.05,r*0.5]]
    .forEach(([dx,dy,cr])=>{ ctx.beginPath(); ctx.arc(cx+dx,cy+dy,cr,0,Math.PI*2); ctx.fill(); });
  ctx.restore();
}

function drawFerrisWheel(ctx,cx,cy,r,t,nightMode){
  const spokes=10;
  /* 지주 */
  ctx.strokeStyle=nightMode?'rgba(0,200,120,0.4)':'rgba(80,60,40,0.6)'; ctx.lineWidth=3;
  [[cx,cy+r,cx-28,cy+r+60],[cx,cy+r,cx+28,cy+r+60],[cx-28,cy+r+60,cx+28,cy+r+60]].forEach(([x1,y1,x2,y2])=>{
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  });
  /* 외곽 링 */
  ctx.strokeStyle=nightMode?'rgba(0,245,196,0.55)':'rgba(220,80,50,0.7)'; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
  /* 내부 링 */
  ctx.strokeStyle=nightMode?'rgba(0,200,120,0.3)':'rgba(255,180,50,0.4)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(cx,cy,r*0.55,0,Math.PI*2); ctx.stroke();
  /* 살 */
  for(let i=0;i<spokes;i++){
    const a=(i/spokes)*Math.PI*2+t;
    ctx.strokeStyle=nightMode?'rgba(0,245,196,0.22)':'rgba(180,120,50,0.4)'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); ctx.stroke();
  }
  /* 곤돌라 */
  const gondolaColsN=['#ff6b35','#00f5c4','#ff4d8d','#ffd700','#7c3aed','#00cfff'];
  const gondolaColsD=['#e84d2b','#2b9e7f','#c73d7d','#d4a000','#5b28b0','#0088b5'];
  for(let i=0;i<spokes;i++){
    const a=(i/spokes)*Math.PI*2+t;
    const gx=cx+Math.cos(a)*r, gy=cy+Math.sin(a)*r;
    if(nightMode){
      const gc=skyCtx.createRadialGradient(gx,gy,0,gx,gy,12);
      const col=gondolaColsN[i%gondolaColsN.length];
      gc.addColorStop(0,col+'aa'); gc.addColorStop(1,col+'00');
      ctx.fillStyle=gc; ctx.beginPath(); ctx.arc(gx,gy,12,0,Math.PI*2); ctx.fill();
    }
    ctx.fillStyle=(nightMode?gondolaColsN:gondolaColsD)[i%(nightMode?gondolaColsN:gondolaColsD).length];
    ctx.beginPath(); ctx.roundRect(gx-7,gy-9,14,12,3); ctx.fill();
    ctx.fillStyle=nightMode?'rgba(255,255,255,0.6)':'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.arc(gx-2,gy-5,3,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx+3,gy-5,3,0,Math.PI*2); ctx.fill();
  }
  /* 허브 */
  const hg=ctx.createRadialGradient(cx,cy,0,cx,cy,10);
  hg.addColorStop(0,nightMode?'#00f5c4':'#ff8c00'); hg.addColorStop(1,nightMode?'rgba(0,245,196,0.3)':'rgba(255,100,0,0.3)');
  ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(cx,cy,10,0,Math.PI*2); ctx.fill();
}

function drawRollerCoaster(ctx,w,h,t,nightMode){
  const trackY=h*0.78;
  for(let i=0;i<8;i++){
    const px=w*(0.04+i*0.135), ty=trackY+Math.sin(i*0.8+t*0.3)*30-15;
    ctx.strokeStyle=nightMode?'rgba(0,180,80,0.35)':'rgba(120,80,40,0.5)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(px,ty); ctx.lineTo(px,h*0.88); ctx.stroke();
  }
  for(let rail=0;rail<2;rail++){
    ctx.strokeStyle=nightMode?`rgba(0,${200-rail*40},${120-rail*20},0.45)`:`rgba(${150+rail*40},${80+rail*20},20,0.55)`;
    ctx.lineWidth=rail===0?3:2; ctx.beginPath();
    for(let x=0;x<=w;x+=3){
      const prog=x/w, y=trackY+Math.sin(prog*Math.PI*5+t*0.4)*55+Math.cos(prog*Math.PI*2.5+t*0.2)*22+(rail*4);
      x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  /* 카트 */
  const cartProg=(skyT*0.08)%1, cartX=cartProg*w;
  const cartY=trackY+Math.sin(cartProg*Math.PI*5+t*0.4)*55+Math.cos(cartProg*Math.PI*2.5+t*0.2)*22;
  const cartAngle=Math.atan2(Math.cos(cartProg*Math.PI*5+t*0.4)*55*Math.PI*5/w,-1)*0.3;
  ctx.save(); ctx.translate(cartX,cartY); ctx.rotate(cartAngle);
  ctx.fillStyle=nightMode?'#0d2b12':'#c0392b'; ctx.fillRect(-20,-10,40,16);
  ctx.fillStyle=nightMode?'rgba(0,245,196,0.9)':'rgba(255,200,50,0.9)';
  for(let s=0;s<4;s++){ ctx.beginPath(); ctx.arc(-12+s*8,-4,4,0,Math.PI*2); ctx.fill(); }
  if(nightMode){
    const cl=ctx.createRadialGradient(0,0,0,0,0,25);
    cl.addColorStop(0,'rgba(200,255,220,0.45)'); cl.addColorStop(1,'transparent');
    ctx.fillStyle=cl; ctx.beginPath(); ctx.arc(20,-5,20,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

function drawMountain(ctx,x,y,w,h,c1,c2){
  const g=ctx.createLinearGradient(x,y-h,x,y);
  g.addColorStop(0,c2); g.addColorStop(1,c1);
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(x-w/2,y); ctx.lineTo(x-w*0.1,y-h*0.65); ctx.lineTo(x,y-h);
  ctx.lineTo(x+w*0.1,y-h*0.65); ctx.lineTo(x+w/2,y); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.45)'; ctx.beginPath();
  ctx.moveTo(x-w*0.08,y-h*0.8); ctx.lineTo(x,y-h); ctx.lineTo(x+w*0.08,y-h*0.8); ctx.closePath(); ctx.fill();
}

function drawCity(ctx,w,h,t,nightMode){
  const baseY=h*0.8;
  [{x:0.06,bw:0.05,bh:0.16},{x:0.12,bw:0.04,bh:0.22},{x:0.17,bw:0.045,bh:0.13},
   {x:0.23,bw:0.04,bh:0.18},{x:0.28,bw:0.035,bh:0.12},{x:0.72,bw:0.04,bh:0.19},
   {x:0.77,bw:0.045,bh:0.14},{x:0.82,bw:0.05,bh:0.23},{x:0.87,bw:0.04,bh:0.15},{x:0.92,bw:0.045,bh:0.18}]
  .forEach((b,i)=>{
    const bx=b.x*w, bw=b.bw*w, bh=b.bh*h;
    const g=ctx.createLinearGradient(bx,baseY-bh,bx,baseY);
    if(nightMode){ g.addColorStop(0,'rgba(5,22,12,0.92)'); g.addColorStop(1,'rgba(2,10,5,0.96)'); }
    else          { g.addColorStop(0,'rgba(160,170,200,0.85)'); g.addColorStop(1,'rgba(120,130,160,0.9)'); }
    ctx.fillStyle=g; ctx.fillRect(bx-bw/2,baseY-bh,bw,bh);
    if(nightMode){
      for(let wy=baseY-bh+8;wy<baseY-8;wy+=12){
        for(let wx=bx-bw/2+5;wx<bx+bw/2-5;wx+=10){
          if(Math.sin(wx*0.3+wy*0.2+i*2.1)>0.1){
            ctx.fillStyle=`rgba(100,255,180,${0.4+Math.sin(t*0.3+wx)*0.25})`;
            ctx.fillRect(wx,wy,6,7);
          }
        }
      }
    }
  });
}

function drawPerson(ctx,x,y,bodyColor,hasDevice,deviceType,nightMode,flip=false){
  ctx.save();
  if(flip){ ctx.scale(-1,1); x=-x; }
  ctx.fillStyle='rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.ellipse(x,y+2,14,4,0,0,Math.PI*2); ctx.fill();
  const legColor=nightMode?'rgba(180,240,210,0.5)':'rgba(60,40,20,0.7)';
  ctx.strokeStyle=legColor; ctx.lineWidth=3.5; ctx.lineCap='round';
  if(hasDevice && deviceType==='laptop'){
    [[x-4,y-2,x-10,y+8],[x+4,y-2,x+10,y+8],[x-10,y+8,x-4,y+8],[x+10,y+8,x+16,y+8]]
      .forEach(([x1,y1,x2,y2])=>{ ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); });
  } else {
    ctx.beginPath(); ctx.moveTo(x-4,y-2); ctx.lineTo(x-6,y+14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+4,y-2); ctx.lineTo(x+6,y+14); ctx.stroke();
  }
  const bg=ctx.createLinearGradient(x-10,y-22,x+10,y-2);
  bg.addColorStop(0,bodyColor); bg.addColorStop(1,bodyColor+'cc');
  ctx.fillStyle=bg; ctx.beginPath(); ctx.roundRect(x-9,y-24,18,22,4); ctx.fill();
  const sg=ctx.createRadialGradient(x-2,y-34,0,x,y-30,10);
  sg.addColorStop(0,'#f8d9b0'); sg.addColorStop(1,'#e8b87a');
  ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(x,y-30,9,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=['#2c1810','#1a1a2e','#8B4513','#4a3728'][Math.floor(Math.abs(x*3))%4];
  ctx.beginPath(); ctx.arc(x,y-33,9,Math.PI,0); ctx.fill(); ctx.fillRect(x-9,y-36,18,5);
  ctx.fillStyle='#333';
  ctx.beginPath(); ctx.arc(x-3,y-30,1.5,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+3,y-30,1.5,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#c0704a'; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.arc(x,y-27,3.5,0.2,Math.PI-0.2); ctx.stroke();
  if(hasDevice){
    if(deviceType==='laptop'){
      ctx.fillStyle=nightMode?'#0a1f0e':'#2c3e50'; ctx.beginPath(); ctx.roundRect(x+10,y-24,24,16,3); ctx.fill();
      ctx.fillStyle=nightMode?'rgba(0,245,196,0.85)':'rgba(0,200,150,0.9)'; ctx.beginPath(); ctx.roundRect(x+11,y-23,22,13,2); ctx.fill();
      ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.beginPath();
      [x+13,x+15,x+17,x+19,x+21,x+23,x+25,x+28].forEach((px,idx)=>{
        const py=[y-12,y-15,y-13,y-17,y-14,y-18,y-16,y-20][idx];
        idx===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }); ctx.stroke();
      ctx.fillStyle=nightMode?'#0d2b12':'#1a252f'; ctx.beginPath(); ctx.roundRect(x+9,y-8,26,4,2); ctx.fill();
    } else if(deviceType==='phone'){
      ctx.fillStyle=nightMode?'#0a1f0e':'#2c3e50'; ctx.beginPath(); ctx.roundRect(x+11,y-22,10,17,3); ctx.fill();
      ctx.fillStyle=nightMode?'rgba(0,245,196,0.85)':'rgba(0,180,255,0.9)'; ctx.beginPath(); ctx.roundRect(x+12,y-21,8,14,2); ctx.fill();
    } else if(deviceType==='tablet'){
      ctx.fillStyle=nightMode?'#0a1f0e':'#2c3e50'; ctx.beginPath(); ctx.roundRect(x+10,y-26,19,22,4); ctx.fill();
      ctx.fillStyle=nightMode?'rgba(0,207,255,0.85)':'rgba(50,180,200,0.9)'; ctx.beginPath(); ctx.roundRect(x+11,y-25,17,19,3); ctx.fill();
    }
    const pFloat=Math.sin(skyT*1.5+x*0.1)*4;
    ctx.fillStyle=nightMode?'rgba(0,245,196,0.95)':'rgba(0,150,80,0.95)';
    ctx.font='bold 8px Syne,sans-serif'; ctx.textAlign='center';
    ctx.fillText('+₩'+(Math.floor(Math.abs(Math.sin(skyT+x))*9+1))+'M',x+20,y-30+pFloat);
    ctx.font='11px serif'; ctx.fillText('😊',x+24,y-38+pFloat*0.5);
  }
  ctx.restore();
}

/* ── 메인 프레임 ── */
const rndBokeh = Array.from({length:20},()=>Math.random());

function drawSkyFrame(){
  const c=skyC, ctx=skyCtx, w=c.width, h=c.height;
  const night=!window.isDay;
  ctx.clearRect(0,0,w,h);

  /* 하늘 그라디언트 */
  const skyGrad=ctx.createLinearGradient(0,0,0,h*0.8);
  if(night){
    skyGrad.addColorStop(0,'#010d08'); skyGrad.addColorStop(0.35,'#031a0e');
    skyGrad.addColorStop(0.68,'#062b16'); skyGrad.addColorStop(1,'#093820');
  } else {
    skyGrad.addColorStop(0,'#4fb3e8'); skyGrad.addColorStop(0.35,'#72c8f0');
    skyGrad.addColorStop(0.7,'#a8dff5'); skyGrad.addColorStop(1,'#c8eeff');
  }
  ctx.fillStyle=skyGrad; ctx.fillRect(0,0,w,h);

  if(night){
    /* 달 */
    const mx=w*0.82, my=h*0.14;
    const mg=ctx.createRadialGradient(mx,my,0,mx,my,80);
    mg.addColorStop(0,'rgba(180,255,220,0.08)'); mg.addColorStop(1,'transparent');
    ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(mx,my,80,0,Math.PI*2); ctx.fill();
    const mG=ctx.createRadialGradient(mx-5,my-5,0,mx,my,28);
    mG.addColorStop(0,'#fff5d6'); mG.addColorStop(1,'#e8d89a');
    ctx.fillStyle=mG; ctx.beginPath(); ctx.arc(mx,my,28,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(0,15,8,0.52)'; ctx.beginPath(); ctx.arc(mx+12,my-5,26,0,Math.PI*2); ctx.fill();
    /* 별 */
    stars.forEach(s=>{
      s.o+=s.s; if(s.o>1||s.o<0.1) s.s*=-1;
      ctx.fillStyle=`rgba(200,255,230,${s.o*0.75})`;
      ctx.beginPath(); ctx.arc(s.x*w,s.y*h*0.88,s.r,0,Math.PI*2); ctx.fill();
    });
    /* 오로라 (녹색) */
    for(let i=0;i<3;i++){
      const ax=w*(0.25+i*0.16), ay=h*0.16;
      const ag=ctx.createRadialGradient(ax,ay,0,ax,ay,w*0.2);
      const ac=['rgba(0,245,196,','rgba(0,200,100,','rgba(80,255,140,'][i];
      ag.addColorStop(0,ac+'0.09)'); ag.addColorStop(1,ac+'0)');
      ctx.fillStyle=ag; ctx.beginPath(); ctx.ellipse(ax,ay+Math.sin(skyT+i)*14,w*0.18,h*0.13,0,0,Math.PI*2); ctx.fill();
    }
  } else {
    /* 태양 */
    const sx=w*0.82, sy=h*0.14;
    for(let r=0;r<12;r++){
      const a=(r/12)*Math.PI*2+skyT*0.1, r1=42, r2=58+Math.sin(skyT*0.5+r)*4;
      const rg=ctx.createLinearGradient(sx+Math.cos(a)*r1,sy+Math.sin(a)*r1,sx+Math.cos(a)*r2,sy+Math.sin(a)*r2);
      rg.addColorStop(0,'rgba(255,220,50,0.5)'); rg.addColorStop(1,'transparent');
      ctx.strokeStyle=rg; ctx.lineWidth=4+Math.sin(r)*2;
      ctx.beginPath(); ctx.moveTo(sx+Math.cos(a)*r1,sy+Math.sin(a)*r1); ctx.lineTo(sx+Math.cos(a)*r2,sy+Math.sin(a)*r2); ctx.stroke();
    }
    const halo=ctx.createRadialGradient(sx,sy,30,sx,sy,100);
    halo.addColorStop(0,'rgba(255,235,80,0.18)'); halo.addColorStop(1,'transparent');
    ctx.fillStyle=halo; ctx.beginPath(); ctx.arc(sx,sy,100,0,Math.PI*2); ctx.fill();
    const sunG=ctx.createRadialGradient(sx-8,sy-8,0,sx,sy,36);
    sunG.addColorStop(0,'#fffad0'); sunG.addColorStop(0.5,'#ffe04a'); sunG.addColorStop(1,'#ff9800');
    ctx.fillStyle=sunG; ctx.beginPath(); ctx.arc(sx,sy,36,0,Math.PI*2); ctx.fill();
    clouds.forEach(cl=>{ cl.x=(cl.x+cl.speed)%1.15; drawCloud(ctx,cl.x*w,cl.y*h,cl.r,cl.o*0.85); });
  }

  /* 산 */
  drawMountain(ctx,w*0.08,h*0.78,w*0.22,h*0.25,night?'rgba(3,16,7,0.8)':'rgba(100,140,120,0.6)',night?'rgba(6,28,12,0.6)':'rgba(80,120,100,0.4)');
  drawMountain(ctx,w*0.18,h*0.78,w*0.17,h*0.18,night?'rgba(2,12,5,0.85)':'rgba(90,130,110,0.7)',night?'rgba(4,20,8,0.7)':'rgba(70,110,90,0.5)');
  drawMountain(ctx,w*0.9 ,h*0.78,w*0.25,h*0.28,night?'rgba(3,16,7,0.8)':'rgba(100,140,120,0.6)',night?'rgba(6,28,12,0.6)':'rgba(80,120,100,0.4)');
  drawCity(ctx,w,h,skyT,night);

  /* 지면 */
  const groundY=h*0.78;
  const gg=ctx.createLinearGradient(0,groundY,0,h);
  if(night){ gg.addColorStop(0,'#051f0d'); gg.addColorStop(1,'#030e06'); }
  else      { gg.addColorStop(0,'#4a7c3f'); gg.addColorStop(1,'#2d5228'); }
  ctx.fillStyle=gg; ctx.fillRect(0,groundY,w,h-groundY);
  const glLine=ctx.createLinearGradient(0,0,w,0);
  glLine.addColorStop(0,'transparent'); glLine.addColorStop(0.5,night?'rgba(0,245,196,0.35)':'rgba(255,200,50,0.3)'); glLine.addColorStop(1,'transparent');
  ctx.strokeStyle=glLine; ctx.lineWidth=1.5; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(0,groundY); ctx.lineTo(w,groundY); ctx.stroke();

  /* 대관람차 */
  drawFerrisWheel(ctx,w*0.85,h*0.54,Math.min(h*0.18,90),skyT*0.25,night);
  drawFerrisWheel(ctx,w*0.13,h*0.58,Math.min(h*0.13,66),-skyT*0.2,night);
  drawRollerCoaster(ctx,w,h,skyT,night);

  /* 가로등 (야간) */
  if(night) [0.28,0.38,0.48,0.58,0.68].forEach(px=>{
    const lx=px*w, ly=groundY-35;
    ctx.strokeStyle='rgba(0,180,100,0.45)'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.moveTo(lx,h*0.85); ctx.lineTo(lx,ly); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(lx+12,ly-8); ctx.stroke();
    const lg=ctx.createRadialGradient(lx+12,ly-8,0,lx+12,ly-8,28);
    lg.addColorStop(0,'rgba(200,255,220,0.45)'); lg.addColorStop(1,'transparent');
    ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(lx+12,ly-8,28,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(230,255,240,0.9)'; ctx.beginPath(); ctx.arc(lx+12,ly-8,5,0,Math.PI*2); ctx.fill();
  });

  /* 사람들 */
  const gy=groundY-2;
  [{x:w*0.36,y:gy-52,c:'#2563eb',dev:true,dt:'laptop'},
   {x:w*0.36+30,y:gy-52,c:'#db2777',dev:false,dt:''},
   {x:w*0.46,y:gy-48,c:'#059669',dev:true,dt:'tablet'},
   {x:w*0.46+28,y:gy-48,c:'#7c3aed',dev:false,dt:''},
   {x:w*0.56,y:gy-52,c:'#0891b2',dev:true,dt:'phone'},
   {x:w*0.64,y:gy-52,c:'#9333ea',dev:true,dt:'laptop'},
   {x:w*0.64+28,y:gy-52,c:'#ea580c',dev:false,dt:''}]
  .forEach(p=>drawPerson(ctx,p.x,p.y,p.c,p.dev,p.dt,night,p.flip||false));
  ctx.save(); ctx.scale(0.6,0.6);
  drawPerson(ctx,(w*0.36+14)/0.6,(gy-28)/0.6,'#16a34a',false,'',night);
  ctx.restore();

  /* 수익 파티클 */
  for(let i=0;i<6;i++){
    const fx=w*(0.35+i*0.06)+Math.sin(skyT*0.8+i)*12;
    const fy=gy-70-Math.abs(Math.sin(skyT*0.6+i*1.3))*40;
    ctx.globalAlpha=Math.abs(Math.sin(skyT*0.5+i))*0.8+0.2;
    ctx.font='13px serif'; ctx.fillStyle=night?'rgba(0,245,196,0.9)':'rgba(0,150,80,0.9)';
    ctx.fillText(['💰','📈','💎','🚀','✨','💵'][i],fx,fy);
    ctx.globalAlpha=1;
  }
}

function skyLoop(){ skyT+=0.015; drawSkyFrame(); requestAnimationFrame(skyLoop); }
skyLoop();

/* ==========================================
   PEOPLE SCENE CANVAS
========================================== */
const pplC=document.getElementById('people-canvas');
const pplCtx=pplC.getContext('2d');
let pplT=0;
function resizePpl(){ pplC.width=pplC.parentElement.offsetWidth; pplC.height=pplC.parentElement.offsetHeight; }
resizePpl(); window.addEventListener('resize',resizePpl);

function pplLoop(){
  const w=pplC.width, h=pplC.height;
  const night=!window.isDay;
  pplCtx.clearRect(0,0,w,h);
  const bg=pplCtx.createLinearGradient(0,0,0,h);
  if(night){ bg.addColorStop(0,'#051208'); bg.addColorStop(1,'#020904'); }
  else      { bg.addColorStop(0,'#3a6b34'); bg.addColorStop(1,'#2a5224'); }
  pplCtx.fillStyle=bg; pplCtx.fillRect(0,0,w,h);
  if(night) for(let i=0;i<40;i++){
    const fx=(i*(w/38)+(pplT*15+i*3.7))%(w+20)-10;
    const fy=h*0.1+Math.sin(pplT*0.5+i*0.7)*h*0.3;
    pplCtx.fillStyle=`rgba(180,255,210,${Math.abs(Math.sin(pplT+i*0.5))*0.5})`;
    pplCtx.beginPath(); pplCtx.arc(fx,fy,1.5,0,Math.PI*2); pplCtx.fill();
  }
  const groundY2=h*0.72;
  const gg=pplCtx.createLinearGradient(0,groundY2,0,h);
  if(night){ gg.addColorStop(0,'#0a2810'); gg.addColorStop(1,'#051406'); }
  else      { gg.addColorStop(0,'#4a7c3f'); gg.addColorStop(1,'#355a2b'); }
  pplCtx.fillStyle=gg; pplCtx.fillRect(0,groundY2,w,h-groundY2);
  pplCtx.strokeStyle=night?'rgba(0,245,196,0.18)':'rgba(255,255,255,0.28)';
  pplCtx.lineWidth=1; pplCtx.beginPath(); pplCtx.moveTo(0,groundY2); pplCtx.lineTo(w,groundY2); pplCtx.stroke();
  pplCtx.fillStyle=night?'rgba(0,245,196,0.05)':'rgba(0,0,0,0.04)';
  pplCtx.font=`bold ${Math.min(w*0.12,88)}px Syne,sans-serif`;
  pplCtx.textAlign='center'; pplCtx.textBaseline='middle';
  pplCtx.fillText('AUTOWORKS',w/2,h/2);
  /* 네트워크 */
  const nodes=[{x:w*0.15,y:h*0.3},{x:w*0.3,y:h*0.2},{x:w*0.5,y:h*0.35},{x:w*0.7,y:h*0.18},{x:w*0.85,y:h*0.28}];
  nodes.forEach((n,i)=>{
    if(i<nodes.length-1){
      const prog=(pplT*0.4+i)%1, px=n.x+(nodes[i+1].x-n.x)*prog, py=n.y+(nodes[i+1].y-n.y)*prog;
      pplCtx.strokeStyle=night?'rgba(0,245,196,0.12)':'rgba(0,150,80,0.15)'; pplCtx.lineWidth=1;
      pplCtx.beginPath(); pplCtx.moveTo(n.x,n.y); pplCtx.lineTo(nodes[i+1].x,nodes[i+1].y); pplCtx.stroke();
      pplCtx.fillStyle=night?'rgba(0,245,196,0.8)':'rgba(0,150,80,0.8)';
      pplCtx.beginPath(); pplCtx.arc(px,py,3,0,Math.PI*2); pplCtx.fill();
    }
    const pulse=Math.abs(Math.sin(pplT+i));
    pplCtx.fillStyle=night?`rgba(0,245,196,${0.3+pulse*0.4})`:`rgba(0,120,80,${0.3+pulse*0.4})`;
    pplCtx.beginPath(); pplCtx.arc(n.x,n.y,4+pulse*3,0,Math.PI*2); pplCtx.fill();
    pplCtx.fillStyle=night?'rgba(0,207,255,0.9)':'rgba(0,100,200,0.9)';
    pplCtx.beginPath(); pplCtx.arc(n.x,n.y,4,0,Math.PI*2); pplCtx.fill();
  });
  const gy2=groundY2-2;
  [{x:w*0.1,c:'#8b5cf6',dev:true,dt:'phone'},{x:w*0.1+24,c:'#ec4899',dev:false,dt:''},
   {x:w*0.22,c:'#3b82f6',dev:true,dt:'tablet'},{x:w*0.22+28,c:'#f59e0b',dev:false,dt:''},
   {x:w*0.35,c:'#10b981',dev:true,dt:'laptop'},{x:w*0.35+24,c:'#ef4444',dev:false,dt:''},
   {x:w*0.5,c:'#6366f1',dev:true,dt:'phone'},
   {x:w*0.62,c:'#f97316',dev:true,dt:'laptop'},{x:w*0.62+26,c:'#14b8a6',dev:false,dt:''},
   {x:w*0.75,c:'#a855f7',dev:true,dt:'tablet'},{x:w*0.75+28,c:'#84cc16',dev:false,dt:''},
   {x:w*0.88,c:'#06b6d4',dev:true,dt:'phone'},{x:w*0.88+22,c:'#f43f5e',dev:false,dt:''}]
  .forEach(p=>drawPerson(pplCtx,p.x,gy2-50,p.c,p.dev,p.dt,night));
  pplT+=0.012; requestAnimationFrame(pplLoop);
}
pplLoop();

/* ==========================================
   ABOUT GLOBE CANVAS
========================================== */
const abC=document.getElementById('about-canvas');
const abCtx=abC.getContext('2d');
let abT=0;
function resizeAb(){ abC.width=abC.parentElement.offsetWidth; abC.height=abC.parentElement.offsetHeight; }
resizeAb(); window.addEventListener('resize',resizeAb);

function abLoop(){
  const w=abC.width, h=abC.height;
  const night=!window.isDay;
  abCtx.clearRect(0,0,w,h);
  const bg=abCtx.createLinearGradient(0,0,w,h);
  if(night){ bg.addColorStop(0,'#030e07'); bg.addColorStop(1,'#051510'); }
  else      { bg.addColorStop(0,'#d4f7eb'); bg.addColorStop(1,'#b8edd6'); }
  abCtx.fillStyle=bg; abCtx.fillRect(0,0,w,h);
  const og=abCtx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.min(w,h)*0.5);
  og.addColorStop(0,night?'rgba(0,245,196,0.04)':'rgba(0,159,107,0.06)'); og.addColorStop(1,'transparent');
  abCtx.fillStyle=og; abCtx.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
    abCtx.save(); abCtx.translate(w/2,h/2); abCtx.rotate(abT*(0.15+i*0.07)+i*0.8);
    abCtx.strokeStyle=night?`rgba(0,${220-i*30},${160-i*20},${0.18-i*0.03})`:`rgba(0,${120-i*15},${100-i*10},${0.2-i*0.03})`;
    abCtx.lineWidth=1.5-i*0.2; abCtx.beginPath(); abCtx.ellipse(0,0,Math.min(w,h)*(0.38-i*0.04),Math.min(w,h)*(0.13-i*0.01),0,0,Math.PI*2);
    abCtx.stroke(); abCtx.restore();
  }
  for(let lat=-70;lat<=70;lat+=18) for(let lon=-170;lon<=170;lon+=20){
    const px=w/2+lon*(w*0.0022), py=h/2-lat*(h*0.0035);
    const o=Math.abs(Math.sin(abT*0.3+lon*0.05+lat*0.05))*0.4+0.2;
    abCtx.fillStyle=night?`rgba(0,220,140,${o*0.45})`:`rgba(0,130,80,${o*0.35})`;
    abCtx.beginPath(); abCtx.arc(px,py,1.5,0,Math.PI*2); abCtx.fill();
  }
  const cols=night?['#00f5c4','#ff6b35','#ffd700','#ff4d8d','#7c3aed','#00cfff']:['#009f6b','#ff6b00','#e5a000','#e91e8c','#5b28b0','#0070c0'];
  for(let i=0;i<6;i++){
    const a=(i/6)*Math.PI*2+abT*(0.3+i*0.04), r=Math.min(w,h)*0.32;
    const dx=Math.cos(a)*r, dy=Math.sin(a)*r*0.42;
    const pulse=Math.abs(Math.sin(abT*1.2+i));
    abCtx.fillStyle=cols[i]; abCtx.beginPath(); abCtx.arc(w/2+dx,h/2+dy,5,0,Math.PI*2); abCtx.fill();
    abCtx.globalAlpha=0.2+pulse*0.3; abCtx.beginPath(); abCtx.arc(w/2+dx,h/2+dy,10+pulse*5,0,Math.PI*2); abCtx.fill(); abCtx.globalAlpha=1;
    abCtx.strokeStyle=cols[i]+'55'; abCtx.lineWidth=0.8;
    abCtx.beginPath(); abCtx.moveTo(w/2,h/2); abCtx.lineTo(w/2+dx,h/2+dy); abCtx.stroke();
    abCtx.fillStyle=cols[i]; abCtx.font='8px Syne,sans-serif'; abCtx.textAlign='center';
    abCtx.fillText('+₩'+(i+2)+'M',w/2+dx,h/2+dy-14);
  }
  abCtx.font=`${Math.min(w,h)*0.1}px serif`; abCtx.textAlign='center'; abCtx.textBaseline='middle';
  abCtx.fillText('⚡',w/2,h/2);
  abT+=0.008; requestAnimationFrame(abLoop);
}
abLoop();
