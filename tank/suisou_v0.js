/* ------------------------------------------------------------------
   寄声獣 — 水槽(内容レイヤー)T1(自動生成。手で編集しないこと)
   生成: scripts/port_suisou.py による参照実装からの機械抽出
   生成元: kiseiju_suisou_v0.html(2026-08-21 便1〜6凍結・水槽の正)
           sha256 = c81af86e9bc97acb1289089ba0980db9d0e039125c76818d2d2cdf4e4a5671bc
   凍結: 契約台帳(HACCHUSHO_suisou_260821 §6)の全数値は凍結。変更は差し戻し手続きのみ。
   参照実装からの逸脱(D1〜D10・詳細 docs/shiji_T1/SHIJI_OPUS_T1_260821.md):
     D1  IIFE で包み window.KISEIJU_TANK(Node では globalThis)に公開。kemono130.js と同型。
     D2  mkTex の canvas 生成を KJT_mkCanvas() 経由に変更し、setCanvasFactory(fn) を公開。
     D3  TEX(water/waterN/sandCraft/dune)と low/lx は即時構築せず init() で遅延構築。
         drawDressed / presentTo は未初期化なら内部で init() を呼ぶ。
     D4  真珠の動的化: mkSandCraft から焼き込み(参照実装818行)を除去し drawPearls(n) を新設。
     D5  BUBON ガードの除去(参照実装913行 → drawBubbles(t);)。
     D6  drawDressed(state,f,t,veil,opts) 化。獣は opts.beastFn、真珠は opts.pearls。
         獣の直後に L4 前景砂堤(TEX.dune)を描く(層の実順は不変)。
     D7  BAKED の関数化: mkBaked(KEMONO) を新設(種レコードは beast/kemono130.js から引く)。
         drawCast は craft 恒真化(craft 引数・drawLip 分岐・dune 描画を削除)。
     D8  ようすの写像を _setState(state,veil) に切り出し(出力同一)。
     D9  presentTo(g,W,H,mode,t) を新設。表示(素通し/05-1/05-6)の適用は水槽側に一本化。
     D10 document / matchMedia / IntersectionObserver 依存の除去(検討用ページ装置は移植対象外。
         reduced 分岐なし=常時 秒6コマ)。
   移植対象外: 素体(mkSandPlain / drawSkeleton / drawLip)・検討用カーブ(cycleVeil)・
               ガイド図面・ページ組立・トグル・presentTo ページ版。
------------------------------------------------------------------ */
(function(root){
"use strict";

/* ── D2: canvas 生成の注入口(Node検品用。kemono130.js と同型) ── */
var KJT_mkCanvas = function(){ return document.createElement('canvas'); };

/* ══════════ 逐語転記(凍結・無改変): kiseiju_130_grid_v0_1.html ══════════ */
/* ══════════ 規約(CONTENT_2D_20.html と同一) ══════════ */
const B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x,y,1,1);};
const ramp=(pal,v,x,y,d)=>{const n=pal.length,th=((B4[y&3][x&3]+0.5)/16-0.5)*(d===undefined?0.5:d);
  return pal[clamp(Math.floor((v+th)*n),0,n-1)];};
const mkTex=(w,h,fn)=>{const c=KJT_mkCanvas();c.width=w;c.height=h;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn(g,w,h);return c;};
const C8={shinkai:'#0C1424',minamo:'#16233E',gekko:'#E7ECF4',moya:'#93A0B8',
          hakko:'#8FE3CF',andon:'#E8B37E',shinju:'#EFE6D8',sango:'#E2836F'};
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return '#'+[0,1,2].map(i=>
  Math.round(A[i]+(B[i]-A[i])*t).toString(16).padStart(2,'0')).join('');};
const makeRamp=b=>[mix(b,C8.shinkai,.74),mix(b,C8.shinkai,.36),b,mix(b,C8.gekko,.30),mix(b,C8.gekko,.62)];
const S=32, FPS=6;
const wob=(f,k)=>[0,1,0,-1][f]*(k||1);
function blobC(g,cx,cy,r,c){for(let y=Math.floor(cy-r);y<=cy+r;y++)
  for(let x=Math.floor(cx-r);x<=cx+r;x++){
    if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)px(g,x,y,c);}}

/* ══════════ 逐語転記(確定・無改変): CONTENT_2D_20.html — 基本ユーティリティ ══════════ */
const C={shinkai:'#0C1424',minamo:'#16233E',gekko:'#E7ECF4',moya:'#93A0B8',hakko:'#8FE3CF',andon:'#E8B37E',shinju:'#EFE6D8',sango:'#E2836F'};
function rnd32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rgba(h,al){const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+al+')';}
const PRE={
  listening:{ray:1.00,life:1.00,warm:0.00,wave:1.00},
  full:{ray:0.78,life:0.72,warm:0.60,wave:0.58},
  sleep:{ray:0.16,life:0.26,warm:0.18,wave:0.22}
};
const LW=320,LH=240;
const PAL={
  beast:['#12302C','#26544D','#3F8377','#5FB3A0','#8FE3CF','#C9F5EA','#EFE6D8'],
  sand:['#0C1424','#16233E','#243453','#33456A','#4A5C82','#93A0B8'],
  water:['#08111F','#0D1B2E','#12263C','#183350','#1F4463','#2A5878','#3A6E8C'],
  weed:['#12302C','#1E4A40','#2E6B58','#43907A']
};
function pearl2D(g,x,y,r){
  g.fillStyle=PAL.sand[0]; g.beginPath(); g.ellipse(x+1,y+r*0.8,r*1.5,r*0.5,0,0,6.283); g.fill();
  g.fillStyle=C.shinju; g.beginPath(); g.arc(x,y,r,0,6.283); g.fill();
  g.fillStyle='#FFFEFA'; g.fillRect(Math.round(x-r*0.4),Math.round(y-r*0.5),Math.max(1,r*0.3),Math.max(1,r*0.3));
}

/* ══ 共有(authored): 内部画面と状態(参照実装601–603の再宣言) ══ */
/* D3: low/lx は init() で KJT_mkCanvas() から生成。D10: reduced 分岐なし=常時 秒6コマ */
let low=null, lx=null;
const P=Object.assign({},PRE.listening); /* ようすは各シーン描画時に PRE を代入して切替 */

/* ══════════ 逐語転記(確定・無改変): CONTENT_2D_20.html — shaft2D・表示 05-1/05-6 ══════════ */
function shaft2D(g,x,w,y0,y1,a){
  g.save(); g.globalCompositeOperation='lighter';
  const lg=g.createLinearGradient(0,y0,0,y1);
  lg.addColorStop(0,rgba(C.hakko,a*P.ray)); lg.addColorStop(1,rgba(C.hakko,0));
  g.fillStyle=lg;
  g.beginPath(); g.moveTo(x,y0); g.lineTo(x+w,y0); g.lineTo(x+w*2.6,y1); g.lineTo(x-w*0.8,y1); g.closePath(); g.fill();
  g.restore();
}

/* ══════ 表示 ══════ */
function vign(g,W,H,k){
  const r=g.createRadialGradient(W*0.5,H*0.5,H*0.28,W*0.5,H*0.5,H*0.9);
  r.addColorStop(0,'rgba(0,0,0,0)'); r.addColorStop(1,'rgba(0,0,0,'+k+')');
  g.fillStyle=r; g.fillRect(0,0,W,H);
}
function scan(g,W,H,gap,wd,al){
  g.fillStyle='rgba(0,0,0,'+al+')';
  for(let y=0;y<H;y+=gap) g.fillRect(0,y+gap*0.45,W,wd);
}
function disp_d1(g,W,H,t){
  g.fillStyle='rgba(6,10,18,.34)'; g.fillRect(0,0,W,H);
  g.imageSmoothingEnabled=false;
  g.save(); g.globalCompositeOperation='screen';
  g.globalAlpha=0.85; g.drawImage(low,0,0,W,H);
  g.globalAlpha=0.22; g.drawImage(low,-W*0.004,0,W,H);
  g.restore();
  scan(g,W,H,3,1.6,0.34);
  g.save(); g.globalAlpha=0.10;
  for(let x=0;x<W;x+=3){ g.fillStyle=C.hakko; g.fillRect(x,0,1,H); }
  g.restore();
  vign(g,W,H,0.75);
  const by=((t*0.35)%1)*H;
  const lg=g.createLinearGradient(0,by-H*0.05,0,by+H*0.05);
  lg.addColorStop(0,rgba(C.gekko,0)); lg.addColorStop(0.5,rgba(C.gekko,0.05)); lg.addColorStop(1,rgba(C.gekko,0));
  g.fillStyle=lg; g.fillRect(0,by-H*0.05,W,H*0.1);
}
function disp_d6(g,W,H,t){
  g.fillStyle='rgba(6,10,18,.36)'; g.fillRect(0,0,W,H);
  g.imageSmoothingEnabled=false;
  g.save(); g.globalCompositeOperation='screen';
  g.globalAlpha=0.62; g.drawImage(low,0,0,W,H);
  for(let i=1;i<=4;i++){
    g.globalAlpha=0.16/i;
    g.drawImage(low,i*W*0.006,0,W,H);
    g.drawImage(low,-i*W*0.004,0,W,H);
  }
  g.restore();
  scan(g,W,H,3,1.5,0.30);
  vign(g,W,H,0.72);
}
const DISPF={d1:disp_d1,d6:disp_d6};

/* ══════════ 水槽(authored)——この行から下が水槽側の新規コード ══════════ */
/* 描画色は C(8色アンカー)・PAL(規約ランプ)・mix/makeRamp(規約)由来のみ。生の色値は使わない。 */
const CONTRACT_VERSION='suisou-v0 / 便6統合 2026-08-21';
const S1=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const SURF_Y=32;

/* ── 便1確定(2026-08-21): 骨格B「ゆるい一山」× 水面帯あり。A/C・全面水中は不採用 ── */
const TANKS={
 B:{name:'ゆるい一山',
    sandY:x=>{ if(x>=178&&x<=298){const u=1-Math.abs(x-238)/60; return 196-14*S1(Math.max(0,u));} return 196; },
    walk:[[16,170]], walkY:[196], root:[200,236], perch:[238,182],
    shelf:{range:[36,114],y:194,slots:[40,54,68,82,96,110]},
    mid:{full:[24,178],surf:[44,178]},
    cast:[
      {cr:'クラゲ',    mode:'mid',   x:60,  y:86},
      {cr:'タチウオ',  mode:'mid',   x:132, y:102},
      {cr:'カニ',      mode:'ground',x:84,  sink:1},   /* 真珠だなの手前を歩く=重ね順の実証 */
      {cr:'ヒラメ',    mode:'ground',x:140, sink:1},
      {cr:'チンアナゴ',mode:'ground',x:216, sink:3, lip:1},
      {cr:'フジツボ',  mode:'ground',x:238, sink:2},   /* 便3以降は岩の上面に接地 */
      {cr:'チョウチンアンコウ',mode:'mid',x:288,y:146}   /* 便5: 接点④(灯)の検証配役 */
    ]}
};
for(const k in TANKS){const T=TANKS[k]; T.Y0=new Int16Array(LW);
  for(let x=0;x<LW;x++)T.Y0[x]=Math.round(T.sandY(x));}

/* ── 便2確定(2026-08-21): 光条・塵の固定シード台帳(系列非保持: 位置・位相・速度は
   rnd32 定数シード由来。等間隔の「拍」を持たない——光条3本は異速・異位相、塵は位相独立) ── */
const SHAFTS=[
 {x:56, w:20, a:0.11, sp:0.190, ph:0.0, amp:4},
 {x:146,w:30, a:0.14, sp:0.147, ph:2.1, amp:5},
 {x:245,w:16, a:0.09, sp:0.233, ph:4.4, amp:3}
];
const DUST_N=40;
const gDust=rnd32(1103); /* rnd32は生成器ファクトリ(CONTENT_2D_20の用法)。定数シードで順に引く */
const DUST=[...Array(DUST_N)].map(()=>({
  x0:Math.round(gDust()*(LW-8))+4,
  y0:44+Math.round(gDust()*130),
  ph:gDust()*6.283,
  sp:0.05+gDust()*0.11,
  amp:2+gDust()*5,
  br:gDust()
}));
function dustPos(i,t){ const d=DUST[i];
  return [Math.round(d.x0+Math.sin(t*d.sp+d.ph)*d.amp),
          Math.round(d.y0+Math.sin(t*d.sp*0.7+d.ph*1.7)*1.5)]; }

/* ── 便4: 泡の台帳(環境由来のみ。マイク・音素統計とは結線しない)
   源は造作に紐づく4口: 岩のきわ・砂堤の裾・平地の割れ目・右裾。
   全12粒が相異なる周期D・位相・揺れ角速度ωを持つ——共通の「拍」を持たない。 ── */
const BUB_SRC=[{x:231},{x:206},{x:120},{x:286}];
const BUB_N=12;
const gBub=rnd32(2221); /* 定数シード生成器(2203は周期比1.0054の準同周期ペアをC検査が検出したため変更) */
const BUB=[...Array(BUB_N)].map((_,j)=>{ const sxx=BUB_SRC[j%4].x;
  const x0=sxx+Math.round((gBub()-0.5)*6);
  return { x0, y0:TANKS.B.Y0[x0]+1,
    D:5.5+gBub()*6.0,
    ph:gBub()*11.0,
    w:0.8+gBub()*1.6,
    om:2.1+gBub()*2.6,
    big:gBub()>0.8 };});
function bubPos(j,t){ const b=BUB[j];
  const p=((t+b.ph)%b.D)/b.D;
  return [ Math.round(b.x0+Math.sin(p*b.om*6.283+b.ph)*b.w),
           Math.round(b.y0+(SURF_Y+2-b.y0)*p), p ]; }

/* ── 便3: 砂の造作の台帳(静的・固定シード。粒と砂紋は不等間隔——拍を持たない) ── */
const ROCK={cx:238,seatY:182,topY:177,hw:8};   /* 固着の足場の岩。据え(238,182)=契約アンカー不変、上面y=177 */
const BED ={x0:34,x1:116,rows:4};              /* 真珠の白砂床。踏み面y=196の平坦契約は不変(色と質感のみ) */
const DUNE={x0:198,x1:232,hMax:4};             /* L4 前景砂堤=生え際の共有裾(視覚のみ。歩行判定は踏み面契約) */
function duneH(x){ if(x<DUNE.x0||x>DUNE.x1)return 0;
  const e=S1(Math.min((x-DUNE.x0)/10,1))*S1(Math.min((DUNE.x1-x)/10,1));
  return Math.round(DUNE.hMax*e); }
const gGr=rnd32(3301); /* 定数シード生成器 */
const GRAINS=(()=>{const a=[];for(let i=0;i<90;i++){
  const x=Math.round(gGr()*(LW-2))+1;
  const y0=TANKS.B.Y0[x];
  const span=Math.max(1,LH-9-(y0+2));
  const y=y0+2+Math.round(gGr()*span);
  const k=gGr();
  a.push({x,y,c:(y-y0)<9?4:(k<0.5?3:0)});      /* PAL.sand の段: 浅は明粒、深は中/暗粒 */
 } return a;})();
const RIPPLES=[ {x:36,d:5,len:12},{x:74,d:8,len:9},{x:118,d:6,len:13},
                {x:152,d:9,len:8},{x:300,d:5,len:9},{x:306,d:10,len:11} ];

/* ── D7: 凍結スプライトの焼き付けの関数化(参照実装744–754の即時構築に代える)。
      idle/sleep 各4コマ・無改変描画と idle f0 の外接計測。走査は参照実装747–753と同一。
      種レコードは beast/kemono130.js(KEMONO.ROWS)から引く=重複転記はしない(発注§6f) ── */
const BAKED={};
function mkBaked(KEMONO){
  const all=KEMONO.ROWS.flat(), cast=TANKS.B.cast;
  let found=0;
  cast.forEach(c=>{
    const B=all.find(b=>b.cr===c.cr);
    if(!B) throw new Error('mkBaked: 種レコードが見つからない cr='+c.cr);
    found++;
    const fr={ idle:[0,1,2,3].map(f=>mkTex(S,S,g=>KEMONO.drawBeast(g,B,'idle',f))),
               sleep:[0,1,2,3].map(f=>mkTex(S,S,g=>KEMONO.drawBeast(g,B,'sleep',f))) };
    const d=fr.idle[0].getContext('2d').getImageData(0,0,S,S).data;
    let top=S,bot=-1,left=S,right=-1;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){ if(d[(y*S+x)*4+3]>0){
      if(y<top)top=y; if(y>bot)bot=y; if(x<left)left=x; if(x>right)right=x; }}
    BAKED[B.cr]={B,fr,m:{top,bot,left,right}};
  });
  if(found!==cast.length) throw new Error('mkBaked: 種レコードが揃わない '+found+'/'+cast.length);
  return BAKED;
}

function castPos(T,c,craft){
  const m=BAKED[c.cr].m;
  if(c.mode==='mid') return [c.x-16, c.y-Math.round((m.top+m.bot)/2)];
  if(craft && c.cr==='フジツボ') return [c.x-16, ROCK.topY-m.bot];  /* 岩の上面に接地 */
  const gy=T.Y0[c.x]; return [c.x-16, gy-m.bot-1+(c.sink||0)];
}

/* ── 事前レンダ(静的テクスチャ) ── */
const B4v=(x,y)=>(B4[y&3][x&3]+0.5)/16;
function mkWaterII(){ return mkTex(LW,LH,g=>{      /* 便2確定: 水は II 粒立ちのみ(Iは不採用) */
  g.fillStyle=C.shinkai; g.fillRect(0,0,LW,SURF_Y);
  for(let y=SURF_Y;y<LH;y++){ const u=(y-SURF_Y)/(LH-SURF_Y), v=(1-u)*3;
    const i=Math.floor(v), fr=v-i;
    for(let x=0;x<LW;x++){
      g.fillStyle=PAL.water[Math.min(3, fr>B4v(x,y)? i+1: i)];
      g.fillRect(x,y,1,1); } }
});}
function mkSandCraft(T){ return mkTex(LW,LH,g=>{   /* 便3の造作 */
  for(let x=0;x<LW;x++){ const y0=T.Y0[x];
    /* 白砂床の横フェード */
    const eb=(x>=BED.x0&&x<=BED.x1)? S1(Math.min((x-BED.x0)/6,1))*S1(Math.min((BED.x1-x)/6,1)) : 0;
    const bed=eb>B4v(x,7);
    px(g,x,y0,  bed?PAL.sand[5]:PAL.sand[4]);
    px(g,x,y0+1,bed?(B4v(x,y0+1)<0.5?PAL.sand[5]:PAL.sand[4]):PAL.sand[3]);
    if(bed){ px(g,x,y0+2,B4v(x,y0+2)<0.5?PAL.sand[4]:PAL.sand[3]);
             px(g,x,y0+3,PAL.sand[3]); }
    const yb=y0+(bed?4:2);
    for(let y=yb;y<LH-6;y++){ const v=(y-y0-2)/Math.max(1,(LH-6)-(y0+2));
      let col=PAL.sand[2];
      if(v>=0.5&&v<0.8) col=((v-0.5)/0.3)>B4v(x,y)?PAL.sand[1]:PAL.sand[2];
      else if(v>=0.8) col=PAL.sand[1];
      g.fillStyle=col; g.fillRect(x,y,1,1); }
  }
  g.fillStyle=PAL.sand[1]; g.fillRect(0,LH-6,LW,6);
  /* 固着の足場の岩(L2=獣の奥) */
  const R=makeRamp(mix(C.minamo,C.moya,0.45));
  for(let y=ROCK.topY;y<=ROCK.seatY+2;y++){
    const tt=(y-ROCK.topY)/(ROCK.seatY+2-ROCK.topY);
    const hw=Math.round(ROCK.hw*(0.55+0.45*S1(tt)));
    for(let xx=ROCK.cx-hw;xx<=ROCK.cx+hw;xx++){
      let col=R[2];
      if(y===ROCK.topY) col=R[4];
      else if(xx<=ROCK.cx-hw+1) col=R[3];
      else if(xx>=ROCK.cx+hw-1||y>ROCK.seatY) col=R[1];
      else if(B4v(xx,y)<0.22) col=R[1];
      px(g,xx,y,col); } }
  /* 粒(固定シード90) */
  for(const gr of GRAINS){
    if(gr.x>=ROCK.cx-ROCK.hw-1&&gr.x<=ROCK.cx+ROCK.hw+1&&gr.y<=ROCK.seatY+2) continue;
    px(g,gr.x,gr.y,PAL.sand[gr.c]); }
  /* 砂紋(不等間隔・軽い垂れ) */
  for(const r of RIPPLES){ for(let i=0;i<r.len;i++){ const xx=r.x+i;
    const sag=(i>r.len*0.3&&i<r.len*0.7)?1:0;
    const yy=T.Y0[xx]+r.d+sag;
    px(g,xx,yy,PAL.sand[3]); px(g,xx,yy+1,PAL.sand[1]); } }
});}
function mkDune(T){ return mkTex(LW,LH,g=>{        /* L4 前景砂堤(透明地・獣の手前) */
  for(let x=DUNE.x0;x<=DUNE.x1;x++){ const h=duneH(x); if(h<1)continue;
    const y0=T.Y0[x], top=y0-h;
    for(let y=top;y<=y0+4;y++){
      let col=PAL.sand[3];
      if(y===top&&h>=2) col=PAL.sand[4];
      else if(B4v(x,y)<0.35) col=PAL.sand[2];
      px(g,x,y,col); } }
});}
function mkWaterN(){ return mkTex(LW,LH,g=>{   /* 便5: 夜の水(water[1]→[0]の静的ディザ) */
  g.fillStyle=C.shinkai; g.fillRect(0,0,LW,SURF_Y);
  for(let y=SURF_Y;y<LH;y++){ const u=(y-SURF_Y)/(LH-SURF_Y), v=(1-u)*1;
    const i=Math.floor(v), fr=v-i;
    for(let x=0;x<LW;x++){
      g.fillStyle=PAL.water[Math.min(1, fr>B4v(x,y)? i+1: i)];
      g.fillRect(x,y,1,1); } }
});}

/* ── D3: 事前レンダの遅延構築(参照実装837–840の即時構築に代える。
      ファクトリ注入後に構築するため。sandPlain=素体は移植対象外) ── */
const TEX={};
function init(){
  if(TEX.water) return;
  low=KJT_mkCanvas(); low.width=LW; low.height=LH;
  lx=low.getContext('2d'); lx.imageSmoothingEnabled=false;
  TEX.water=mkWaterII();
  TEX.waterN=mkWaterN();
  TEX.sandCraft=mkSandCraft(TANKS.B);
  TEX.dune=mkDune(TANKS.B);
}

/* ── 動的レイヤー ── */
function drawSurface(t){
  for(let x=0;x<LW;x+=2){
    const yy=Math.round(SURF_Y+Math.sin(x*0.14+t*1.2)*1.2*P.wave);
    lx.fillStyle=rgba(C.shinju,0.55); lx.fillRect(x,yy,2,1);
    if((x&6)===0){ lx.fillStyle=rgba(C.gekko,0.16); lx.fillRect(x,yy+2,2,1); }
  }
}
function drawShafts(t){ for(const s of SHAFTS){
  const sway=Math.sin(t*s.sp+s.ph)*s.amp*P.wave;
  shaft2D(lx, s.x+sway, s.w, SURF_Y+1, 198, s.a); } }
function drawCaustics(T,t){
  const a=0.10+0.22*P.ray; if(P.ray<0.05)return;
  for(let x=0;x<LW;x++){ const v=Math.sin(x*0.113+t*0.62)+Math.sin(x*0.0527-t*0.38+2.7);
    if(v>1.15){ const y0=T.Y0[x];
      lx.fillStyle=rgba(C.gekko,a*(v>1.6?1:0.55)); lx.fillRect(x,y0,1,1);
      if(v>1.6){ lx.fillStyle=rgba(C.gekko,a*0.35); lx.fillRect(x,y0+1,1,1); } } }
}
function drawDust(t){ const n=Math.round(DUST_N*P.life);
  for(let i=0;i<n;i++){ const [x,y]=dustPos(i,t), d=DUST[i];
    lx.fillStyle = d.br>0.82 ? rgba(C.gekko,0.20+0.10*P.life) : rgba(C.moya,0.12+0.08*P.life);
    lx.fillRect(x,y,1,1); } }
function drawBubbles(t){ /* L5 泡。数は wave 連動(12/7/3)。純関数・履歴なし */
  const n=Math.round(BUB_N*P.wave);
  for(let j=0;j<n;j++){ const [x,y,p]=bubPos(j,t);
    const a=(p<0.06? p/0.06 : (p>0.9? (1-p)/0.1 : 1));
    lx.fillStyle=rgba(C.gekko,0.38*a);
    if(BUB[j].big) lx.fillRect(x,y,2,2); else lx.fillRect(x,y,1,1); } }
function drawWarm(){ if(P.warm<=0.01)return;
  const rg=lx.createRadialGradient(LW+10,4,10,LW+10,4,215);
  rg.addColorStop(0,rgba(C.andon,0.14*P.warm)); rg.addColorStop(1,rgba(C.andon,0));
  lx.fillStyle=rg; lx.fillRect(90,0,LW-90,150); }
/* ── D4: 真珠の動的化(統合発注 追補3)。mkSandCraft の焼き込み(参照実装818行)を
      この関数に移す。slots[0..n−1] の左詰め・pearl2D r=3・中心y=稜線−2(便6契約) ── */
function drawPearls(n){ const T=TANKS.B; n=clamp(n|0,0,6); for(let i=0;i<n;i++){ const sx=T.shelf.slots[i]; pearl2D(lx,sx,T.Y0[sx]-2,3); } }
function drawCast(T,state,f){   /* D7: craft 恒真化 */
  const key=(state==='sleep')?'sleep':'idle';
  for(const c of T.cast){ const p=castPos(T,c,true); lx.drawImage(BAKED[c.cr].fr[key][f],p[0],p[1]); }
}

/* ── D8: ようすの写像の抽出(出力同一)。drawDressed 冒頭の代入を関数化し、
      実効値(ray′等)を実経路で検査できるようにする ── */
function _setState(state,veil){
  Object.assign(P,PRE[state]);
  if(veil>0){ /* 暗さの大半はパラメータ減光(L0/L1)で作る */
    P.ray *=(1-0.85*veil);
    P.wave*=(1-0.50*veil);
    P.life*=(1-0.55*veil);
    P.warm*=(1-0.35*veil);
  }
  return {ray:P.ray,life:P.life,warm:P.warm,wave:P.wave};
}

/* ── シーン描画 ── */
function drawDressed(state,f,t,veil,opts){ /* 便2水と光+便3砂+便4泡塵+便5とばり */
  if(!TEX.water) init();  /* D3: 未初期化なら遅延構築 */
  _setState(state,veil);  /* D8: 写像は参照実装897–903と同一 */
  const T=TANKS.B;
  lx.drawImage(TEX.water,0,0);
  if(veil>0){ lx.globalAlpha=veil; lx.drawImage(TEX.waterN,0,0); lx.globalAlpha=1; } /* L0昼夜クロスフェード */
  drawShafts(t);
  lx.drawImage(TEX.sandCraft,0,0);
  drawPearls(opts&&opts.pearls||0);  /* D4/D6: 真珠は L2(sandCraft の直後) */
  drawCaustics(T,t);
  drawSurface(t);
  if(opts&&opts.beastFn)opts.beastFn(lx,state,f,t);  /* D6: 獣スロット */
  lx.drawImage(TEX.dune,0,0);  /* D6: L4 前景砂堤。獣の直後=層の実順は不変 */
  drawDust(t);
  drawBubbles(t);  /* D5: BUBON ガード除去 */
  if(veil>0){ lx.fillStyle=rgba(C.shinkai,0.34*veil); lx.fillRect(0,0,LW,LH); } /* L6上掛け α上限0.34 */
  drawWarm(); /* 行灯はとばりの上(部屋の灯)——但し書き②改訂 */
}

/* ── D9: 表示の適用(素通し / 05-1 / 05-6)。参照実装995–1001を引数化して新設。
      規約値・呼び出しは逐語のまま ── */
function presentTo(g,W,H,mode,t){
  if(!TEX.water) init();  /* D3: 未初期化なら遅延構築 */
  if(mode==='raw'){ g.imageSmoothingEnabled=false;
    g.fillStyle='#04070D'; /* 規約値: kiseiju_130_grid present() の下地色 */
    g.fillRect(0,0,W,H); g.drawImage(low,0,0,W,H); return; }
  DISPF[mode](g,W,H,t);
}

/* ── D1: エクスポート(rnd32 と low はテスト専用の公開) ── */
var API={
  CONTRACT_VERSION:CONTRACT_VERSION, LW:LW, LH:LH, SURF_Y:SURF_Y, S1:S1,
  TANKS:TANKS, SHAFTS:SHAFTS, DUST:DUST, BUB:BUB, GRAINS:GRAINS,
  ROCK:ROCK, BED:BED, DUNE:DUNE, duneH:duneH, RIPPLES:RIPPLES,
  dustPos:dustPos, bubPos:bubPos, castPos:castPos,
  mkBaked:mkBaked, drawCast:drawCast, drawPearls:drawPearls,
  drawDressed:drawDressed, presentTo:presentTo, _setState:_setState,
  init:init, setCanvasFactory:function(fn){KJT_mkCanvas=fn;},
  rnd32:rnd32,
  get low(){ return low; }
};
root.KISEIJU_TANK=API;
})(typeof window!=="undefined"?window:globalThis);
