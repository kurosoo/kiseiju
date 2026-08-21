/* ------------------------------------------------------------------
   寄声獣 — 獣130体スプライト(自動生成。手で編集しないこと)
   生成: scripts 相当の抽出(port_kemono130.py)による参照実装からの機械移植
   生成元: kiseiju_130_grid_v0_1.html(2026-08-06 全10便完了・130/130凍結)
           sha256先頭16桁 = 9d26d84ea45ab76c
   凍結: 130体のピクセル出力は凍結。変更は企画スレッドの差し戻し手続きのみ
        (HACCHUSHO_kemono130_260806 §4)。検品は tests/kemono130_test.js。
   参照実装からの変更点(すべて出力同一の範囲):
     1. IIFE で包み window.KISEIJU_KEMONO に公開(既存 drawBeast との衝突回避)
     2. mkTex の canvas 生成を KJ130_mkCanvas() 経由に(Node検品用の注入口)
     3. 族行の合成(参照実装2383-2439)を DOM 無しの ROWS 配列として再構成
     4. 末尾にエクスポートとテスト用フック _wrapFace を追加
   ページUI(全体図・セル・IntersectionObserver・フィルタバー)は発注書§3により移植対象外。
------------------------------------------------------------------ */
(function(root){
var KJ130_mkCanvas = function(){ return document.createElement('canvas'); };

/* ══════════ 規約(CONTENT_2D_20.html と同一) ══════════ */
const B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x,y,1,1);};
const ramp=(pal,v,x,y,d)=>{const n=pal.length,th=((B4[y&3][x&3]+0.5)/16-0.5)*(d===undefined?0.5:d);
  return pal[clamp(Math.floor((v+th)*n),0,n-1)];};
const mkTex=(w,h,fn)=>{const c=KJ130_mkCanvas();c.width=w;c.height=h;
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

/* ══════════ 族キット(共有部品) ══════════ */
const ell=(x,y,cx,cy,rx,ry,q)=>{const nx=(x-cx)/(rx*q),ny=(y-cy)/(ry/q);return nx*nx+ny*ny<=1;};
const circ=(x,y,cx,cy,r,q)=>{const nx=(x-cx)/(r*q),ny=(y-cy)*q/r;return nx*nx+ny*ny<=1;};
const seg=(x,y,x1,y1,x2,y2,w)=>{const dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1;
  let t=((x-x1)*dx+(y-y1)*dy)/L;t=clamp(t,0,1);
  const ex=x1+t*dx-x,ey=y1+t*dy-y;return ex*ex+ey*ey<=w*w;};
const K_ashi=(g,P,cx,y0)=>{px(g,cx-6,y0,P[1]);px(g,cx-4,y0+1,P[1]);
  px(g,cx+4,y0+1,P[1]);px(g,cx+6,y0,P[1]);};
const K_ogi=(x,y,cx,yt,q)=>y>=yt&&y<=yt+2.5&&Math.abs(x-cx)<=(2+(y-yt)*1.5)*q;
const K_eel=(x,y,q,x0,yt,yb,ph,amp,wf)=>{if(y<yt||y>yb)return false;
  const c=x0+(q-1)*amp*Math.sin((y-yt)*ph);return Math.abs(x-c)<=wf(y);};

/* ══════════ 承認済み13体 — v2/v3から逐語転記(変更不可・表示のみ) ══════════ */
const FROZEN=[
 /* 001 カニ(v2) */
 {fi:0,ai:0,apv:1,sato:1,en:'硬い甲、はさみの打音',
  id:'gotsu',n:'ゴツ族',cr:'カニ',sys:'破裂系',col:C8.sango,col2:C8.shinju,
  cx:16,cy:18,rx:10,ry:6,fy:9,es:'stalk',
  d:'ひらたい甲と、大きな両はさみ。目は柄の先にある。はさみの先だけ白い。',
  mask:(x,y,q)=>{const nx=(x-16)/(10*q),ny=(y-18)/(6/q);
    if(nx*nx+ny*ny<=1)return true;
    if([[11,12.4],[16,11.6],[21,12.4]].some(([bx,by])=>
      (x-bx)*(x-bx)+(y-by)*(y-by)<=1.7))return true;
    const l=((x-3.8)/(3.6*q))**2+((y-15)*q/3.6)**2;
    const r=((x-28.2)/(3.6*q))**2+((y-15)*q/3.6)**2;
    return l<=1||r<=1;},
  deco:(g,B,P,f,P2)=>{
    [[2,13],[3,12],[1,14],[29,12],[30,13],[31,14]].forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,3,11,P[0]);px(g,28,11,P[0]);
    [[13,17],[17,19],[20,16]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,10,24,P[1]);px(g,12,25,P[1]);px(g,20,25,P[1]);px(g,22,24,P[1]);}},

 /* 015 ホタテ(v2) */
 {fi:1,ai:1,apv:1,sato:1,en:'殻を打ち合わせて泳ぐ',
  id:'chidi',n:'チヂ族',cr:'ホタテ',sys:'破擦系',col:C8.shinju,col2:C8.sango,
  cx:16,cy:16,rx:11,ry:8,fy:22,es:'mantle',nm:1,
  mant:[[11,22],[14,21],[18,21],[20,22]],
  d:'クリーム色の殻に、赤い放射のすじ。殻のすき間に、外套の小さな目がならぶ。',
  mask:(x,y,q)=>{const dx=x-16,dy=25.5-y;
    if(y<=24&&dy>0&&Math.abs(dx)<=10.5){
      const r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
      if(a>0.66&&a<2.48&&r<=(15+1.6*Math.sin(a*7))*q&&r>=2)return true;}
    return ((x-16)/4.2)**2+((y-25.8)/1.5)**2<=1;},
  deco:(g,B,P,f,P2)=>{
    [0.85,1.21,1.57,1.93,2.29].forEach(a=>{for(let rr=5;rr<=13;rr+=2){
      px(g,Math.round(16+Math.cos(a)*rr),Math.round(25.5-Math.sin(a)*rr),P2[2]);}});
    px(g,10,24,P[1]);px(g,22,24,P[1]);
    [[12,23],[14,22],[16,22],[18,22],[19,23]].forEach(([x,y])=>px(g,x,y,P[0]));}},

 /* 031 メンダコ(v2・Clawd風・承認済み不変) */
 {fi:2,ai:4,apv:1,sato:1,en:'耳びれの羽ばたき',
  id:'bururu',n:'ブルル族',cr:'メンダコ',sys:'ふるえ・はじき系',col:C8.sango,
  cx:16,cy:16,rx:9,ry:8,fy:12,es:'tall',eh:3,
  d:'まるい屋根に、みじかい脚の房。ふるえる耳びれ。',
  mask:(x,y,q)=>{
    const l=((x-8.5)/(2.9*q))**2+((y-6.5)*q/3.2)**2;
    const r=((x-23.5)/(2.9*q))**2+((y-6.5)*q/3.2)**2;
    if(l<=1||r<=1)return true;
    const hw=9.5*q;
    if(Math.abs(x-16)>hw)return false;
    if(y<13){const dx=(x-16)/hw,dy=(13-y)/(6/q);return dx*dx+dy*dy<=1;}
    if(y<=21)return true;
    if(y<=23.4)return [[7,9.5],[11.8,14.3],[17.7,20.2],[22.5,25]]
      .some(([a,b])=>x>=a&&x<=b);
    return false;},
  deco:(g,B,P,f)=>{const o=wob(f);
    px(g,8,5+o,P[1]);px(g,24,5-o,P[1]);
    px(g,12,18,P[3]);px(g,20,18,P[3]);}},

 /* 042 テッポウエビ(v2 / eg:1=等価調整・描画同一) */
 {fi:3,ai:2,apv:1,sato:1,en:'海で最大級の「カチッ」',
  id:'kachi',n:'カチ族',cr:'テッポウエビ',sys:'気流特殊系',col:C8.andon,col2:C8.sango,
  cx:16,cy:16,rx:6,ry:7,fy:9,es:'dots',eg:1,
  d:'小柄で、赤い帯をまく。目は小さな点。片方のはさみが、すこし大きい。',
  mask:(x,y,q)=>{const nx=(x-16)/(5.5*q),ny=(y-16.5)/(6.5/q);
    if(nx*nx+ny*ny<=1)return true;
    if(y>=21.5&&y<=23.5&&Math.abs(x-16)<=2+(y-21.5)*1.5)return true;
    const l=((x-10)/(2.4*q))**2+((y-10.5)*q/2.4)**2;
    const r=((x-22)/(3.0*q))**2+((y-10)*q/3.0)**2;
    return l<=1||r<=1;},
  deco:(g,B,P,f,P2)=>{
    px(g,13,6,P[2]);px(g,12,5,P[2]);px(g,11,4,P[4]);
    px(g,19,6,P[2]);px(g,20,5,P[2]);px(g,21,4,P[4]);
    [15,18].forEach(yy=>{const h=5.5*Math.sqrt(Math.max(0,1-((yy-16.5)/6.5)**2));
      for(let x=Math.ceil(16-h);x<=16+h;x++)px(g,x,yy,P2[2]);});
    px(g,23,8,P[4]);}},

 /* 059 ヒラメ(v3) */
 {fi:4,ai:3,apv:1,en:'目が片側へ寄る',
  id:'a_hirame',n:'もにょ族',cr:'ヒラメ',sys:'側面音の相',col:C8.andon,col2:C8.moya,
  cx:16,cy:19,rx:12,ry:5,fy:15,es:'bothleft',eyesL:[[7,16],[11,15]],mx:6,
  d:'目が片側へ寄った魚。側面音の卓で、この姿になる。',
  mask:(x,y,q)=>{const nx=(x-16)/(12*q),ny=(y-19)/(4.6/q);
    return nx*nx+ny*ny<=1;},
  deco:(g,B,P,f,P2)=>{
    [[12,18],[17,20],[21,18],[24,19],[15,21]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[6,15],[10,14],[14,14],[19,15],[23,16],[26,17],[9,23],[14,24],[19,24],[24,22]]
      .forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,28,19,P[3]);}},

 /* 062 フグ(v2) */
 {fi:4,ai:6,apv:1,sato:1,en:'口を閉じてまるく共鳴',
  id:'monyo',n:'もにょ族',cr:'フグ',sys:'鼻系',col:C8.andon,col2:C8.shinju,
  cx:16,cy:15,rx:11,ry:11,fy:11,es:'std',
  d:'いちばん大きくてまんまる。背は行灯色、おなかは白。背には斑がある。',
  mask:(x,y,q)=>{const nx=(x-16)/(11*q),ny=(y-15)/(11/q);return nx*nx+ny*ny<=1;},
  deco:(g,B,P,f,P2)=>{
    for(let y=19;y<=25;y++){const h=11*Math.sqrt(Math.max(0,1-((y-15)/11)**2))-1;
      for(let x=Math.ceil(16-h);x<=16+h;x++)px(g,x,y,((x+y)&1)?P2[2]:P2[3]);}
    [[11,9],[16,7],[21,9],[13,12],[19,12]].forEach(([x,y])=>px(g,x,y,P[0]));
    const o=wob(f);
    px(g,4,15+o,P[2]);px(g,3,16+o,P[3]);
    px(g,28,15-o,P[2]);px(g,29,16-o,P[3]);
    px(g,10,17,C8.sango);px(g,22,17,C8.sango);}},

 /* 063 タツノオトシゴ(v3) */
 {fi:4,ai:7,apv:1,en:'静かに立ち、尾を巻く',
  id:'a_tatsu',n:'もにょ族',cr:'タツノオトシゴ',sys:'微音・韻律の相',col:C8.gekko,col2:C8.moya,
  cx:16,cy:14,rx:4,ry:8,fy:9,eg:1,es:'std',
  d:'静かな卓で、この姿になる。冠と、まるまった尾。',
  mask:(x,y,q)=>{const h=((x-16)/(3.4*q))**2+((y-9)/(3.2/q))**2;
    if(h<=1)return true;
    if(y>10&&y<=20){const w=(3.4-(y-10)*0.14)*q;
      if(Math.abs(x-16)<=w)return true;}
    const dx=x-16.5,dy=y-22.5,r=Math.hypot(dx,dy);
    if(r<=3.2&&r>=1.6&&!(dx<0&&Math.abs(dy)<1.2))return true;
    return false;},
  deco:(g,B,P,f,P2)=>{
    px(g,14,5,P[3]);px(g,16,4,P[3]);px(g,18,5,P[3]);
    [12,14,16,18].forEach(y=>{px(g,14,y,P2[2]);px(g,18,y,P2[2]);});
    px(g,16,14,P[4]);}},

 /* 068 マンボウ(v3) */
 {fi:4,ai:12,apv:1,dn:'マンボウ',en:'大きく静かに漂う月',
  id:'a_manbou',n:'もにょ族',cr:'マンボウ(推奨)',sys:'均衡の相(13枠目)',col:C8.moya,col2:C8.gekko,
  cx:15,cy:15,rx:9,ry:9,fy:12,eg:2,es:'std',
  d:'偏りのない食卓で、この姿になる。大きく、しずかに漂う月。',
  mask:(x,y,q)=>{const nx=(x-15)/(8.6*q),ny=(y-15)/(8.6/q);
    if(nx*nx+ny*ny<=1&&x<=22.5)return true;
    if(x>22.5&&x<=24.5&&y>=9&&y<=21)
      return Math.sin((y-9)*1.05)>-0.2;
    if(Math.abs(x-17)<=1.2&&y>=3.5&&y<=7)return true;
    if(Math.abs(x-17)<=1.2&&y>=23&&y<=26.5)return true;
    return false;},
  deco:(g,B,P,f,P2)=>{
    for(let y=17;y<=23;y++){const h=8.6*Math.sqrt(Math.max(0,1-((y-15)/8.6)**2))-1;
      for(let x=Math.ceil(15-h);x<=Math.min(15+h,22);x++)px(g,x,y,((x+y)&1)?P2[2]:P2[3]);}
    px(g,17,4,P[3]);px(g,17,26,P[3]);
    [[10,10],[14,8],[19,11]].forEach(([x,y])=>px(g,x,y,P[1]));
    [23,24].forEach(x=>px(g,x,15,P[1]));}},

 /* 071 チンアナゴ(v2) */
 {fi:5,ai:5,apv:1,sato:1,en:'流れに揺れ続ける',
  id:'sarari',n:'さらり族',cr:'チンアナゴ',sys:'摩擦系',col:C8.moya,
  cx:16,cy:15,rx:5,ry:11,fy:8,eg:1,es:'std',
  d:'砂からのびる一本。流れにゆれる。',
  mask:(x,y,q)=>{if(y<4||y>27)return false;
    const c=16+(q-1)*26*Math.sin((y-4)*0.30);
    let w;
    if(y<8){const k=clamp((y-3.2)/4.8,0,1);w=5.0*Math.sin(k*1.5708);}
    else w=4.9-Math.min(2.6,(y-8)*0.14);
    return Math.abs(x-c)<=w;},
  deco:(g,B,P,f)=>{const sw=(B.q-1)*26;
    [13,19].forEach(y=>{const c=Math.round(16+sw*Math.sin((y-4)*0.30));
      px(g,c-1,y,P[0]);px(g,c,y,P[0]);});}},

 /* 088 ミズクラゲ(v2「クラゲ」) */
 {fi:6,ai:9,apv:1,sato:1,dn:'ミズクラゲ',en:'ひらいた鐘、透けて光る',
  id:'aon',n:'あおん族',cr:'クラゲ',sys:'母音系',col:C8.hakko,
  cx:16,cy:13,rx:9,ry:8,fy:12,es:'core',nm:1,
  d:'ひらいた鐘。目はなく、芯の光がまたたいて応える。',
  mask:(x,y,q)=>{const nx=(x-16)/(9.5*q);if(Math.abs(nx)>1)return false;
    const top=13-(8/q)*Math.sqrt(Math.max(0,1-nx*nx));
    const bot=19.5+1.3*Math.sin((x-6)*0.6);
    return y>=top&&y<=bot;},
  deco:(g,B,P,f)=>{[-5,0,5].forEach((dx,i)=>{
    for(let k=0;k<3;k++){const xx=16+dx+Math.round(Math.sin((k+f+i*2)*0.9)*1.2);
      px(g,xx,21+k,k===2?P[4]:P[2]);}});}},

 /* 100 マンタ(v2「エイ」) */
 {fi:7,ai:8,apv:1,sato:1,dn:'マンタ',en:'なめらかな滑空',
  id:'yurari',n:'ゆらり族',cr:'エイ',sys:'接近・流音系',col:C8.moya,col2:C8.shinju,
  cx:16,cy:14,rx:13,ry:6,fy:11,eg:3,es:'slit',
  d:'靄色のひろい背に、発光の斑。翼の端だけ白い。目は細いすじ。',
  mask:(x,y,q)=>{const nx=(x-16)/13;if(Math.abs(nx)>1)return false;
    const yc=14-(q-1)*22*nx*nx;
    const hw=6.2*(1-0.62*nx*nx);
    return Math.abs(y-yc)<=hw;},
  deco:(g,B,P,f,P2)=>{
    px(g,16,20,P[2]);px(g,16,21,P[2]);px(g,16,22,P[3]);px(g,16,23,P2[3]);
    [[10,13],[22,13],[16,9],[13,16],[19,16],[7,14],[25,14]].forEach(([x,y])=>px(g,x,y,C8.hakko));
    [[4,14],[28,14],[8,17],[24,17]].forEach(([x,y])=>px(g,x,y,P2[3]));}},

 /* 115 チョウチンアンコウ(v2) */
 {fi:8,ai:10,apv:1,sato:1,en:'暗い体、提灯だけが灯る',
  id:'hoo',n:'ほお族',cr:'チョウチンアンコウ',sys:'喉音系',col:C8.minamo,
  cx:16,cy:17,rx:9,ry:9,fy:15,es:'glow',
  d:'くらい体。提灯だけが、またたく。',
  mask:(x,y,q)=>{const nx=(x-16)/(8.8*q),ny=(y-17.5)/(8.8/q);return nx*nx+ny*ny<=1;},
  deco:(g,B,P,f)=>{px(g,16,9,P[1]);px(g,16,8,P[1]);px(g,15,7,P[1]);px(g,14,6,P[1]);
    const c=f%2?C8.hakko:C8.shinju;
    px(g,12,5,c);px(g,13,5,c);px(g,12,4,c);px(g,13,4,c);
    if(f%2)px(g,11,3,C8.gekko);}},

 /* 025 オウムガイ(v3) */
 {fi:1,ai:11,apv:1,en:'生きた化石、渦の殻',
  id:'a_oumu',n:'チヂ族',cr:'オウムガイ',sys:'希少音の相',col:C8.shinju,col2:C8.sango,
  cx:16,cy:14,rx:8,ry:8,fy:15,eg:3,es:'dots',
  d:'希少音の卓で、この姿になる。渦の殻と、炎のしま。',
  mask:(x,y,q)=>{const nx=(x-16)/(8.4*q),ny=(y-13)/(8/q);
    if(nx*nx+ny*ny<=1)return true;
    if(y>19.5&&y<=23)return [11,13.5,16,18.5,21].some(ax=>Math.abs(x-ax)<0.8);
    return false;},
  deco:(g,B,P,f,P2)=>{
    [[12,7,-1],[16,6,0],[20,7,1],[9,10,-1],[23,10,1]].forEach(([x,y,k])=>{
      px(g,x,y,P2[2]);px(g,x+k,y+1,P2[2]);px(g,x+k,y+2,P2[2]);});
    for(let a=0;a<10;a++){const t=a/10*4.2+1.6,r=1.5+a*0.42;
      px(g,Math.round(16+Math.cos(t)*r),Math.round(13+Math.sin(t)*r),P[1]);}
    [11,13.5,16,18.5,21].forEach(ax=>px(g,Math.round(ax),23,P[3]));}}
];

/* ══════════ 第1便: ゴツ族の新規12体(002〜013) ══════════ */
const GOTSU_NEW=[
 /* 002 ヤドカリ — 破擦 */
 {fi:0,ai:1,sz:'M+',cr:'ヤドカリ',en:'殻に引っ込み、また出る',
  sg:'橙の体に、借りた真珠の殻の渦。殻口の暗がりと、ゆれる触角。',
  col:C8.andon,col2:C8.shinju,cx:13,cy:17,rx:9,ry:7,fy:15,es:'stalk',
  mask:(x,y,q)=>circ(x,y,18.5,12,6.4,q)||ell(x,y,13,20,5.8,3.6,q)
    ||circ(x,y,7.5,19,1.9,q)||circ(x,y,18.5,23.5,1.5,q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=6;y2<=18;y2++){const h=6.4*Math.sqrt(Math.max(0,1-((y2-12)/6.4)**2));
      for(let x2=Math.ceil(18.5-h);x2<=18.5+h;x2++)px(g,x2,y2,((x2+y2)&1)?P2[2]:P2[3]);}
    for(let a=0;a<9;a++){const t=a/9*4.4+1.2,r=1.2+a*0.55;
      px(g,Math.round(18.5+Math.cos(t)*r),Math.round(12+Math.sin(t)*r),P2[1]);}
    px(g,15,16,P[0]);px(g,16,17,P[0]);px(g,15,17,P[0]);
    const o=wob(f);
    px(g,8,13+o,P[3]);px(g,7,12+o,P[4]);
    px(g,17,13-o,P[3]);px(g,18,12-o,P[4]);
    px(g,6,18,P2[3]);px(g,20,23,P2[3]);}},

 /* 003 カラッパ — 気流特殊 */
 {fi:0,ai:2,sz:'L',cr:'カラッパ',en:'缶切りのはさみで貝を割る',
  sg:'薄卵色の甲に珊瑚の斑。盾のはさみの合わせ目に、缶切りの鉤。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:15,rx:10,ry:8,fy:9,es:'stalk',ek:'s',
  mask:(x,y,q)=>(y<=19.5&&ell(x,y,16,16,9.8,8.2,q))
    ||ell(x,y,11.3,21,4.2,3,q)||ell(x,y,20.7,21,4.2,3,q),
  deco:(g,B,P,f,P2)=>{
    [[12,9],[17,8],[21,10],[9,13],[23,13]].forEach(([x,y])=>px(g,x,y,P2[2]));
    for(let y2=17;y2<=23;y2++)px(g,16,y2,P[0]);
    px(g,19,18,P2[1]);px(g,20,19,P2[1]);
    px(g,8,19,P[3]);px(g,24,19,P[3]);
    px(g,9,23,P2[3]);px(g,23,23,P2[3]);}},

 /* 004 シオマネキ — 側面音 */
 {fi:0,ai:3,sz:'M',cr:'シオマネキ',en:'片方のはさみだけが巨大',
  sg:'左ばさみだけ巨大(規則5の非対称)。月光色の先と、招きのきらめき。',
  col:C8.sango,col2:C8.gekko,cx:18,cy:17,rx:10,ry:6,fy:13,es:'stalk',ek:'l',mk:'tri',
  mask:(x,y,q)=>ell(x,y,19,18.5,6.6,5.0,q)||circ(x,y,8,15,5.0,q)
    ||ell(x,y,12.5,17.5,2.7,2.1,q)||circ(x,y,25.5,20.5,1.7,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,4,13,P2[3]);px(g,4,16,P2[3]);px(g,5,11,P2[3]);
    px(g,8,9+o,P[4]);px(g,7,8+o,P[3]);
    px(g,6,16,P[1]);px(g,9,17,P[1]);
    K_ashi(g,P,19,24);
    px(g,27,20,P2[3]);}},

 /* 005 タカアシガニ — ふるえ・はじき */
 {fi:0,ai:4,sz:'XL',cr:'タカアシガニ',en:'長い脚が水中で揺れ続ける',
  sg:'橙の長脚に白い斑。小さな胴、節と爪先がふるえつづける。',
  col:C8.andon,col2:C8.gekko,cx:16,cy:14,rx:11,ry:10,fy:8,es:'stalk',ek:'s',
  mask:(x,y,q)=>ell(x,y,16,12.5,5.4,4.2,q)
    ||seg(x,y,13,14,7,24,0.7)||seg(x,y,14.5,15.5,10.5,26.5,0.7)
    ||seg(x,y,19,14,25,24,0.7)||seg(x,y,17.5,15.5,21.5,26.5,0.7)
    ||seg(x,y,13.5,11,8.5,7.5,0.7)||seg(x,y,18.5,11,23.5,7.5,0.7)
    ||circ(x,y,7.6,7,1.5,q)||circ(x,y,24.4,7,1.5,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [[10,19],[12,21],[22,19],[20,21]].forEach(([x,y],i)=>
      px(g,x,y+((i%2)?o:-o),P2[2]));
    px(g,7,25+o,P[4]);px(g,10,27-o,P[4]);
    px(g,25,25-o,P[4]);px(g,22,27+o,P[4]);
    px(g,6,6,P2[3]);px(g,26,6,P2[3]);
    px(g,14,11,P[0]);px(g,18,12,P[0]);}},

 /* 006 ケガニ — 摩擦 */
 {fi:0,ai:5,sz:'M',cr:'ケガニ',en:'全身の毛が擦れ合う',
  sg:'金の毛のちらつきと、甲のざらつきの網。',
  col:C8.sango,col2:C8.andon,cx:16,cy:16,rx:9,ry:7,fy:11,es:'stalk',mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,17,8.4,6.4,q)
    ||circ(x,y,6.6,20,2.5,q)||circ(x,y,25.4,20,2.5,q),
  deco:(g,B,P,f,P2)=>{
    [[8,13],[10,11],[13,10],[16,9],[19,10],[22,11],[24,13],[6,16],[26,16],[7,19],[25,19]]
      .forEach(([x,y],i)=>px(g,x,y-(((i+f)%2)?0:1),P2[3]));
    for(let y2=15;y2<=20;y2++)for(let x2=10;x2<=22;x2++)
      if(((x2+y2*2)%4)===0)px(g,x2,y2,P[1]);
    px(g,5,20,P2[3]);px(g,27,20,P2[3]);
    K_ashi(g,P,16,25);}},

 /* 007 マンジュウガニ — 鼻 */
 {fi:0,ai:6,sz:'M',cr:'マンジュウガニ',en:'まるくふくらんだ甲',
  sg:'饅頭色にふくらむ甲と白い斑。はさみは下に小さくたたむ。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:16,rx:8,ry:9,fy:9,es:'stalk',ek:'j',mk:'flat',
  mask:(x,y,q)=>(y<=24&&ell(x,y,16,16.5,8.2,8.6,q))||ell(x,y,16,24,6.8,1.9,q)
    ||circ(x,y,10.8,24.6,1.9,q)||circ(x,y,21.2,24.6,1.9,q),
  deco:(g,B,P,f,P2)=>{
    [[12,12],[19,11],[15,14],[21,15],[11,17]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[13,9],[18,8],[20,12]].forEach(([x,y])=>px(g,x,y,P[0]));
    px(g,10,26,P2[3]);px(g,22,26,P2[3]);}},

 /* 008 コメツキガニ — 微音・韻律 */
 {fi:0,ai:7,sz:'S',cr:'コメツキガニ',en:'砂団子を規則正しく並べる',
  sg:'砂色の最小サイズ。砂団子が1・2・3・休みの拍で並ぶ。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:15,rx:6,ry:4,fy:10,es:'stalk',ek:'s',mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,15.5,5.6,3.9,q)
    ||circ(x,y,10.4,18.5,1.5,q)||circ(x,y,21.6,18.5,1.5,q),
  deco:(g,B,P,f,P2)=>{
    px(g,12,20,P[1]);px(g,14,21,P[1]);px(g,18,21,P[1]);px(g,20,20,P[1]);
    const n=[1,2,3,3][f];
    for(let i=0;i<n;i++)blobC(g,10+i*6,25,1.3,C8.shinju);
    if(f===3)px(g,24,22,P[4]);
    px(g,9,18,P2[3]);px(g,23,18,P2[3]);}},

 /* 009 ガザミ — 接近・流音 */
 {fi:0,ai:8,sz:'L',cr:'ガザミ',en:'後脚がオールになり滑らかに泳ぐ',
  sg:'藍鼠の流線甲に珊瑚の差し。後ろのオールが漕ぐ。',
  col:C8.moya,col2:C8.sango,cx:16,cy:15,rx:12,ry:6,fy:10,es:'stalk',
  mask:(x,y,q)=>ell(x,y,16,15.5,11,5,q)
    ||circ(x,y,4.6,15.5,1.2,q)||circ(x,y,27.4,15.5,1.2,q)
    ||ell(x,y,11,20.5,1.8,1.6,q)||ell(x,y,21,20.5,1.8,1.6,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [[9,12],[12,11],[16,11],[20,11],[23,12]].forEach(([x,y])=>px(g,x,y,P[4]));
    px(g,6,22+o,P[2]);px(g,5,23+o,P[3]);px(g,7,23+o,P[3]);
    px(g,26,22-o,P[2]);px(g,27,23-o,P[3]);px(g,25,23-o,P[3]);
    px(g,3,15,P2[3]);px(g,28,15,P2[3]);
    px(g,13,17,P2[2]);px(g,19,17,P2[2]);
    px(g,11,19,P[1]);px(g,21,19,P[1]);}},

 /* 010 アサヒガニ — 母音 */
 {fi:0,ai:9,sz:'L',cr:'アサヒガニ',en:'大きく開いた朱色の甲',
  sg:'ひらいた朱の面を明るく見せる。腕は前でたたむ。',
  col:C8.sango,col2:C8.shinju,cx:16,cy:15,rx:8,ry:9,fy:8,es:'stalk',ek:'l',
  mask:(x,y,q)=>ell(x,y,16,11.5,7.8,4.4,q)
    ||(Math.abs(x-16)<=7.6*q&&y>=11&&y<=22.5)
    ||ell(x,y,16,22.5,6.6,2,q)
    ||ell(x,y,10.6,20,2.1,3.2,q)||ell(x,y,21.4,20,2.1,3.2,q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=10;y2<=14;y2++)for(let x2=10;x2<=22;x2++)
      if(((x2+y2)&1)===0)px(g,x2,y2,P[3]);
    px(g,12,15,P[4]);px(g,20,15,P[4]);
    for(let y2=17;y2<=22;y2++){px(g,13,y2,P[1]);px(g,19,y2,P[1]);}
    px(g,10,17,P[3]);px(g,22,17,P[3]);
    px(g,10,23,P2[3]);px(g,22,23,P2[3]);}},

 /* 011 ユノハナガニ — 喉音 */
 {fi:0,ai:10,sz:'M',cr:'ユノハナガニ',en:'熱水噴出孔の白い盲目のカニ',
  sg:'白い体を陰に沈める。瞳のない柄目と、熱の火照り。',
  col:C8.shinju,col2:C8.moya,cx:16,cy:18,rx:9,ry:6,fy:12,es:'stalk_pale',
  mod:{dim:0.16},
  mask:(x,y,q)=>ell(x,y,16,18,8,5.4,q)
    ||circ(x,y,6.8,20.5,2.2,q)||circ(x,y,25.2,20.5,2.2,q),
  deco:(g,B,P,f,P2)=>{
    [[12,15],[17,14],[20,16],[14,18],[19,18]].forEach(([x,y])=>px(g,x,y,P2[2]));
    K_ashi(g,P,16,25);
    px(g,16,27,(f%2)?C8.andon:mix(C8.andon,C8.shinkai,0.5));
    px(g,15,27,mix(C8.andon,C8.shinkai,0.6));
    px(g,17,27,mix(C8.andon,C8.shinkai,0.6));}},

 /* 012 カブトガニ — 希少音 */
 {fi:0,ai:11,sz:'L',cr:'カブトガニ',en:'生きた化石',
  sg:'暗い赤銅の甲、規格外の剣尾(先は丸)。行灯の紋と小さな星。',
  col:C8.sango,col2:C8.shinju,cx:16,cy:14,rx:10,ry:8,fy:11,es:'dots',eg:2,
  mod:{dim:0.12},
  mask:(x,y,q)=>(y<=15&&ell(x,y,16,14,9.4,6.4,q))
    ||(y>15&&y<=20&&Math.abs(x-16)<=(7.2-(y-15)*0.95)*q)
    ||(Math.abs(x-16)<=0.75&&y>20&&y<=26),
  deco:(g,B,P,f,P2)=>{
    for(let a=0;a<7;a++){const t=Math.PI*(0.15+0.7*a/6);
      px(g,Math.round(16-Math.cos(t)*7.6),Math.round(14-Math.sin(t)*5),P[3]);}
    [[11,17],[21,17],[13,19],[19,19]].forEach(([x,y])=>px(g,x,y,P[2]));
    px(g,12,9,C8.andon);px(g,20,10,C8.andon);
    px(g,16,3,C8.andon);px(g,15,3,C8.shinju);px(g,17,3,C8.shinju);
    px(g,16,2,C8.shinju);px(g,16,4,C8.shinju);
    px(g,16+wob(f),27,P[3]);
    px(g,13,16,P[1]);px(g,19,16,P[1]);}},

 /* 013 モクズガニ — 均衡 */
 {fi:0,ai:12,sz:'M',cr:'モクズガニ',en:'川と海を行き来する、ありふれた一匹',
  sg:'茶の体の、いちばん素直な一匹。しるしは、はさみの毛の房だけ。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:17,rx:9,ry:6,fy:11,es:'stalk',ek:'j',mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,17.5,8,5.6,q)
    ||circ(x,y,7,19.5,2.4,q)||circ(x,y,25,19.5,2.4,q),
  deco:(g,B,P,f,P2)=>{
    [[8,17],[6,18],[9,16],[24,17],[26,18],[23,16]].forEach(([x,y])=>px(g,x,y,C8.moya));
    px(g,16,15,P[0]);
    K_ashi(g,P,16,24);
    px(g,5,20,P2[3]);px(g,27,20,P2[3]);}}
];
GOTSU_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 改2で12体承認・凍結 */

/* ══════════ 第2便: カチ族の新規12体(040〜052、042テッポウエビ除く) ══════════ */
const KACHI_NEW=[
 /* 040 シャコ — 破裂 */
 {fi:3,ai:0,sz:'L',cr:'シャコ',en:'パンチで水を割る(キャビテーション)',
  sg:'畳んだ打腕と、打つ瞬間の薄荷色の一閃。派手な尾扇。',
  col:C8.moya,col2:C8.hakko,cx:16,cy:16,rx:8,ry:10,fy:7,es:'stalk',ek:'l',mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,9,4.2,2.6,q)
    ||(Math.abs(x-16)<=4.2*q&&y>=9&&y<=22)
    ||(y>22&&y<=25&&Math.abs(x-16)<=(3+(y-22)*1.4)*q)
    ||ell(x,y,10.6,13,1.6,3,q)||circ(x,y,10.6,17,1.9,q)
    ||ell(x,y,21.4,13,1.6,3,q)||circ(x,y,21.4,17,1.9,q),
  deco:(g,B,P,f,P2)=>{
    [[13,13],[19,13],[14,16],[18,16],[13,19],[19,19]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,10,17,P2[3]);px(g,22,17,P2[3]);
    if(f===1){px(g,8,16,C8.hakko);px(g,24,16,C8.hakko);px(g,7,15,C8.gekko);}
    px(g,13,24,P2[2]);px(g,16,24,P2[2]);px(g,19,24,P2[2]);}},

 /* 041 イセエビ — 破擦 */
 {fi:3,ai:1,sz:'L',cr:'イセエビ',en:'触角を擦って鳴く',
  sg:'とげの長い触角。付け根が擦れて、明滅のギィ。',
  col:C8.sango,col2:C8.andon,cx:16,cy:16,rx:7,ry:10,fy:12,es:'dots',eg:2,
  mask:(x,y,q)=>ell(x,y,16,13,5,3.2,q)
    ||(Math.abs(x-16)<=4.6*q&&y>=13&&y<=23)||K_ogi(x,y,16,23,q)
    ||seg(x,y,13.5,11,6,3,0.8)||seg(x,y,18.5,11,26,3,0.8),
  deco:(g,B,P,f,P2)=>{
    [[11,8],[9,6],[7,4],[21,8],[23,6],[25,4]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,13,10,P2[1]);px(g,19,10,P2[1]);
    if(f%2){px(g,12,10,P2[3]);px(g,20,10,P2[3]);}
    [[14,16],[18,16],[14,19],[18,19],[15,22],[17,22]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,13,15,P[4]);px(g,19,17,P[4]);}},

 /* 043 ヨコエビ — 側面音 */
 {fi:3,ai:3,sz:'S',cr:'ヨコエビ',en:'横倒しに跳ねる',
  sg:'横倒しのC字。目も口も片側だけ(側面音列の文法)。',
  col:C8.moya,col2:C8.gekko,cx:16,cy:16,rx:6,ry:6,fy:9,es:'bothleft',
  eyesL:[[12,12]],mx:12,
  mask:(x,y,q)=>{const o=ell(x,y,16,16,5.8,5.8,q),i=ell(x,y,18.5,13.5,4.2,4.2,q);
    return o&&!i;},
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,10,10,P[2]);px(g,9,9,P[2]);px(g,8,8+o,P[4]);
    [[12,17],[14,20],[17,21],[20,20]].forEach(([x,y])=>px(g,x,y,P[1]));
    [[15,13],[17,13],[19,14]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,13,15,P2[3]);px(g,15,18,P2[3]);}},

 /* 044 ミジンコ — ふるえ・はじき */
 {fi:3,ai:4,sz:'S',cr:'ミジンコ',en:'ぴくぴくと跳ね続ける',
  sg:'透ける体に抱卵。枝分かれの遊泳肢がぴくぴく。単眼。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:16,rx:6,ry:7,fy:12,es:'mono',
  mod:{thin:1},
  mask:(x,y,q)=>ell(x,y,16,15.5,4.8,5.6,q)
    ||(Math.abs(x-16)<=0.7&&y>20&&y<=23.5)
    ||seg(x,y,14,12,10,7,0.7)||seg(x,y,10,7,8,5,0.6)||seg(x,y,10,7,12,4.5,0.6)
    ||seg(x,y,18,12,22,7,0.7)||seg(x,y,22,7,24,5,0.6)||seg(x,y,22,7,20,4.5,0.6),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,18,17,P2[2]);px(g,19,18,P2[2]);px(g,18,19,P2[2]);
    px(g,16,14,P[1]);px(g,16,16,P[1]);px(g,16,18,P[1]);
    px(g,16,24,P[3]);
    px(g,8,4+o,P[4]);px(g,24,4-o,P[4]);}},

 /* 045 フジツボ — 摩擦 */
 {fi:3,ai:5,sz:'S+',cr:'フジツボ',en:'岩に固着し、蔓脚で水を濾す',
  sg:'火山形の殻に畝。殻口から蔓脚の扇が水を掻き、点目が覗く。',
  col:C8.gekko,col2:C8.sango,cx:16,cy:19,rx:8,ry:6,fy:15,es:'dots',eg:1,ek:'s',nm:1,
  mask:(x,y,q)=>(y>=14&&y<=25&&Math.abs(x-16)<=(3.5+(y-14)*0.45)*q
    &&!(y<=15&&Math.abs(x-16)<=1.6)),
  deco:(g,B,P,f,P2)=>{
    [[13,17],[13,20],[13,23],[16,18],[16,21],[16,24],[19,17],[19,20],[19,23]]
      .forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,13,14,P[3]);px(g,19,14,P[3]);
    [[13,12],[15,11],[17,11],[19,12]].forEach(([x,y],k)=>
      px(g,x,y-(((k+f)%2)?0:1),P2[2]));
    px(g,12,10,P2[3]);px(g,20,10,P2[3]);}},

 /* 046 オオグソクムシ — 鼻 */
 {fi:3,ai:6,sz:'M+',cr:'オオグソクムシ',en:'まるく丸まる',
  sg:'節の盾がまるくふくらむ。ジト目と一文字口で、じっと。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:17,rx:9,ry:7,fy:12,es:'dots',eg:2,ek:'j',mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,17,8.4,6.6,q)
    ||seg(x,y,10,13,7,16,0.7)||seg(x,y,22,13,25,16,0.7),
  deco:(g,B,P,f,P2)=>{
    [10,12,14,16,18,20,22].forEach(x2=>{px(g,x2,14,P[1]);});
    [11,13,15,17,19,21].forEach(x2=>{px(g,x2,17,P[1]);px(g,x2,20,P[1]);});
    px(g,8,14,P2[3]);px(g,24,14,P2[3]);
    [[11,24],[13,25],[16,25],[19,25],[21,24]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,16,23,P[2]);}},

 /* 047 オトヒメエビ — 微音・韻律 */
 {fi:3,ai:7,sz:'M-',cr:'オトヒメエビ',en:'音姫。静かに掃除をする',
  sg:'紅白の縞が等間隔の拍。白い髭と、掃除の細いはさみ。',
  col:C8.sango,col2:C8.gekko,cx:16,cy:15,rx:5,ry:8,fy:10,es:'dots',eg:1,ek:'l',mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,10.5,3.4,2.4,q)
    ||(Math.abs(x-16)<=2.9*q&&y>=10&&y<=21)||K_ogi(x,y,16,21,q)
    ||seg(x,y,13.5,12,9,7,0.7)||circ(x,y,8.6,6.4,1.2,q)
    ||seg(x,y,18.5,12,23,7,0.7)||circ(x,y,23.4,6.4,1.2,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [13,16,19].forEach(y2=>{for(let x2=14;x2<=18;x2++)px(g,x2,y2,P2[2]);});
    [[13,8],[12,6],[11,4],[19,8],[20,6],[21,4]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,10,2+o,P2[3]);px(g,22,2-o,P2[3]);
    px(g,8,6,P2[3]);px(g,24,6,P2[3]);}},

 /* 048 サクラエビ — 接近・流音 */
 {fi:3,ai:8,sz:'S+',cr:'サクラエビ',en:'群れが流れとして動く',
  sg:'桜色の小海老。連れの二匹が正弦の列で流れる。腹の発光点。',
  col:C8.sango,col2:C8.shinju,cx:15,cy:15,rx:4,ry:7,fy:10,es:'dots',eg:1,
  mask:(x,y,q)=>ell(x,y,15,11,3,2.1,q)
    ||(Math.abs(x-15)<=2.6*q&&y>=11&&y<=19)||K_ogi(x,y,15,19,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f),o2=wob((f+2)&3);
    [[13,13],[14,16],[13,18]].forEach(([x,y],k)=>{
      if((k+f)%2)px(g,x,y,C8.hakko);else px(g,x,y,P2[2]);});
    px(g,12,12,P[2]);px(g,11,14,P[2]);px(g,10,16+o,P[2]);
    px(g,23+o2,7,P[2]);px(g,24+o2,8,P[2]);px(g,23+o2,9,P[3]);
    px(g,7-o2,21,P[2]);px(g,6-o2,22,P[2]);px(g,7-o2,23,P[3]);}},

 /* 049 ロブスター — 母音 */
 {fi:3,ai:9,sz:'L',cr:'ロブスター',en:'大きく開いたはさみ',
  sg:'深藍の体。両のはさみが上で大きくひらき、内の朱を見せる。',
  col:C8.minamo,col2:C8.sango,cx:16,cy:17,rx:8,ry:9,fy:11,es:'dots',eg:2,
  mask:(x,y,q)=>ell(x,y,16,12,4.9,3.1,q)
    ||(Math.abs(x-16)<=4.4*q&&y>=12&&y<=24)||K_ogi(x,y,16,24,q)
    ||seg(x,y,12,14,9.5,11,0.9)||seg(x,y,20,14,22.5,11,0.9)
    ||ell(x,y,8.6,7.2,2.6,1.7,q)||ell(x,y,9.4,11.2,2.4,1.6,q)
    ||ell(x,y,23.4,7.2,2.6,1.7,q)||ell(x,y,22.6,11.2,2.4,1.6,q),
  deco:(g,B,P,f,P2)=>{
    px(g,8,9,P2[3]);px(g,9,9,P2[3]);px(g,23,9,P2[3]);px(g,24,9,P2[3]);
    [[10,8],[10,11],[22,8],[22,11]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[14,16],[18,16],[14,19],[18,19],[15,22],[17,22]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,13,9,P[2]);px(g,12,8,P[2]);px(g,19,9,P[2]);px(g,20,8,P[2]);}},

 /* 050 ゴエモンコシオリエビ — 喉音 */
 {fi:3,ai:10,sz:'M',cr:'ゴエモンコシオリエビ',en:'熱水噴出孔、毛深く白い',
  sg:'陰に沈む白。胸のもこもこの毛と、下に熱の火照り。',
  col:C8.shinju,col2:C8.moya,cx:16,cy:16,rx:8,ry:7,fy:11,es:'dots',eg:1,ek:'s',
  mod:{dim:0.12},
  mask:(x,y,q)=>ell(x,y,16,15,6.8,5.2,q)
    ||circ(x,y,10,20.5,2.1,q)||circ(x,y,22,20.5,2.1,q)
    ||ell(x,y,16,22.5,4,1.8,q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=15;y2<=20;y2++)for(let x2=12;x2<=20;x2++)
      if(((x2+y2)&1)===0)px(g,x2,y2,C8.gekko);
    [[11,16],[21,16],[11,19],[21,19]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,9,22,P2[3]);px(g,23,22,P2[3]);
    px(g,16,26,(f%2)?C8.andon:mix(C8.andon,C8.shinkai,0.5));
    px(g,15,26,mix(C8.andon,C8.shinkai,0.6));
    px(g,17,26,mix(C8.andon,C8.shinkai,0.6));}},

 /* 051 カイコウオオソコエビ — 希少音 */
 {fi:3,ai:11,sz:'M',cr:'カイコウオオソコエビ',en:'海溝の最深部にだけいる',
  sg:'超深海の淡い大きな端脚類。体節の弧と、行灯の紋二つ。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:15,rx:7,ry:9,fy:10,es:'micro',
  mod:{dim:0.10},
  mask:(x,y,q)=>ell(x,y,16,15.5,6.2,7.8,q)
    ||seg(x,y,13,8,10,4,0.6)||seg(x,y,19,8,22,4,0.6),
  deco:(g,B,P,f,P2)=>{
    [[12,13],[11,16],[12,19],[14,22],[20,13],[21,16],[20,19],[18,22]]
      .forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,16,12,P[3]);px(g,16,17,P[3]);
    px(g,14,11,C8.andon);px(g,19,14,C8.andon);
    [[13,24],[16,25],[19,24]].forEach(([x,y])=>px(g,x,y,P[1]));}},

 /* 052 クルマエビ — 均衡 */
 {fi:3,ai:12,sz:'M+',cr:'クルマエビ',en:'もっともありふれたエビ',
  sg:'素直な縦姿に、静かな等間隔の縞。小さな額角。',
  col:C8.shinju,col2:C8.andon,cx:16,cy:15,rx:5,ry:9,fy:9,es:'dots',eg:1,
  mask:(x,y,q)=>ell(x,y,16,10,3.8,2.5,q)
    ||(Math.abs(x-16)<=3.4*q&&y>=10&&y<=22)||K_ogi(x,y,16,22,q)
    ||(Math.abs(x-16)<=0.6&&y>=6.5&&y<=8),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [12,15,18,21].forEach(y2=>{[14,16,18].forEach(x2=>px(g,x2,y2,P2[1]));});
    px(g,16,6,P[3]);
    px(g,12,11,P[2]);px(g,11,14,P[2]);px(g,10,17+o,P[4]);
    px(g,20,11,P[2]);px(g,21,14,P[2]);px(g,22,17-o,P[4]);
    px(g,13,24,P2[2]);px(g,19,24,P2[2]);}}
];
KACHI_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第2便で12体承認・凍結(様式例外4・ロコ例外3も承認) */

/* ══════════ 第3便: チヂ族の新規11体(014〜026、015ホタテ・025オウムガイ除く) ══════════ */
const CHIDI_NEW=[
 /* 014 シャコガイ — 破裂 */
 {fi:1,ai:0,sz:'XL',cr:'シャコガイ',en:'巨大な殻が一息に閉じる',
  sg:'ひらいた大殻のあいだに、虹の外套膜と目の列。閉じる殻が破裂の一点。',
  col:C8.shinju,col2:C8.hakko,cx:16,cy:19,rx:11,ry:7,fy:16,es:'mantle',nm:1,
  mant:[[9,17],[13,18],[19,18],[23,17]],
  mask:(x,y,q)=>ell(x,y,16,22.5,10.4,4.2,q)||(y<=17&&ell(x,y,16,15,10,4.2,q)),
  deco:(g,B,P,f,P2)=>{
    [[8,13],[12,12],[16,13],[20,12],[24,13]].forEach(([x,y])=>px(g,x,y,P[3]));
    [[7,18],[11,17],[15,18],[17,17],[21,18],[25,17]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,10,18,P2[3]);px(g,22,18,P2[3]);
    [[10,21],[10,22],[16,22],[16,23],[22,21],[22,22]].forEach(([x,y])=>px(g,x,y,P[1]));}},

 /* 016 イモガイ — 気流特殊 */
 {fi:1,ai:2,sz:'M',cr:'イモガイ',en:'毒の銛を射出する',
  sg:'網目紋の円錐。底の管から、毒の銛が一直線に走る。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:15,rx:6,ry:9,fy:10,es:'dots',eg:1,ek:'s',
  mask:(x,y,q)=>ell(x,y,16,7.5,3,1.8,q)
    ||(y>=8&&y<=22&&Math.abs(x-16)<=(5.5-(y-8)*0.29)*q),
  deco:(g,B,P,f,P2)=>{
    [[13,11],[19,11],[16,13],[12,15],[20,15],[15,17],[17,19],[14,20]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,8,P2[1]);px(g,18,8,P2[1]);
    px(g,16,22,P[2]);
    if(f===1||f===2){px(g,16,23,P[4]);px(g,16,24,P[4]);px(g,16,25,C8.gekko);}}},

 /* 017 アワビ — 側面音 */
 {fi:1,ai:3,sz:'L',cr:'アワビ',en:'片側にだけ穴の列',
  sg:'片側にだけ、穴の列(規則5の非対称)。殻の下から外套の目がのぞく。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:17,rx:10,ry:7,fy:19,es:'mantle',nm:1,
  mant:[[11,22],[15,23],[19,23],[23,22]],
  mask:(x,y,q)=>ell(x,y,17,17,8.8,5.6,q)||circ(x,y,9.5,13.5,3.2,q),
  deco:(g,B,P,f,P2)=>{
    [[7,14],[9,13],[12,12],[15,12]].forEach(([x,y])=>px(g,x,y,P[0]));
    [[14,16],[19,15],[17,19]].forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,24,14,P[3]);px(g,25,17,P[3]);}},

 /* 018 ミノウミウシ — ふるえ・はじき */
 {fi:1,ai:4,sz:'S+',cr:'ミノウミウシ',en:'背の突起が細かく震える',
  sg:'白い体から蓑の突起。先の珊瑚色が、たえず細かくふるえる。',
  col:C8.gekko,col2:C8.sango,cx:16,cy:16,rx:8,ry:8,fy:16,es:'dots',eg:1,ek:'s',mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,18,4.5,5,q)
    ||seg(x,y,13,14,9,9,0.8)||seg(x,y,16,13,16,7.5,0.8)||seg(x,y,19,14,23,9,0.8)
    ||seg(x,y,11,17,6.5,13.5,0.7)||seg(x,y,21,17,25.5,13.5,0.7)
    ||seg(x,y,14.5,14,13.5,11,0.6)||seg(x,y,17.5,14,18.5,11,0.6),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [[9,9],[16,7],[23,9],[6,13],[26,13]].forEach(([x,y],i)=>
      px(g,x,y+((i%2)?o:-o),P2[3]));
    px(g,13,10,P2[2]);px(g,19,10,P2[2]);
    [[16,17],[16,19],[16,21]].forEach(([x,y])=>px(g,x,y,P2[2]));}},

 /* 019 ヒザラガイ — 摩擦 */
 {fi:1,ai:5,sz:'M-',cr:'ヒザラガイ',en:'八枚の殻で岩を削って歩く',
  sg:'八枚殻は五節に約める(規則8)。殻の点目は実物の殻眼から。肉帯のつぶつぶ。',
  col:C8.andon,col2:C8.moya,cx:16,cy:17,rx:8,ry:6,fy:14,es:'dots',eg:2,ek:'s',nm:1,
  mask:(x,y,q)=>ell(x,y,16,17,8,5.5,q),
  deco:(g,B,P,f,P2)=>{
    [14,16,18,20].forEach(y2=>{[11,13,15,17,19,21].forEach(x2=>px(g,x2,y2,P[1]));});
    [[8,15],[7,18],[9,20],[24,15],[25,18],[23,20],[12,22],[20,22],[12,12],[20,12]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,13,P[3]);}},

 /* 020 ハマグリ — 鼻 */
 {fi:1,ai:6,sz:'M',cr:'ハマグリ',en:'閉じたまま、まるくふくらむ',
  sg:'閉じたまま、まるい。年輪の帯と、底からのぞく水管の目。',
  col:C8.shinju,col2:C8.andon,cx:16,cy:17,rx:9,ry:7,fy:20,es:'mantle',nm:1,
  mant:[[14,23],[18,23]],
  mask:(x,y,q)=>ell(x,y,16,17.5,8.5,6,q)||circ(x,y,16,11.5,2.2,q),
  deco:(g,B,P,f,P2)=>{
    [[12,14],[20,14],[10,17],[22,17],[9,20],[23,20],[16,16],[16,19]]
      .forEach(([x,y])=>px(g,x,y,P2[1]));
    [[16,14],[16,17],[16,20],[16,22]].forEach(([x,y])=>px(g,x,y,P[0]));
    px(g,16,10,P[3]);}},

 /* 021 ツメタガイ — 微音・韻律 */
 {fi:1,ai:7,sz:'M+',cr:'ツメタガイ',en:'砂の中で静かに穴を開ける',
  sg:'まるい殻と、砂を包む大きな足。しるしは、静かに開けた丸い穴ひとつ。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:16,rx:10,ry:8,fy:18,es:'dots',eg:2,
  mask:(x,y,q)=>circ(x,y,16,12.5,6.0,q)||ell(x,y,16,21,9.5,3.8,q),
  deco:(g,B,P,f,P2)=>{
    [[12,9],[16,8],[20,9],[11,12],[21,12],[13,15],[19,15]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,13,16,P[2]);px(g,12,15,P[2]);px(g,19,16,P[2]);px(g,20,15,P[2]);
    px(g,8,22,P[3]);px(g,24,22,P[3]);
    px(g,26,23,P2[3]);px(g,25,24,P2[3]);px(g,27,24,P2[3]);px(g,26,25,P2[3]);
    px(g,26,24,P[0]);}},

 /* 022 アメフラシ — 接近・流音 */
 {fi:1,ai:8,sz:'L',cr:'アメフラシ',en:'側足を波打たせて滑る',
  sg:'側足の縁が正弦で波打つ。ウサギ耳の触角に、ジトの目と一文字の口。',
  col:C8.moya,col2:C8.minamo,cx:16,cy:17,rx:9,ry:8,fy:13,es:'dots',eg:2,ek:'j',mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,18,9,6.5,q)
    ||seg(x,y,11,13,9,8.5,0.9)||seg(x,y,21,13,23,8.5,0.9),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,9,8,P[3]);px(g,23,8,P[3]);
    [[12,16],[18,15],[15,19],[20,19],[13,21]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,7,15+o,P[2]);px(g,6,18,P[3]);px(g,7,21-o,P[2]);
    px(g,25,15-o,P[2]);px(g,26,18,P[3]);px(g,25,21+o,P[2]);}},

 /* 023 ホラガイ — 母音 */
 {fi:1,ai:9,sz:'L',cr:'ホラガイ',en:'吹けば鳴る、開いた響き',
  sg:'渦の殻の口が大きくひらき、内の真珠色が明るい。吹けば鳴る。',
  col:C8.sango,col2:C8.shinju,cx:11,cy:17,rx:7,ry:8,fy:17,es:'dots',eg:1,
  mask:(x,y,q)=>ell(x,y,18,13,7,6.5,q)||circ(x,y,23,9,3,q)
    ||ell(x,y,11.5,19,5.5,4.5,q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=16;y2<=22;y2++){
      const hw=4.3*Math.sqrt(Math.max(0,1-((y2+0.5-19)/3.4)**2));
      for(let x2=Math.ceil(11.5-hw);x2<=11.5+hw;x2++)
        px(g,x2,y2,((x2+y2)&1)?P2[2]:P2[3]);}
    [[16,9],[20,8],[19,12],[23,12],[15,13]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,24,6,P[3]);
    px(g,20,11,P[1]);px(g,17,14,P[1]);
    px(g,7,16,P[1]);px(g,6,19,P[1]);px(g,8,22,P[1]);}},

 /* 024 スケーリーフット — 喉音 */
 {fi:1,ai:10,sz:'M-',cr:'スケーリーフット',en:'熱水の底、鉄の鱗をまとう',
  sg:'鉄の鱗をまとう足、熱水の底。下に火照りの一点——喉音列、三たびの韻。',
  col:C8.minamo,col2:C8.andon,cx:16,cy:17,rx:7,ry:8,fy:18,es:'micro',
  mod:{dim:0.12},
  mask:(x,y,q)=>circ(x,y,16,12.5,5.8,q)||ell(x,y,16,21,6.5,3.5,q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=19;y2<=23;y2++){
      const hw=6.5*Math.sqrt(Math.max(0,1-((y2+0.5-21)/3.5)**2));
      for(let x2=Math.ceil(16-hw+((y2%2)?0:1));x2<=16+hw-1;x2+=2)px(g,x2,y2,P2[1]);}
    [[13,20],[18,21],[15,23]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[13,10],[16,9],[19,11],[15,13]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,16,26,(f%2)?C8.andon:mix(C8.andon,C8.shinkai,0.5));
    px(g,15,26,mix(C8.andon,C8.shinkai,0.6));
    px(g,17,26,mix(C8.andon,C8.shinkai,0.6));}},

 /* 026 タカラガイ — 均衡 */
 {fi:1,ai:12,sz:'M-',cr:'タカラガイ',en:'つややかで均整のとれた一個',
  sg:'つややかな卵に艶と斑。底に歯列、上から外套がそっとかかる。',
  col:C8.shinju,col2:C8.moya,cx:16,cy:16,rx:8,ry:6,fy:18,es:'mantle',nm:1,
  mant:[[12,10],[20,10]],
  mask:(x,y,q)=>ell(x,y,16,16,7.5,5.5,q),
  deco:(g,B,P,f,P2)=>{
    [[12,12],[15,11],[18,11],[21,12]].forEach(([x,y])=>px(g,x,y,P[4]));
    [[12,15],[17,14],[20,17],[14,18]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [13,15,17,19].forEach(x2=>px(g,x2,21,P[0]));
    [14,16,18].forEach(x2=>px(g,x2,21,P[2]));}}
];
CHIDI_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第3便で11体承認・凍結 */

/* ══════════ 第4便: ブルル族の新規12体(027〜039、031メンダコ除く) ══════════ */
const BURURU_NEW=[
 /* 027 コウイカ — 破裂 */
 {fi:2,ai:0,sz:'M+',cr:'コウイカ',en:'体内に硬い甲を持つ',
  sg:'外套の内に、うっすら透ける硬い甲(破裂の一点)。縞の外套膜、すじの目。',
  col:C8.andon,col2:C8.moya,cx:16,cy:16,rx:8,ry:8,fy:12,es:'slit',eg:2,mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,15,7,6.8,q)
    ||(y>21&&y<=25&&[12,14,16,18,20].some(ax=>Math.abs(x-ax)<=0.9*q)),
  deco:(g,B,P,f,P2)=>{
    [[16,10],[15,13],[17,13],[15,16],[17,16],[16,18]].forEach(([x,y])=>px(g,x,y,P[4]));
    [[10,13],[12,14],[20,14],[22,13],[10,17],[12,18],[20,18],[22,17]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    [[8,14],[8,17],[24,14],[24,17]].forEach(([x,y])=>px(g,x,y,P[3]));}},

 /* 028 ヤリイカ — 破擦 */
 {fi:2,ai:1,sz:'M',cr:'ヤリイカ',en:'漏斗から水を一息に噴く',
  sg:'槍の細身に透けた斑。漏斗の水が、一息だけ噴く。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:15,rx:6,ry:11,fy:11,es:'tall',eh:2,eg:1,
  mask:(x,y,q)=>circ(x,y,16,6,1.3,q)
    ||(y>=6&&y<=20&&Math.abs(x-16)<=(1.2+(y-6)*0.32)*q)
    ||seg(x,y,14,9,11,12.5,0.8)||seg(x,y,18,9,21,12.5,0.8)
    ||(y>20&&y<=23.5&&Math.abs(x-16)<=(3-(y-20)*0.55)*q)
    ||(y>23&&y<=26&&(Math.abs(x-13.8)<=0.6||Math.abs(x-18.2)<=0.6)),
  deco:(g,B,P,f,P2)=>{
    [[15,9],[17,12],[14,14],[17,16],[15,18]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,11,12,P[3]);px(g,21,12,P[3]);
    px(g,14,26,P[3]);px(g,18,26,P[3]);
    if(f===1){px(g,16,27,P2[3]);px(g,15,28,P2[2]);px(g,17,28,P2[2]);}}},

 /* 029 トビイカ — 気流特殊 */
 {fi:2,ai:2,sz:'M+',cr:'トビイカ',en:'噴射で海面を飛ぶ',
  sg:'翼のひれと腕のひらき。噴射の直線が下へ走る。',
  col:C8.moya,col2:C8.gekko,cx:16,cy:14,rx:10,ry:11,fy:10,es:'tall',eh:2,eg:1,
  mask:(x,y,q)=>circ(x,y,16,5,1.4,q)
    ||(y>=5&&y<=19&&Math.abs(x-16)<=(1.4+(y-5)*0.3)*q)
    ||seg(x,y,15,8,6.5,12.5,1.0)||seg(x,y,6.5,12.5,15,14.5,1.0)
    ||seg(x,y,17,8,25.5,12.5,1.0)||seg(x,y,25.5,12.5,17,14.5,1.0)
    ||(y>19&&y<=23&&Math.abs(x-16)<=(2.6+(y-19)*0.9)*q),
  deco:(g,B,P,f,P2)=>{
    [[6,12],[26,12],[9,10],[23,10]].forEach(([x,y])=>px(g,x,y,P2[3]));
    [[15,7],[17,12],[15,15]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,11,23,P[3]);px(g,21,23,P[3]);
    if(f<2){px(g,16,25,P[4]);px(g,16,26,P[4]);px(g,16,27,C8.gekko);}}},

 /* 030 テナガダコ — 側面音 */
 {fi:2,ai:3,sz:'L',cr:'テナガダコ',en:'一本だけ長い腕',
  sg:'一本だけ長い腕が右上へ渦を巻く(規則5の非対称)。吸盤の点列。',
  col:C8.sango,col2:C8.shinju,cx:16,cy:15,rx:9,ry:8,fy:12,es:'tall',eh:3,eg:2,
  mask:(x,y,q)=>ell(x,y,16,13,6.5,5.5,q)
    ||(y>17&&y<=22&&[10,13,16,19].some(ax=>Math.abs(x-ax)<=0.9*q))
    ||seg(x,y,21,17,26,13,0.9)||seg(x,y,26,13,28,8.5,0.8)||circ(x,y,27.5,6.5,1.3,q),
  deco:(g,B,P,f,P2)=>{
    px(g,23,15,P2[2]);px(g,25,12,P2[2]);px(g,27,10,P2[2]);
    px(g,27,5,P2[3]);
    [[10,21],[13,22],[16,22],[19,21]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,13,10,P2[2]);px(g,19,11,P2[2]);}},

 /* 032 マダコ — 摩擦 */
 {fi:2,ai:5,sz:'L',cr:'マダコ',en:'吸盤で岩肌を這う',
  sg:'皮膚のイボのざらつきと、腕にならぶ吸盤の点。すじ目に一文字の口。',
  col:C8.andon,col2:C8.sango,cx:16,cy:16,rx:9,ry:8,fy:12,es:'slit',eg:2,mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,13.5,7,6,q)
    ||(y>17.5&&y<=24&&[9.5,12.5,16,19.5,22.5].some(ax=>Math.abs(x-ax)<=1.0*q))
    ||seg(x,y,9,17,6,21,0.9)||seg(x,y,23,17,26,21,0.9),
  deco:(g,B,P,f,P2)=>{
    [[12,9],[17,8],[20,11],[13,13],[19,14],[15,11]].forEach(([x,y])=>px(g,x,y,P[1]));
    [[10,20],[13,21],[16,22],[19,21],[22,20],[7,20],[25,20]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,9,P[3]);}},

 /* 033 ダンゴイカ — 鼻 */
 {fi:2,ai:6,sz:'S+',cr:'ダンゴイカ',en:'まんまるで小さい',
  sg:'まんまるの外套に耳のひれ。そばかすと、短い腕の房。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:15,rx:7,ry:7,fy:12,es:'tall',eh:3,eg:2,
  mask:(x,y,q)=>ell(x,y,16,15,6,5.8,q)
    ||circ(x,y,9.5,12,1.7,q)||circ(x,y,22.5,12,1.7,q)
    ||(y>19.5&&y<=23&&Math.abs(x-16)<=(3.5-(y-19.5)*0.6)*q),
  deco:(g,B,P,f,P2)=>{
    [[13,11],[18,10],[20,14],[12,15]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,9,12,P[3]);px(g,23,12,P[3]);
    px(g,15,18,P2[3]);px(g,17,18,P2[3]);}},

 /* 034 ホタルイカ — 微音・韻律 */
 {fi:2,ai:7,sz:'S',cr:'ホタルイカ',en:'青い光を静かに明滅させる',
  sg:'くらい小さな体に発光の点列。順ぐりに、静かな拍で明滅する。',
  col:C8.minamo,col2:C8.hakko,cx:16,cy:14,rx:5,ry:9,fy:11,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>circ(x,y,16,7,1.2,q)
    ||(y>=7&&y<=17&&Math.abs(x-16)<=(1.4+(y-7)*0.34)*q)
    ||seg(x,y,15,9,12.5,11,0.7)||seg(x,y,17,9,19.5,11,0.7)
    ||(y>17&&y<=20&&Math.abs(x-16)<=(2.2-(y-17)*0.4)*q),
  deco:(g,B,P,f,P2)=>{
    [[15,9],[17,10],[14,12],[18,13],[15,15],[17,16],[14,20],[16,20],[18,20]]
      .forEach(([x,y],i)=>px(g,x,y,((i+f)%3===0)?C8.hakko:P2[1]));
    px(g,16,6,P[3]);}},

 /* 035 ムラサキダコ — 接近・流音 */
 {fi:2,ai:8,sz:'L',cr:'ムラサキダコ',en:'巨大な膜を広げて漂う',
  sg:'小さな頭から、巨大な膜がなびく。縁の珊瑚色が正弦でうねる。',
  col:C8.minamo,col2:C8.sango,cx:13,cy:15,rx:9,ry:9,fy:10,es:'tall',eh:3,eg:2,
  mask:(x,y,q)=>ell(x,y,13,11,4.8,4.2,q)
    ||(y>14.5&&y<=18&&[10,13,16].some(ax=>Math.abs(x-ax)<=0.8*q))
    ||ell(x,y,20.5,17.5,9.3,7.8,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [[28,12],[29,15],[28,19],[26,22],[23,24]].forEach(([x,y],i)=>
      px(g,x,y+((i%2)?o:-o),P2[2]));
    [[22,14],[24,17],[21,20]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,11,9,P2[2]);px(g,14,12,P2[2]);}},

 /* 036 ダイオウイカ — 母音 */
 {fi:2,ai:9,sz:'XL',cr:'ダイオウイカ',en:'世界最大の目、開いた響き',
  sg:'画面いっぱいの巨体。縦4段の大きな乾いた目がひらき、腕もひらく。',
  col:C8.sango,col2:C8.gekko,cx:16,cy:15,rx:11,ry:12,fy:11,es:'tall',eh:4,eg:2,
  mod:{dim:0.06},
  mask:(x,y,q)=>circ(x,y,16,3,1.6,q)
    ||(y>=3&&y<=18&&Math.abs(x-16)<=(1.6+(y-3)*0.42)*q)
    ||seg(x,y,15,5,8,10,1.1)||seg(x,y,8,10,15,12,1.0)
    ||seg(x,y,17,5,24,10,1.1)||seg(x,y,24,10,17,12,1.0)
    ||(y>18&&y<=23&&Math.abs(x-16)<=(3.5+(y-18)*0.5)*q)
    ||(Math.abs(x-11)<=0.7&&y>22&&y<=28)||(Math.abs(x-21)<=0.7&&y>22&&y<=28)
    ||circ(x,y,11,28,1.3,q)||circ(x,y,21,28,1.3,q),
  deco:(g,B,P,f,P2)=>{
    px(g,8,10,P[3]);px(g,24,10,P[3]);
    [[16,8],[16,12],[16,16]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,10,27,P2[2]);px(g,22,27,P2[2]);px(g,11,29,P2[2]);px(g,21,29,P2[2]);}},

 /* 037 コウモリダコ — 喉音 */
 {fi:2,ai:10,sz:'M',cr:'コウモリダコ',en:'深海、傘を裏返して身を守る',
  sg:'裏返した傘の内に、糸の点々。発光の目と、下に薄荷の灯一点。',
  col:C8.minamo,col2:C8.moya,cx:16,cy:16,rx:9,ry:8,fy:13,es:'glow',eg:2,
  mod:{dim:0.14},
  mask:(x,y,q)=>ell(x,y,16,13,6,5,q)
    ||circ(x,y,9.8,10,1.6,q)||circ(x,y,22.2,10,1.6,q)
    ||(y>16&&y<=23&&Math.abs(x-16)<=(4.5+(y-16)*0.75)*q),
  deco:(g,B,P,f,P2)=>{
    [[12,19],[16,20],[20,19],[10,21],[22,21],[14,22],[18,22]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,8,23,P[2]);px(g,24,23,P[2]);
    px(g,16,25,(f%2)?C8.hakko:mix(C8.hakko,C8.shinkai,0.5));
    px(g,15,25,mix(C8.hakko,C8.shinkai,0.6));
    px(g,17,25,mix(C8.hakko,C8.shinkai,0.6));}},

 /* 038 ヒョウモンダコ — 希少音 */
 {fi:2,ai:11,sz:'S+',cr:'ヒョウモンダコ',en:'青い輪が浮かぶ、稀な猛毒',
  sg:'淡い体に薄荷の輪が三つ、警告の明滅。縁の正文「青い輪」を優先(描き癖12の種例外)。',
  col:C8.shinju,col2:C8.andon,cx:16,cy:15,rx:7,ry:7,fy:11,es:'dots',eg:1,ek:'s',
  mask:(x,y,q)=>ell(x,y,16,13,4.8,4,q)
    ||(y>16&&y<=21&&[11,13.5,16,18.5,21].some(ax=>Math.abs(x-ax)<=0.8*q))
    ||seg(x,y,11,16,8,19,0.7)||seg(x,y,21,16,24,19,0.7),
  deco:(g,B,P,f,P2)=>{
    const rc=(f===1||f===3)?C8.hakko:mix(C8.hakko,C8.shinkai,0.35);
    [[13,11],[19,12],[15,15]].forEach(([cx2,cy2])=>{
      px(g,cx2,cy2-1,rc);px(g,cx2-1,cy2,rc);px(g,cx2+1,cy2,rc);px(g,cx2,cy2+1,rc);});
    px(g,8,19,P2[1]);px(g,24,19,P2[1]);}},

 /* 039 アオリイカ — 均衡 */
 {fi:2,ai:12,sz:'M+',cr:'アオリイカ',en:'もっとも均整のとれたイカ',
  sg:'全周をまるく囲むひれ。静かな斑と、くちばしの△。素直な一杯。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:14,rx:8,ry:9,fy:11,es:'tall',eh:2,eg:2,mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,13,5.2,7,q)||ell(x,y,16,12,7.8,5.2,q)
    ||(y>19.5&&y<=23.5&&Math.abs(x-16)<=(3-(y-19.5)*0.5)*q),
  deco:(g,B,P,f,P2)=>{
    [[9,10],[12,8],[20,8],[23,10]].forEach(([x,y])=>px(g,x,y,P2[3]));
    [[16,9],[16,13],[16,17]].forEach(([x,y])=>px(g,x,y,P[1]));
    [[14,11],[18,14],[15,16]].forEach(([x,y])=>px(g,x,y,P2[2]));}}
];
BURURU_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第4便で12体承認・凍結(底這い3種・ヒョウモン薄荷も承認) */

/* ══════════ 第5便: さらり族の新規12体(066〜078、071チンアナゴ除く) ══════════ */
const SARARI_NEW=[
 /* 066 ウツボ — 破裂 */
 {fi:5,ai:0,sz:'L',cr:'ウツボ',en:'岩穴から一息に咬みつく',
  sg:'大きな顎と白い牙(打つ器官)。網目紋のこわもてが、ジト目でじっと。',
  col:C8.andon,col2:C8.minamo,cx:16,cy:16,rx:7,ry:11,fy:9,es:'dots',eg:2,ek:'j',mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,9,5,4,q)
    ||K_eel(x,y,q,16,12,27,0.35,18,y2=>4.2-(y2-12)*0.06),
  deco:(g,B,P,f,P2)=>{
    px(g,14,13,C8.gekko);px(g,18,13,C8.gekko);
    [[12,7],[18,6],[20,10],[13,16],[19,19],[14,23]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[19,15],[20,18],[19,21],[18,24]].forEach(([x,y])=>px(g,x,y,P[1]));}},

 /* 067 ハモ — 破擦 */
 {fi:5,ai:1,sz:'M+',cr:'ハモ',en:'細かい歯が擦れる',
  sg:'銀の細身。口もとの細かい歯が、明滅して擦れる。△の口。',
  col:C8.gekko,col2:C8.moya,cx:16,cy:15,rx:6,ry:11,fy:8,es:'std',eh:2,eg:1,mk:'tri',
  mask:(x,y,q)=>circ(x,y,16,5.5,1.4,q)
    ||(y>=5.5&&y<=10&&Math.abs(x-16)<=(1.4+(y-5.5)*0.5)*q)
    ||K_eel(x,y,q,16,10,27,0.32,20,y2=>3.4-(y2-10)*0.04),
  deco:(g,B,P,f,P2)=>{
    if(f%2){px(g,15,11,C8.gekko);px(g,17,11,C8.gekko);}
    [[15,13],[17,16],[15,19],[17,22]].forEach(([x,y])=>px(g,x,y,P[4]));
    [[14,12],[14,15],[14,18],[15,21],[15,24]].forEach(([x,y])=>px(g,x,y,P2[2]));}},

 /* 068 デンキウナギ — 気流特殊 */
 {fi:5,ai:2,sz:'L',cr:'デンキウナギ',en:'放電する',
  sg:'ずんぐりの暗い体。行灯色の稲妻が、二拍だけ走る。腹の橙。',
  col:C8.minamo,col2:C8.andon,cx:16,cy:17,rx:6,ry:11,fy:8,es:'dots',eg:1,ek:'s',
  mask:(x,y,q)=>ell(x,y,16,8.5,3.8,3,q)
    ||K_eel(x,y,q,16,10.5,28,0.3,16,y2=>3.5-(y2-10.5)*0.03),
  deco:(g,B,P,f,P2)=>{
    [[15,12],[15,15],[16,18],[16,21],[17,24]].forEach(([x,y])=>px(g,x,y,P2[2]));
    if(f===1||f===3){
      [[10,12],[9,14],[10,16]].forEach(([x,y])=>px(g,x,y,C8.andon));
      [[22,18],[23,20],[22,22]].forEach(([x,y])=>px(g,x,y,C8.andon));
      px(g,8,13,C8.gekko);px(g,24,21,C8.gekko);}}},

 /* 069 シギウナギ — 側面音 */
 {fi:5,ai:3,sz:'M-',cr:'シギウナギ',en:'嘴が横へ反り返る',
  sg:'糸のような体。上下の嘴がそろって横へ反る(規則5の非対称)。',
  col:C8.moya,col2:C8.gekko,cx:16,cy:16,rx:5,ry:11,fy:9,es:'dots',eg:1,ek:'s',
  mask:(x,y,q)=>circ(x,y,16,10,2.6,q)
    ||seg(x,y,15,8.6,11,5,0.6)||seg(x,y,16.5,9.5,12.5,7.5,0.55)
    ||K_eel(x,y,q,16,11.5,28,0.36,22,y2=>1.5-(y2-11.5)*0.03),
  deco:(g,B,P,f,P2)=>{
    px(g,10,4,P2[3]);px(g,12,7,P2[3]);
    [[15,14],[16,18],[15,22],[16,26]].forEach(([x,y])=>px(g,x,y,P[3]));}},

 /* 070 ダイナンウミヘビ — ふるえ・はじき */
 {fi:5,ai:4,sz:'M+',cr:'ダイナンウミヘビ',en:'体をくねらせ続ける',
  sg:'砂色の一本。縁がちらちらと明滅して、たえまないくねりを刻む。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:16,rx:6,ry:11,fy:7,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>ell(x,y,16,8,3.2,2.8,q)
    ||K_eel(x,y,q,16,10,28,0.33,19,y2=>3.0-(y2-10)*0.04),
  deco:(g,B,P,f,P2)=>{
    [[12,13],[20,15],[12,18],[20,20],[13,23],[19,25]].forEach(([x,y],i)=>{
      if((i+f)%2)px(g,x,y,P[3]);});
    [[15,12],[17,17],[15,21]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,6,P[3]);}},

 /* 072 ヌタウナギ — 鼻 */
 {fi:5,ai:6,sz:'M-',cr:'ヌタウナギ',en:'粘液を出す、まるい口',
  sg:'桃色の鈍い筒。ひげ四本、まるい吸盤の口。粘液がたらりと垂れる。',
  col:C8.sango,col2:C8.moya,cx:16,cy:15,rx:5,ry:10,fy:9,es:'micro',
  mask:(x,y,q)=>ell(x,y,16,9,3.1,2.7,q)
    ||K_eel(x,y,q,16,11,27,0.3,14,y2=>2.8-(y2-11)*0.02),
  deco:(g,B,P,f,P2)=>{
    px(g,13,7,P[2]);px(g,19,7,P[2]);px(g,14,6,P[2]);px(g,18,6,P[2]);
    [[12,14],[20,17],[13,21]].forEach(([x,y])=>px(g,x,y+(f%2),P2[2]));}},

 /* 073 ニシキアナゴ — 微音・韻律 */
 {fi:5,ai:7,sz:'S+',cr:'ニシキアナゴ',en:'白と橙の縞が拍を刻む',
  sg:'チンアナゴの兄弟。白地に橙の縞が、等間隔の拍で並ぶ。',
  col:C8.gekko,col2:C8.sango,cx:16,cy:15,rx:5,ry:11,fy:7,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>{if(y<4||y>27)return false;
    const c=16+(q-1)*24*Math.sin((y-4)*0.30);
    let w;
    if(y<8){const k=clamp((y-3.2)/4.8,0,1);w=4.6*Math.sin(k*1.5708);}
    else w=4.4-Math.min(2.2,(y-8)*0.12);
    return Math.abs(x-c)<=w;},
  deco:(g,B,P,f,P2)=>{const sw=(B.q-1)*24;
    [10,14,18,22,26].forEach(y2=>{
      const c=Math.round(16+sw*Math.sin((y2-4)*0.30));
      const w=4.4-Math.min(2.2,(y2-8)*0.12);
      for(let dx=-3;dx<=3;dx++)if(Math.abs(dx)<=w-0.8)px(g,c+dx,y2,P2[2]);});}},

 /* 074 ウナギ — 接近・流音 */
 {fi:5,ai:8,sz:'L',cr:'ウナギ',en:'もっともなめらかな移動',
  sg:'ゆったり大きな正弦のS。腹の白線と、背のつや。',
  col:C8.minamo,col2:C8.shinju,cx:16,cy:16,rx:6,ry:11,fy:7,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>ell(x,y,16,8.5,3.4,2.9,q)
    ||K_eel(x,y,q,16,10.5,28,0.26,24,y2=>3.1-(y2-10.5)*0.025),
  deco:(g,B,P,f,P2)=>{
    [[15,13],[15,17],[16,21],[17,25]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[17,12],[16,16],[15,20]].forEach(([x,y])=>px(g,x,y,P[4]));
    px(g,15,11,P[2]);}},

 /* 075 ハナヒゲウツボ — 母音 */
 {fi:5,ai:9,sz:'M',cr:'ハナヒゲウツボ',en:'青と黄、鼻先が花のように開く',
  sg:'青い帯の体(縁の正文。体色薄荷はミズクラゲの前例)。黄の鼻先がひらく。',
  col:C8.hakko,col2:C8.andon,cx:16,cy:15,rx:5,ry:11,fy:7,es:'micro',
  mask:(x,y,q)=>circ(x,y,16,7.5,2.6,q)
    ||seg(x,y,15,6.5,12.8,3.5,0.7)||seg(x,y,17,6.5,19.2,3.5,0.7)
    ||K_eel(x,y,q,16,9,28,0.34,20,y2=>1.9-(y2-9)*0.015),
  deco:(g,B,P,f,P2)=>{
    px(g,12,3,P2[3]);px(g,13,4,P2[2]);px(g,20,3,P2[3]);px(g,19,4,P2[2]);
    px(g,16,11,P2[2]);
    [[18,13],[17,17],[15,21],[14,25]].forEach(([x,y])=>px(g,x,y,P2[1]));}},

 /* 076 フクロウナギ — 喉音 */
 {fi:5,ai:10,sz:'M',cr:'フクロウナギ',en:'体のほとんどが口',
  sg:'袋の口の線がぐわりと走り、糸の尾の先に灯がひとつ。',
  col:C8.minamo,col2:C8.moya,cx:16,cy:15,rx:7,ry:11,fy:7,es:'micro',
  mod:{dim:0.16},
  mask:(x,y,q)=>ell(x,y,16,11.5,6.5,5.5,q)
    ||K_eel(x,y,q,16,16.5,27,0.3,10,y2=>0.9),
  deco:(g,B,P,f,P2)=>{
    [[10,12],[12,13],[14,14],[16,14],[18,14],[20,13],[22,12]]
      .forEach(([x,y])=>px(g,x,y,P[0]));
    px(g,13,15,P[1]);px(g,16,16,P[1]);px(g,19,15,P[1]);
    px(g,16,28,(f%2)?C8.hakko:mix(C8.hakko,C8.shinkai,0.5));}},

 /* 077 リュウグウノツカイ — 希少音 */
 {fi:5,ai:11,sz:'XL',cr:'リュウグウノツカイ',en:'銀の帯、めったに姿を見せない',
  sg:'銀の帯が縦にのび、紅の冠と長い鰭条。行灯の紋二つ。',
  col:C8.gekko,col2:C8.sango,cx:16,cy:15,rx:5,ry:11,fy:6,es:'std',eh:3,eg:1,
  mask:(x,y,q)=>ell(x,y,16,6,3.2,2.6,q)
    ||K_eel(x,y,q,16,8,29,0.25,8,y2=>Math.max(1.1,2.8-(y2-8)*0.05)),
  deco:(g,B,P,f,P2)=>{
    [[14,3],[13,2],[16,2],[18,3],[19,2]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,12,1,P2[3]);px(g,16,1,P2[3]);px(g,20,1,P2[3]);
    [[13,20],[12,23],[11,26],[19,22],[20,25]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,12,C8.andon);px(g,18,16,C8.andon);
    [[18,10],[18,14],[17,18],[17,22]].forEach(([x,y])=>px(g,x,y,P2[1]));}},

 /* 078 マアナゴ — 均衡 */
 {fi:5,ai:12,sz:'M+',cr:'マアナゴ',en:'ありふれた一本',
  sg:'素直な一本。側線の白い点が、目立たずならぶ。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:16,rx:5,ry:11,fy:7,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>ell(x,y,16,8.5,3.3,2.8,q)
    ||K_eel(x,y,q,16,10.5,27.5,0.31,17,y2=>2.9-(y2-10.5)*0.03),
  deco:(g,B,P,f,P2)=>{
    [[14,13],[14,16],[15,19],[15,22],[16,25]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,6,P[3]);}}
];
SARARI_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第5便で12体承認・凍結(リュウグウ中層縦立ちも承認) */

/* ══════════ 第6便: ゆらり族の新規12体(092〜104、100マンタ除く) ══════════ */
const YURARI_NEW=[
 /* 092 ネコザメ — 破裂 */
 {fi:7,ai:0,sz:'M+',cr:'ネコザメ',en:'硬い歯で貝を割る',
  sg:'ネコ耳の眉隆起と、大きな乾いた目。硬い歯の△口で貝を割る。',
  col:C8.andon,col2:C8.minamo,cx:16,cy:15,rx:8,ry:10,fy:10,es:'std',eh:3,eg:2,mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,12,6.5,5,q)
    ||circ(x,y,11.5,7.5,1.8,q)||circ(x,y,20.5,7.5,1.8,q)
    ||(y>16&&y<=24&&Math.abs(x-16)<=(5.5-(y-16)*0.45)*q)
    ||seg(x,y,10,17,6,21,1.0)||seg(x,y,22,17,26,21,1.0)
    ||(y>24&&y<=26.5&&Math.abs(x-16)<=(1.8-(y-24)*0.4)*q),
  deco:(g,B,P,f,P2)=>{
    [[11,10],[21,10],[9,14],[23,14],[12,19],[20,19],[14,23],[18,23]]
      .forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,11,6,P[3]);px(g,21,6,P[3]);}},

 /* 093 ノコギリエイ — 破擦 */
 {fi:7,ai:1,sz:'L',cr:'ノコギリエイ',en:'鋸を振る',
  sg:'翼の上に掲げた鋸。歯先がきらり、きしみの一点が明滅する。',
  col:C8.moya,col2:C8.gekko,cx:16,cy:14,rx:11,ry:9,fy:12,es:'slit',eg:2,
  mask:(x,y,q)=>{
    if(Math.abs(x-16)<=1.1&&y>=2&&y<=11)return true;
    if([3,5,7,9].some(k=>Math.abs(y-k)<=0.5&&Math.abs(x-16)<=2.2))return true;
    const nx=(x-16)/10.5;if(Math.abs(nx)>1)return false;
    const yc=15-(q-1)*18*nx*nx, hw=4.8*(1-0.55*nx*nx);
    if(Math.abs(y-yc)<=hw)return true;
    return Math.abs(x-16)<=0.8&&y>19&&y<=25;},
  deco:(g,B,P,f,P2)=>{
    [[13,3],[19,3],[13,7],[19,7]].forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,16,2,P2[2]);
    if(f%2)px(g,18,4,P[4]);
    [[11,14],[16,13],[21,14]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,6,15,P[3]);px(g,26,15,P[3]);}},

 /* 094 コバンザメ — 気流特殊 */
 {fi:7,ai:2,sz:'M',cr:'コバンザメ',en:'吸盤で吸着する',
  sg:'頭の上の吸盤の板(吸いつく気流の器官)と、体側の白い線。',
  col:C8.minamo,col2:C8.gekko,cx:16,cy:15,rx:5,ry:11,fy:9,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>ell(x,y,16,5.5,3.5,1.6,q)
    ||(y>=7&&y<=24&&Math.abs(x-16)<=(3.0-(y-7)*0.08)*q)
    ||(y>24&&y<=27&&(Math.abs(x-14.2)<=0.8||Math.abs(x-17.8)<=0.8)),
  deco:(g,B,P,f,P2)=>{
    [[13,5],[15,5],[17,5],[19,5]].forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,12,6,P2[2]);px(g,20,6,P2[2]);
    [[13,11],[13,15],[14,19],[19,11],[19,15],[18,19]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,27,P[3]);px(g,18,27,P[3]);}},

 /* 095 シュモクザメ — 側面音 */
 {fi:7,ai:3,sz:'L',cr:'シュモクザメ',en:'頭が横へ張り出す',
  sg:'槌の頭が横いっぱいに張り、目は両端(eg:6)。頭の横張りが側面そのもの。',
  col:C8.gekko,col2:C8.minamo,cx:16,cy:14,rx:10,ry:10,fy:7,es:'std',eh:2,eg:6,
  mask:(x,y,q)=>ell(x,y,16,7.5,9.5,2.2,q)
    ||(y>=9&&y<=22&&Math.abs(x-16)<=(3.6-(y-9)*0.14)*q)
    ||seg(x,y,12,13,8,17,0.9)||seg(x,y,20,13,24,17,0.9)
    ||(y>22&&y<=26&&Math.abs(x-16)<=(1.9-(y-22)*0.3)*q),
  deco:(g,B,P,f,P2)=>{
    px(g,7,7,P[3]);px(g,25,7,P[3]);
    px(g,10,9,P2[1]);px(g,22,9,P2[1]);
    [[16,12],[16,16],[16,20]].forEach(([x,y])=>px(g,x,y,P2[2]));}},

 /* 096 シビレエイ — ふるえ・はじき */
 {fi:7,ai:4,sz:'M+',cr:'シビレエイ',en:'電気で震わせる',
  sg:'まるい盤に電気の紋ふたつ。痺れの輪がビリビリ明滅、ジトの目。',
  col:C8.minamo,col2:C8.andon,cx:16,cy:15,rx:8,ry:8,fy:12,es:'dots',eg:2,ek:'j',
  mask:(x,y,q)=>circ(x,y,16,14,7.5,q)
    ||(y>21&&y<=26&&Math.abs(x-16)<=1.2*q),
  deco:(g,B,P,f,P2)=>{
    [[11,12],[12,13],[11,14],[21,12],[20,13],[21,14]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[16,7],[9,11],[23,11],[8,17],[24,17]].forEach(([x,y],i)=>{
      if((i+f)%2)px(g,x,y,P2[1]);});
    px(g,16,26,P[3]);}},

 /* 097 カスザメ — 摩擦 */
 {fi:7,ai:5,sz:'L',cr:'カスザメ',en:'砂に潜り、ざらつく',
  sg:'砂色の平たい翼。鮫肌のざらつきの網と、砂のまだら。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:15,rx:11,ry:7,fy:10,es:'slit',eg:2,
  mask:(x,y,q)=>ell(x,y,16,14,9,5.5,q)
    ||ell(x,y,6.8,15,3.2,4.2,q)||ell(x,y,25.2,15,3.2,4.2,q)
    ||(y>19&&y<=26&&Math.abs(x-16)<=(3-(y-19)*0.28)*q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=11;y2<=17;y2++)for(let x2=10;x2<=22;x2++)
      if(((x2*2+y2)%5)===0)px(g,x2,y2,P[1]);
    [[9,12],[14,10],[20,12],[12,16],[19,17]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,4,15,P[3]);px(g,27,15,P[3]);}},

 /* 098 オオセ — 鼻 */
 {fi:7,ai:6,sz:'M+',cr:'オオセ',en:'口のまわりに房が茂る',
  sg:'口のまわりに房が茂る(縁の正文どおり)。まだらの平頭に一文字の口。',
  col:C8.moya,col2:C8.andon,cx:16,cy:15,rx:9,ry:7,fy:11,es:'slit',eg:2,mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,13,8,4.5,q)
    ||(y>17&&y<=24&&Math.abs(x-16)<=(5-(y-17)*0.42)*q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [[10,16],[12,17],[20,17],[22,16],[8,14],[24,14]].forEach(([x,y],i)=>
      px(g,x,y+((i%2)?o:0),P2[2]));
    px(g,13,9,P2[2]);px(g,19,9,P2[2]);
    [[11,12],[18,11],[14,20],[19,19]].forEach(([x,y])=>px(g,x,y,P2[1]));}},

 /* 099 トラザメ — 微音・韻律 */
 {fi:7,ai:7,sz:'M-',cr:'トラザメ',en:'人魚の財布を産む、小さく静か',
  sg:'等間隔の縞の拍。かたわらに人魚の財布(卵鞘)がひとつ。',
  col:C8.shinju,col2:C8.minamo,cx:16,cy:15,rx:5,ry:10,fy:7,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>circ(x,y,16,8,3.2,q)
    ||(y>=10&&y<=23&&Math.abs(x-16)<=(2.8-(y-10)*0.06)*q)
    ||(y>23&&y<=26&&Math.abs(x-16)<=(1.4-(y-23)*0.25)*q),
  deco:(g,B,P,f,P2)=>{
    [11,14,17,20,23].forEach(y2=>{const w=2.8-(y2-10)*0.06;
      for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)<=w-0.6)px(g,16+dx,y2,P2[1]);});
    [[24,21],[25,21],[26,21],[24,22],[26,22],[24,23],[25,23],[26,23]]
      .forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,25,22,P2[2]);px(g,23,20,P[2]);px(g,27,24,P[2]);}},

 /* 101 ジンベエザメ — 母音 */
 {fi:7,ai:9,sz:'XL',cr:'ジンベエザメ',en:'いちばん大きく口を開く',
  sg:'いちばん大きな平頭に、星のような白点。小さな点目は両端へ、口は横一文字。',
  col:C8.minamo,col2:C8.shinju,cx:16,cy:15,rx:11,ry:10,fy:9,es:'dots',eg:4,ek:'s',mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,11,10.5,5.5,q)
    ||(y>15&&y<=25&&Math.abs(x-16)<=(8.5-(y-15)*0.55)*q)
    ||seg(x,y,9,17,4,22,1.1)||seg(x,y,23,17,28,22,1.1)
    ||(y>25&&y<=28&&Math.abs(x-16)<=1.5*q),
  deco:(g,B,P,f,P2)=>{
    [[9,8],[13,7],[17,7],[21,8],[7,11],[11,10],[16,10],[21,10],[25,11],[10,13],[15,13],[20,13]]
      .forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,4,22,P[3]);px(g,28,22,P[3]);}},

 /* 102 ラブカ — 喉音 */
 {fi:7,ai:10,sz:'L',cr:'ラブカ',en:'六対のえら、原始の姿',
  sg:'六対のえらは三対に約める(規則8)。喉の襞は珊瑚、奥に火照りの一点。',
  col:C8.minamo,col2:C8.sango,cx:16,cy:16,rx:6,ry:11,fy:8,es:'glow',eg:2,
  mod:{dim:0.14},
  mask:(x,y,q)=>ell(x,y,16,8,4,3.2,q)
    ||K_eel(x,y,q,16,10.5,27,0.3,14,y2=>3.2-(y2-10.5)*0.05),
  deco:(g,B,P,f,P2)=>{
    [[12,11],[11,13],[12,15],[20,11],[21,13],[20,15]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,12,(f%2)?C8.andon:mix(C8.andon,C8.shinkai,0.5));
    [[15,18],[16,21],[15,24]].forEach(([x,y])=>px(g,x,y,P[1]));}},

 /* 103 メガマウス — 希少音 */
 {fi:7,ai:11,sz:'L',cr:'メガマウス',en:'発見例そのものが稀',
  sg:'めったに現れない大口。口の縁だけが行灯に灯る(実物の口内反射)。',
  col:C8.moya,col2:C8.andon,cx:16,cy:15,rx:8,ry:10,fy:8,es:'micro',
  mod:{dim:0.10},
  mask:(x,y,q)=>ell(x,y,16,11,7.5,5.5,q)
    ||(y>15&&y<=24&&Math.abs(x-16)<=(5.5-(y-15)*0.4)*q)
    ||(y>24&&y<=27&&Math.abs(x-16)<=(1.8-(y-24)*0.35)*q),
  deco:(g,B,P,f,P2)=>{
    [[10,14],[12,15],[14,16],[16,16],[18,16],[20,15],[22,14]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,15,P2[3]);px(g,18,15,P2[3]);
    px(g,16,26,P[2]);}},

 /* 104 ネムリブカ — 均衡 */
 {fi:7,ai:12,sz:'M+',cr:'ネムリブカ',en:'おとなしく、よく眠る',
  sg:'おとなしい細身に眠そうな細目。鰭の先だけ白い。',
  col:C8.moya,col2:C8.gekko,cx:16,cy:15,rx:6,ry:11,fy:9,es:'slit',eg:2,
  mask:(x,y,q)=>circ(x,y,16,9,3.8,q)
    ||(y>=10.5&&y<=23&&Math.abs(x-16)<=(3.4-(y-10.5)*0.14)*q)
    ||seg(x,y,11,15,7,19,0.9)||seg(x,y,21,15,25,19,0.9)
    ||(y>23&&y<=26.5&&Math.abs(x-16)<=(1.6-(y-23)*0.3)*q),
  deco:(g,B,P,f,P2)=>{
    px(g,7,19,P2[3]);px(g,25,19,P2[3]);px(g,16,26,P2[3]);
    [[14,13],[14,17],[15,21]].forEach(([x,y])=>px(g,x,y,P2[2]));}}
];
YURARI_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第6便で12体承認・凍結(底生4種の例外も承認) */

/* ══════════ 第7便: あおん族の新規12体(079〜091、088ミズクラゲ除く) ══════════ */
const AON_NEW=[
 /* 079 アンドンクラゲ — 破裂 */
 {fi:6,ai:0,sz:'M+',cr:'アンドンクラゲ',en:'箱型、刺胞が発射される',
  sg:'四角い行灯の枠(名のとおり)。触手の先から刺胞が一撃、発射される。',
  col:C8.shinju,col2:C8.andon,cx:16,cy:14,rx:6,ry:9,fy:10,es:'core',nm:1,
  mask:(x,y,q)=>(y>=8&&y<=17&&Math.abs(x-16)<=5.2*q)
    ||ell(x,y,16,8,5,1.6,q)||ell(x,y,16,17,5,1.6,q)
    ||(y>17&&y<=25&&(Math.abs(x-11.5)<=0.6||Math.abs(x-20.5)<=0.6))
    ||(y>17&&y<=22&&(Math.abs(x-14.2)<=0.5||Math.abs(x-17.8)<=0.5)),
  deco:(g,B,P,f,P2)=>{
    [[11,9],[11,12],[11,15],[21,9],[21,12],[21,15],[13,7],[19,7]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,11,17,P2[3]);px(g,21,17,P2[3]);
    px(g,14,22,P[2]);px(g,18,22,P[2]);
    if(f===1){px(g,11,26,C8.andon);px(g,21,24,C8.andon);
      px(g,11,27,mix(C8.andon,C8.shinkai,0.5));}}},

 /* 080 カツオノエボシ — 破擦 */
 {fi:6,ai:1,sz:'L',cr:'カツオノエボシ',en:'浮き袋が擦れる',
  sg:'薄荷の浮き袋に珊瑚の帆冠。袋がきゅっと擦れて鳴る。長い触手の珠。',
  col:C8.hakko,col2:C8.sango,cx:16,cy:14,rx:7,ry:10,fy:9,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,10,6.5,3.8,q)||ell(x,y,16,7,4.5,1.8,q)
    ||(y>13&&y<=27&&Math.abs(x-13)<=0.5)
    ||(y>13&&y<=24&&Math.abs(x-18.5)<=0.5)
    ||(y>13&&y<=21&&Math.abs(x-21)<=0.4),
  deco:(g,B,P,f,P2)=>{
    [[12,6],[14,5],[16,5],[18,5],[20,6]].forEach(([x,y])=>px(g,x,y,P2[2]));
    if(f%2){px(g,12,7,P[4]);px(g,20,7,P[4]);}
    px(g,13,9,P[4]);
    [[13,17],[13,21],[13,25],[18,16],[18,20],[21,15],[21,19]]
      .forEach(([x,y])=>px(g,x,y,P2[1]));}},

 /* 081 カツオノカンムリ — 気流特殊 */
 {fi:6,ai:2,sz:'M+',cr:'カツオノカンムリ',en:'帆で風を受けて進む',
  sg:'まるい盤に、斜めの帆一枚(気流の器官)。縁の房がそよぐ。',
  col:C8.hakko,col2:C8.gekko,cx:16,cy:13,rx:8,ry:8,fy:13,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,15,7.5,3,q)||seg(x,y,13.5,13.5,20.5,6,1.6),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    [[15,12],[17,10],[19,8]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,20,6,P2[3]);
    px(g,9,15,P[3]);px(g,23,15,P[3]);
    px(g,13,18,P[2]);px(g,16,18,P[2]);px(g,19,18,P[2]);
    px(g,10,18+o,P[2]);px(g,22,18-o,P[2]);}},

 /* 082 サカサクラゲ — 側面音 */
 {fi:6,ai:3,sz:'M+',cr:'サカサクラゲ',en:'逆さまに寝そべる',
  sg:'鐘を下に、腕を上に——向きの反転が側面の非対称。芯も低い。',
  col:C8.moya,col2:C8.andon,cx:16,cy:17,rx:8,ry:8,fy:19,es:'core',nm:1,
  mask:(x,y,q)=>(y>=16&&ell(x,y,16,19,7.5,5,q))
    ||seg(x,y,12,16,10,10,0.9)||seg(x,y,14.5,15,14,9,0.9)
    ||seg(x,y,17.5,15,18,9,0.9)||seg(x,y,20,16,22,10,0.9),
  deco:(g,B,P,f,P2)=>{
    [[10,9],[14,8],[18,8],[22,9]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,12,11,P2[1]);px(g,20,11,P2[1]);
    [[10,24],[13,25],[16,25],[19,25],[22,24]].forEach(([x,y])=>px(g,x,y,P[2]));
    px(g,13,20,P2[1]);px(g,19,21,P2[1]);}},

 /* 083 ハナガサクラゲ — ふるえ・はじき */
 {fi:6,ai:4,sz:'M',cr:'ハナガサクラゲ',en:'触手が縮れて震える',
  sg:'花笠の縁で、蛍光の触手先がちらちらと縮れて震える。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:14,rx:8,ry:7,fy:11,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,13,7,5,q)
    ||(y>17&&y<=20&&(Math.abs(x-13)<=0.5||Math.abs(x-19)<=0.5)),
  deco:(g,B,P,f,P2)=>{
    [[9,16],[11,17],[14,18],[18,18],[21,17],[23,16],[8,13],[24,13]]
      .forEach(([x,y],i)=>{if((i+f)%2)px(g,x,y,P2[3]);});
    [[12,10],[16,9],[20,10],[10,13],[22,13]].forEach(([x,y])=>px(g,x,y,P[1]));
    px(g,13,21,P[2]);px(g,19,21,P[2]);}},

 /* 084 ウミエラ — 摩擦 */
 {fi:6,ai:5,sz:'L',cr:'ウミエラ',en:'砂に立つ羽根',
  sg:'砂に立つ一本の羽根。等間隔の枝と棘毛が、流れを濾す。',
  col:C8.sango,col2:C8.shinju,cx:16,cy:16,rx:7,ry:11,fy:4,es:'core',nm:1,
  mask:(x,y,q)=>(Math.abs(x-16)<=1.0&&y>=5&&y<=27)
    ||seg(x,y,16,9,10.5,7,0.7)||seg(x,y,16,9,21.5,7,0.7)
    ||seg(x,y,16,12,10.5,10,0.7)||seg(x,y,16,12,21.5,10,0.7)
    ||seg(x,y,16,15,10.5,13,0.7)||seg(x,y,16,15,21.5,13,0.7)
    ||seg(x,y,16,18,10.5,16,0.7)||seg(x,y,16,18,21.5,16,0.7)
    ||seg(x,y,16,21,10.5,19,0.7)||seg(x,y,16,21,21.5,19,0.7)
    ||ell(x,y,16,26.5,2.2,1.6,q),
  deco:(g,B,P,f,P2)=>{
    [[12,7],[20,7],[11,10],[21,10],[12,13],[20,13],[11,16],[21,16]]
      .forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,11,P[1]);px(g,16,17,P[1]);px(g,16,23,P[1]);}},

 /* 085 タコクラゲ — 鼻 */
 {fi:6,ai:6,sz:'M+',cr:'タコクラゲ',en:'まるく、斑点、もこもこ',
  sg:'まるい傘に白い斑点。腕はもこもこの房(縁の正文どおり)。',
  col:C8.moya,col2:C8.gekko,cx:16,cy:14,rx:8,ry:8,fy:10,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,12,7,5.5,q)
    ||circ(x,y,10.5,18.5,1.3,q)||circ(x,y,13,19.5,1.3,q)||circ(x,y,16,20,1.4,q)
    ||circ(x,y,19,19.5,1.3,q)||circ(x,y,21.5,18.5,1.3,q),
  deco:(g,B,P,f,P2)=>{
    [[12,9],[17,8],[20,11],[13,12],[18,12]].forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,11,18,P[3]);px(g,16,19,P[3]);px(g,21,18,P[3]);}},

 /* 086 カブトクラゲ — 微音・韻律 */
 {fi:6,ai:7,sz:'M',cr:'カブトクラゲ',en:'櫛板が虹色に流れる',
  sg:'櫛板の光が四列を順ぐりに走る——拍そのものが体を流れる。',
  col:C8.shinju,col2:C8.hakko,cx:16,cy:14,rx:6,ry:9,fy:12,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,14,5.5,8.5,q)
    ||ell(x,y,13,7.5,2.2,2,q)||ell(x,y,19,7.5,2.2,2,q),
  deco:(g,B,P,f,P2)=>{
    [12,14,18,20].forEach((x2,k)=>{
      for(let j=0;j<4;j++){const y2=9+j*3;
        px(g,x2,y2,(j===((f+k)&3))?C8.hakko:P2[1]);}});
    px(g,13,6,P[3]);px(g,19,6,P[3]);}},

 /* 087 クダクラゲ — 接近・流音 */
 {fi:6,ai:8,sz:'L',cr:'クダクラゲ',en:'長い群体が流れとして進む',
  sg:'浮きの珠から、数珠の群体が正弦の列で流れてゆく。',
  col:C8.gekko,col2:C8.hakko,cx:16,cy:15,rx:5,ry:11,fy:4,es:'core',nm:1,
  mask:(x,y,q)=>circ(x,y,16,5,2.1,q)
    ||K_eel(x,y,q,16,7,27,0.35,8,y2=>1.0+0.7*Math.abs(Math.sin((y2-8)*0.7))),
  deco:(g,B,P,f,P2)=>{
    [[16,10],[15,14],[16,18],[17,22],[16,26]].forEach(([x,y],i)=>
      px(g,x,y,((i+f)%2)?P2[2]:P2[1]));
    px(g,13,12,P[2]);px(g,19,16,P[2]);px(g,13,20,P[2]);}},

 /* 089 クロカムリクラゲ — 喉音 */
 {fi:6,ai:10,sz:'M+',cr:'クロカムリクラゲ',en:'深海、赤黒い胃',
  sg:'兜の内に、赤黒い胃が透ける(縁の正文)。上に薄荷の灯一点。',
  col:C8.minamo,col2:C8.sango,cx:16,cy:15,rx:7,ry:9,fy:10,es:'core',nm:1,
  mod:{dim:0.14},
  mask:(x,y,q)=>ell(x,y,16,13,6.5,6.2,q)
    ||(y>18.5&&y<=21&&Math.abs(x-16)<=(6.2-(y-18.5)*1.5)*q)
    ||(y>21&&y<=26&&(Math.abs(x-12)<=0.5||Math.abs(x-16)<=0.5||Math.abs(x-20)<=0.5)),
  deco:(g,B,P,f,P2)=>{
    [[15,14],[16,14],[17,14],[15,15],[17,15],[16,16]].forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,16,15,P2[2]);
    [[11,18],[14,19],[18,19],[21,18]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,8,(f%2)?C8.hakko:mix(C8.hakko,C8.shinkai,0.5));}},

 /* 090 ベニクラゲ — 希少音 */
 {fi:6,ai:11,sz:'S+',cr:'ベニクラゲ',en:'若返る、不老不死',
  sg:'小さな鐘に紅の芯。頭上に行灯の輪——若返りの印。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:14,rx:6,ry:8,fy:11,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,12,5,4.5,q)
    ||(y>15.5&&y<=21&&[10,12,14,16,18,20,22].some(ax=>Math.abs(x-ax)<=0.4)),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    blobC(g,16,13,2.5,C8.sango);
    px(g,16,5,C8.andon);px(g,15,6,C8.andon);px(g,17,6,C8.andon);px(g,16,7,C8.andon);
    px(g,10,21+o,P[2]);px(g,22,21-o,P[2]);}},

 /* 091 オワンクラゲ — 均衡 */
 {fi:6,ai:12,sz:'M',cr:'オワンクラゲ',en:'緑に光る、静かな一つ',
  sg:'静かなお椀。縁だけが、緑にほのかに光る(縁の正文)。',
  col:C8.gekko,col2:C8.hakko,cx:16,cy:13,rx:8,ry:6,fy:11,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,13,8,4.5,q),
  deco:(g,B,P,f,P2)=>{
    [[9,15],[12,16],[16,16],[20,16],[23,15]].forEach(([x,y])=>px(g,x,y,P2[1]));
    [[10,17],[13,18],[19,18],[22,17]].forEach(([x,y])=>px(g,x,y,P[2]));
    px(g,13,11,P[4]);}}
];
AON_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第7便で12体承認・凍結(固着・逆さの例外と芯の統一も承認) */

/* ══════════ 第8便: ほお族の新規12体(105〜117、115チョウチンアンコウ除く) ══════════ */
const HOO_NEW=[
 /* 105 ヒウチダイ — 破裂 */
 {fi:8,ai:0,sz:'M+',cr:'ヒウチダイ',en:'火打ち。硬く打つ',
  sg:'深紅の縦楕円。名のとおり、打った瞬間に行灯の火花が散る。',
  col:C8.sango,col2:C8.andon,cx:16,cy:14,rx:7,ry:10,fy:10,es:'std',eh:3,eg:2,mk:'tri',
  mask:(x,y,q)=>ell(x,y,16,14,6.5,7.5,q)
    ||circ(x,y,11,7,1.2,q)||circ(x,y,16,5.8,1.2,q)||circ(x,y,21,7,1.2,q)
    ||(y>21&&y<=24.5&&Math.abs(x-16)<=(1.5+(y-21)*1.1)*q),
  deco:(g,B,P,f,P2)=>{
    if(f===1){px(g,6,10,C8.andon);px(g,7,8,C8.andon);
      px(g,25,10,C8.andon);px(g,24,8,C8.andon);px(g,5,9,C8.gekko);}
    [[13,18],[16,19],[19,18]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,11,6,P[3]);px(g,21,6,P[3]);
    px(g,9,14,P[2]);px(g,23,14,P[2]);}},

 /* 106 キアンコウ — 破擦 */
 {fi:8,ai:1,sz:'L',cr:'キアンコウ',en:'大口を一息に閉じる',
  sg:'平たい大頭に牙の列。一拍だけ口の線がぐっと閉じる。小さな誘い。',
  col:C8.andon,col2:C8.sango,cx:16,cy:15,rx:9,ry:8,fy:10,es:'glow',eg:2,mk:'flat',
  mask:(x,y,q)=>ell(x,y,16,13,8.5,5.5,q)
    ||(y>17&&y<=23&&Math.abs(x-16)<=(5-(y-17)*0.5)*q)
    ||(y>23&&y<=25.5&&Math.abs(x-16)<=1.6*q),
  deco:(g,B,P,f,P2)=>{
    px(g,11,16,C8.gekko);px(g,14,17,C8.gekko);px(g,18,17,C8.gekko);px(g,21,16,C8.gekko);
    if(f===2){[12,14,16,18,20].forEach(x2=>px(g,x2,16,P[0]));}
    px(g,14,7,P[1]);px(g,13,6,P[1]);px(g,12,5,P2[2]);
    [[10,11],[19,12],[13,14]].forEach(([x,y])=>px(g,x,y,P2[1]));}},

 /* 107 オニボウズギス — 気流特殊 */
 {fi:8,ai:2,sz:'M',cr:'オニボウズギス',en:'胃を膨らませて丸ごと飲む',
  sg:'小さな体に大きな胃の袋。中に呑まれた魚影がひとつ透ける。',
  col:C8.minamo,col2:C8.moya,cx:16,cy:15,rx:7,ry:11,fy:7,es:'micro',
  mask:(x,y,q)=>circ(x,y,16,4.5,1.5,q)
    ||(y>=5&&y<=7&&Math.abs(x-16)<=1.1*q)
    ||ell(x,y,16,9.5,3.6,3,q)
    ||(y>11&&y<=14&&Math.abs(x-16)<=1.6*q)
    ||ell(x,y,16,19,6.5,5.5,q),
  deco:(g,B,P,f,P2)=>{
    [[10,17],[22,17],[11,21],[21,21]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[14,18],[15,18],[16,18],[17,18]].forEach(([x,y])=>px(g,x,y,P[0]));
    px(g,18,17,P[0]);px(g,18,19,P[0]);px(g,14,18,P[2]);}},

 /* 108 フリソデウオ — 側面音 */
 {fi:8,ai:3,sz:'M+',cr:'フリソデウオ',en:'薄く側扁した銀の板',
  sg:'薄く側扁した銀の板(thinの透け)。紅の冠と、袖の吹き流し。',
  col:C8.gekko,col2:C8.sango,cx:16,cy:15,rx:5,ry:11,fy:7,es:'std',eh:2,eg:1,
  mod:{thin:1},
  mask:(x,y,q)=>circ(x,y,16,6.5,2.8,q)
    ||(y>=8&&y<=24&&Math.abs(x-16)<=1.9*q)
    ||(y>24&&y<=26&&Math.abs(x-16)<=1.2)
    ||seg(x,y,15,9,11.5,19,0.5)||seg(x,y,17,9,20,16,0.5),
  deco:(g,B,P,f,P2)=>{
    px(g,15,3,P2[2]);px(g,17,3,P2[2]);px(g,16,2,P2[3]);
    [[16,11],[16,15],[16,19]].forEach(([x,y])=>px(g,x,y,P[4]));
    px(g,11,19,P2[3]);px(g,20,16,P2[3]);}},

 /* 109 ハダカイワシ — ふるえ・はじき */
 {fi:8,ai:4,sz:'S+',cr:'ハダカイワシ',en:'発光器がちかちかする',
  sg:'小さな体の腹に発光の点々。不規則にちかちかと震える光。',
  col:C8.minamo,col2:C8.hakko,cx:16,cy:14,rx:5,ry:10,fy:9,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>ell(x,y,16,10,3.4,2.8,q)
    ||(y>=12&&y<=21&&Math.abs(x-16)<=(3.0-(y-12)*0.12)*q)
    ||(y>21&&y<=24&&(Math.abs(x-14.5)<=0.7||Math.abs(x-17.5)<=0.7)),
  deco:(g,B,P,f,P2)=>{
    [[14,13],[15,15],[14,17],[15,19],[17,14],[18,16],[17,18]]
      .forEach(([x,y],i)=>px(g,x,y,(((i*3+f)%4)<2)?C8.hakko:P2[1]));
    px(g,14,23,P[3]);px(g,18,23,P[3]);}},

 /* 110 ソコダラ — 摩擦 */
 {fi:8,ai:5,sz:'L',cr:'ソコダラ',en:'ざらついた鱗、深海の常連',
  sg:'大きな頭から底を擦る長い尾へ。ざらつく鱗の網と、顎ひげ一本。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:16,rx:6,ry:11,fy:9,es:'dots',eg:2,ek:'l',
  mask:(x,y,q)=>ell(x,y,16,10,5,4.2,q)
    ||(y>=13&&y<=27&&Math.abs(x-16)<=Math.max(0.6,4.2-(y-13)*0.27)*q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=8;y2<=12;y2++)for(let x2=12;x2<=20;x2++)
      if(((x2*2+y2)%5)===0)px(g,x2,y2,P[1]);
    px(g,16,15,P[2]);px(g,16,16,P[2]);
    px(g,14,11,P2[2]);px(g,18,11,P2[2]);
    px(g,16,27,P[3]);}},

 /* 111 ニュウドウカジカ — 鼻 */
 {fi:8,ai:6,sz:'L',cr:'ニュウドウカジカ',en:'ぶよぶよの、しょげた顔',
  sg:'ぶよぶよのたるみと大きな鼻。ハの字の眉、ジト目に一文字——しょげ顔。',
  col:C8.sango,col2:C8.moya,cx:16,cy:16,rx:8,ry:8,fy:11,es:'dots',eg:2,ek:'j',mk:'flat',
  mod:{dim:0.05},
  mask:(x,y,q)=>ell(x,y,16,15,7.5,6.5,q)
    ||ell(x,y,13,21.5,3,2,q)||ell(x,y,19,21.5,3,2,q)
    ||ell(x,y,16,13,2.1,2.6,q),
  deco:(g,B,P,f,P2)=>{
    px(g,16,11,P[3]);
    px(g,12,9,P[1]);px(g,20,9,P[1]);
    [[11,19],[21,19],[14,23],[18,23]].forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,11,16,P2[2]);px(g,21,16,P2[2]);}},

 /* 112 ヒカリキンメダイ — 微音・韻律 */
 {fi:8,ai:7,sz:'M',cr:'ヒカリキンメダイ',en:'目の下の光を点滅させる',
  sg:'目の下の発光器が、二拍点いて二拍消える——規則の点滅。',
  col:C8.minamo,col2:C8.hakko,cx:16,cy:14,rx:6,ry:9,fy:9,es:'micro',
  mask:(x,y,q)=>ell(x,y,16,12,5.5,4.6,q)
    ||(y>16&&y<=21&&Math.abs(x-16)<=(3.4-(y-16)*0.35)*q)
    ||(y>21&&y<=24&&(Math.abs(x-14.6)<=0.7||Math.abs(x-17.4)<=0.7)),
  deco:(g,B,P,f,P2)=>{
    const lit=(f<2);
    [[12,11],[13,11],[19,11],[20,11]].forEach(([x,y])=>
      px(g,x,y,lit?C8.hakko:P2[1]));
    px(g,16,8,P[3]);}},

 /* 113 サケガシラ — 接近・流音 */
 {fi:8,ai:8,sz:'L',cr:'サケガシラ',en:'帯のように漂う',
  sg:'銀の帯がゆるい正弦で漂う。頭に紅のしるし二点。',
  col:C8.gekko,col2:C8.moya,cx:16,cy:15,rx:5,ry:11,fy:7,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>ell(x,y,16,6.5,2.9,2.4,q)
    ||K_eel(x,y,q,16,8.5,27,0.24,16,y2=>2.4-(y2-8.5)*0.02),
  deco:(g,B,P,f,P2)=>{
    px(g,15,3,C8.sango);px(g,17,3,C8.sango);
    [[16,11],[15,15],[16,19],[17,23]].forEach(([x,y])=>px(g,x,y,P[4]));
    [[14,12],[14,17],[15,22]].forEach(([x,y])=>px(g,x,y,P2[2]));}},

 /* 114 アカマンボウ — 母音 */
 {fi:8,ai:9,sz:'L',cr:'アカマンボウ',en:'まるく大きく、赤い',
  sg:'まるく大きく赤い円盤に、星のような白斑。ひれをひろげる。',
  col:C8.sango,col2:C8.gekko,cx:16,cy:15,rx:9,ry:10,fy:11,es:'std',eh:2,eg:2,
  mask:(x,y,q)=>ell(x,y,16,14,8,8,q)
    ||seg(x,y,9,13,5,10,1.0)||seg(x,y,23,13,27,10,1.0)
    ||(y>22&&y<=25.5&&Math.abs(x-16)<=(1.6+(y-22)*0.9)*q),
  deco:(g,B,P,f,P2)=>{
    [[11,10],[15,8],[20,10],[9,14],[14,13],[19,14],[23,15],[12,18],[17,17],[21,19]]
      .forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,5,10,P[4]);px(g,27,10,P[4]);}},

 /* 116 オオグチボヤ — 希少音 */
 {fi:8,ai:11,sz:'M+',cr:'オオグチボヤ',en:'大口を開けて待つ、深海のホヤ',
  sg:'大口の闇をひらいて待つ、茎の上のホヤ。頬に行灯の紋ひとつ。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:14,rx:7,ry:10,fy:7,es:'micro',nm:1,
  mod:{dim:0.08},
  mask:(x,y,q)=>ell(x,y,16,10.5,6.5,5,q)
    ||(Math.abs(x-16)<=1.2&&y>14&&y<=25)||ell(x,y,16,26,2.6,1.7,q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=8;y2<=13;y2++){
      const hw=4.8*Math.sqrt(Math.max(0,1-((y2+0.5-10.5)/3.6)**2));
      for(let x2=Math.ceil(16-hw);x2<=16+hw;x2++)
        px(g,x2,y2,((x2+y2)&1)?P[0]:C8.shinkai);}
    [[10,8],[13,7],[19,7],[22,8],[9,11],[23,11]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,21,13,C8.andon);
    px(g,16,18,P[1]);px(g,16,22,P[1]);}},

 /* 117 キンメダイ — 均衡 */
 {fi:8,ai:12,sz:'M+',cr:'キンメダイ',en:'大きな金の目',
  sg:'ありふれた深海の紅。ただし目だけは大きく、金に縁どられる(縁の正文)。',
  col:C8.sango,col2:C8.shinju,cx:16,cy:15,rx:7,ry:9,fy:10,es:'std',eh:3,eg:2,
  mask:(x,y,q)=>ell(x,y,16,13,6,5.5,q)
    ||(y>17.5&&y<=22&&Math.abs(x-16)<=(3.6-(y-17.5)*0.4)*q)
    ||(y>22&&y<=25&&(Math.abs(x-14.4)<=0.8||Math.abs(x-17.6)<=0.8)),
  deco:(g,B,P,f,P2)=>{
    px(g,11,10,C8.andon);px(g,20,10,C8.andon);
    px(g,11,11,mix(C8.andon,C8.shinkai,0.4));px(g,20,11,mix(C8.andon,C8.shinkai,0.4));
    [[13,17],[16,18],[19,17]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,24,P[3]);px(g,18,24,P[3]);}}
];
HOO_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第8便で12体承認・凍結(中層・固着の例外4種も承認) */

/* ══════════ 第9便: もにょ族の新規9体(053〜065、056・059・060・065除く) ══════════ */
const MONYO_NEW=[
 /* 053 ハコフグ — 破裂 */
 {fi:4,ai:0,sz:'M',cr:'ハコフグ',en:'硬い箱の体',
  sg:'角の丸い硬い箱に黒点。破裂列の「硬い一点」を体まるごとで。',
  col:C8.andon,col2:C8.minamo,cx:16,cy:14,rx:6,ry:8,fy:10,es:'std',eh:2,eg:1,
  mask:(x,y,q)=>(y>=8&&y<=18&&Math.abs(x-16)<=5.5*q)
    ||ell(x,y,16,8,5.2,1.5,q)||ell(x,y,16,18,5.2,1.5,q)
    ||(y>18&&y<=21.5&&Math.abs(x-16)<=(1.1+(y-18)*0.75)*q),
  deco:(g,B,P,f,P2)=>{
    [[12,10],[19,9],[14,13],[20,14],[12,16],[17,16]].forEach(([x,y])=>px(g,x,y,P2[1]));
    [[11,9],[21,9],[11,17],[21,17]].forEach(([x,y])=>px(g,x,y,P[3]));
    px(g,9,14,P[2]);px(g,23,14,P[2]);
    px(g,14,21,P[3]);px(g,18,21,P[3]);}},

 /* 054 ブダイ — 破擦 */
 {fi:4,ai:1,sz:'M+',cr:'ブダイ',en:'珊瑚をかじる音',
  sg:'白い嘴の歯がのぞき、かじりの一拍がきしむ。',
  col:C8.sango,col2:C8.gekko,cx:16,cy:14,rx:7,ry:8,fy:10,es:'std',eh:2,eg:2,
  mask:(x,y,q)=>ell(x,y,16,13,6.5,5.5,q)||ell(x,y,16,17.5,2.7,1.9,q)
    ||(y>18.5&&y<=22.5&&Math.abs(x-16)<=(1.4+(y-18.5)*0.85)*q)
    ||seg(x,y,10,14,7,17,0.8)||seg(x,y,22,14,25,17,0.8),
  deco:(g,B,P,f,P2)=>{
    [[15,17],[17,17],[15,18],[17,18]].forEach(([x,y])=>px(g,x,y,P2[3]));
    if(f%2){px(g,13,18,P[4]);px(g,19,18,P[4]);}
    px(g,12,11,P2[2]);px(g,20,12,P2[2]);
    px(g,7,17,P[3]);px(g,25,17,P[3]);}},

 /* 055 テッポウウオ — 気流特殊 */
 {fi:4,ai:2,sz:'M',cr:'テッポウウオ',en:'水鉄砲を撃つ',
  sg:'上を狙う細身。水滴の直線が飛び、行灯色の羽虫が的。',
  col:C8.gekko,col2:C8.minamo,cx:16,cy:15,rx:5,ry:10,fy:9,es:'std',eh:2,eg:1,mk:'tri',
  mask:(x,y,q)=>circ(x,y,16,6.5,1.7,q)
    ||(y>=6.5&&y<=11&&Math.abs(x-16)<=(1.7+(y-6.5)*0.45)*q)
    ||ell(x,y,16,16,3.9,6,q)
    ||(y>21.5&&y<=24.5&&(Math.abs(x-14.6)<=0.8||Math.abs(x-17.4)<=0.8)),
  deco:(g,B,P,f,P2)=>{
    [[13,12],[19,12],[13,16],[19,16],[14,19],[18,19]].forEach(([x,y])=>px(g,x,y,P2[1]));
    if(f<3)px(g,22,1,C8.andon);
    if(f===1||f===2){px(g,18,4,C8.gekko);px(g,19,2,C8.gekko);
      px(g,20,0,mix(C8.gekko,C8.shinkai,0.3));}}},

 /* 057 ホウボウ — ふるえ・はじき */
 {fi:4,ai:4,sz:'M+',cr:'ホウボウ',en:'鰾を鳴らして「ぐうぐう」鳴く',
  sg:'喉もとがぐうぐうと震える。青紋の翼と、歩くための指の鰭。',
  col:C8.sango,col2:C8.hakko,cx:16,cy:15,rx:10,ry:9,fy:9,es:'std',eh:2,eg:2,
  mask:(x,y,q)=>ell(x,y,16,12,5,4.5,q)
    ||(y>16&&y<=19&&Math.abs(x-16)<=3.2*q)
    ||ell(x,y,8,15.5,4.3,3.4,q)||ell(x,y,24,15.5,4.3,3.4,q)
    ||seg(x,y,12.5,19,10.5,23.5,0.7)||seg(x,y,14.5,19.5,13.5,24,0.7)
    ||seg(x,y,19.5,19,21.5,23.5,0.7)||seg(x,y,17.5,19.5,18.5,24,0.7),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,6,15,C8.hakko);px(g,26,15,C8.hakko);
    [[5,14],[8,13],[11,15],[21,15],[24,13],[27,14]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,14,15,(f%2)?P[3]:P[1]);px(g,18,15,(f%2)?P[1]:P[3]);
    px(g,10,24+o,P[3]);px(g,13,25-o,P[3]);
    px(g,22,24-o,P[3]);px(g,19,25+o,P[3]);}},

 /* 058 カワハギ — 摩擦 */
 {fi:4,ai:5,sz:'M',cr:'カワハギ',en:'ざらざらの皮',
  sg:'ヤスリの皮の網。頭の角一本、おちょぼ口にジト目のとぼけ顔。',
  col:C8.moya,col2:C8.andon,cx:16,cy:14,rx:6,ry:9,fy:11,es:'dots',eg:1,ek:'j',
  mask:(x,y,q)=>ell(x,y,16,14,5.5,6.5,q)
    ||(Math.abs(x-16)<=0.7&&y>=5&&y<=8.5)
    ||ell(x,y,16,21.5,1.8,1.6,q)
    ||(y>22.5&&y<=25&&Math.abs(x-16)<=(1.1+(y-22.5)*0.8)*q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=10;y2<=18;y2++)for(let x2=12;x2<=20;x2++)
      if(((x2+y2*2)%4)===0)px(g,x2,y2,P[1]);
    [[13,12],[19,13],[14,17],[18,16]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,4,P[3]);px(g,16,20,P[3]);}},

 /* 061 タチウオ — 接近・流音 */
 {fi:4,ai:8,sz:'L',cr:'タチウオ',en:'銀の帯が立ったまま滑る',
  sg:'鏡の銀帯が、立ったまま糸の尾までなめらかに。牙二本。',
  col:C8.gekko,col2:C8.minamo,cx:16,cy:15,rx:5,ry:11,fy:5,es:'slit',eg:1,
  mask:(x,y,q)=>ell(x,y,16,6,2.7,2.4,q)
    ||K_eel(x,y,q,16,8,28,0.2,6,y2=>Math.max(0.4,2.4-(y2-8)*0.1)),
  deco:(g,B,P,f,P2)=>{
    px(g,14,8,P2[1]);px(g,18,8,P2[1]);
    [[16,10],[16,14],[16,18],[16,22]].forEach(([x,y])=>px(g,x,y,P[4]));
    [[14,11],[14,16],[15,21]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,16,27,P[3]);}},

 /* 062 ミノカサゴ — 母音 */
 {fi:4,ai:9,sz:'L',cr:'ミノカサゴ',en:'ひれを大きく開く',
  sg:'棘条の扇を全方位に大きくひらく。紅白の帯が体と棘に。',
  col:C8.sango,col2:C8.gekko,cx:16,cy:15,rx:10,ry:10,fy:12,es:'std',eh:2,eg:2,
  mask:(x,y,q)=>ell(x,y,16,15,5,4.5,q)
    ||seg(x,y,16,10.5,16,4.5,0.6)||seg(x,y,13,11,9.5,5.5,0.6)||seg(x,y,19,11,22.5,5.5,0.6)
    ||seg(x,y,11.5,13,5.5,10,0.6)||seg(x,y,20.5,13,26.5,10,0.6)
    ||seg(x,y,12,18,7.5,22,0.6)||seg(x,y,20,18,24.5,22,0.6)
    ||(y>19&&y<=23&&Math.abs(x-16)<=(1.4+(y-19)*0.7)*q),
  deco:(g,B,P,f,P2)=>{
    [[16,7],[11,8],[21,8],[8,12],[24,12],[9,20],[23,20]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[16,4],[9,5],[23,5],[5,10],[27,10],[7,22],[25,22]].forEach(([x,y])=>px(g,x,y,P[3]));
    [[13,13],[16,12],[19,13],[14,17],[18,17]].forEach(([x,y])=>px(g,x,y,P2[2]));
    px(g,13,23,P[3]);px(g,19,23,P[3]);}},

 /* 063 デメニギス — 喉音 */
 {fi:4,ai:10,sz:'M+',cr:'デメニギス',en:'透明な頭、緑の目',
  sg:'透明な頭の帽子の内に、緑の管状眼が透ける(発光の目)。',
  col:C8.minamo,col2:C8.shinju,cx:16,cy:15,rx:6,ry:10,fy:8,es:'glow',eg:1,
  mod:{dim:0.10},
  mask:(x,y,q)=>ell(x,y,16,9,5,3.8,q)||ell(x,y,16,17,5.5,5,q)
    ||seg(x,y,11,17,8,20,0.8)||seg(x,y,21,17,24,20,0.8)
    ||(y>21.5&&y<=24.5&&Math.abs(x-16)<=(1.2+(y-21.5)*0.6)*q),
  deco:(g,B,P,f,P2)=>{
    for(let y2=6;y2<=12;y2++){
      const hw=5*Math.sqrt(Math.max(0,1-((y2+0.5-9)/3.8)**2));
      for(let x2=Math.ceil(16-hw);x2<=16+hw;x2++)
        px(g,x2,y2,((x2+y2)&1)?P2[1]:P2[2]);}
    px(g,11,6,P2[3]);px(g,16,5,P2[3]);px(g,21,6,P2[3]);
    px(g,13,15,P[3]);}},

 /* 064 シーラカンス — 希少音 */
 {fi:4,ai:11,sz:'L',cr:'シーラカンス',en:'生きた化石',
  sg:'白斑の古代魚。丸い柄つきの肉鰭が四つ、行灯の紋二つ——化石三兄弟の三番目。',
  col:C8.minamo,col2:C8.shinju,cx:16,cy:15,rx:8,ry:10,fy:10,es:'std',eh:3,eg:2,
  mask:(x,y,q)=>ell(x,y,16,14,7,6,q)
    ||seg(x,y,10,17,7,20.5,1.0)||circ(x,y,6.5,21.5,1.7,q)
    ||seg(x,y,22,17,25,20.5,1.0)||circ(x,y,25.5,21.5,1.7,q)
    ||circ(x,y,11,23.5,1.4,q)||circ(x,y,21,23.5,1.4,q)
    ||(y>19.5&&y<=24&&Math.abs(x-16)<=2.2*q)||circ(x,y,16,25,1.2,q),
  deco:(g,B,P,f,P2)=>{
    [[12,10],[18,9],[20,13],[11,15],[16,16],[21,17]].forEach(([x,y])=>px(g,x,y,P2[3]));
    px(g,13,12,C8.andon);px(g,19,15,C8.andon);
    px(g,6,21,P[3]);px(g,26,21,P[3]);px(g,16,26,P[3]);}}
];
MONYO_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 第9便で9体承認・凍結(縦立ち・指歩きの例外も承認) */

/* ══════════ 最終・第10便: しん族の13体(118〜130、承認済み成体なし) ══════════ */
const SHIN_NEW=[
 /* 118 カイアシ類 — 破裂 */
 {fi:9,ai:0,sz:'XS',cr:'カイアシ類',en:'一瞬で跳ねる',
  sg:'雫の体に橙の油球ひとつ。跳んだ一瞬だけ、後ろに残像が走る。',
  col:C8.shinju,col2:C8.andon,cx:16,cy:14,rx:6,ry:8,fy:10,es:'mono',
  mask:(x,y,q)=>ell(x,y,16,14,3.2,4.5,q)
    ||seg(x,y,14,10,7,7,0.7)||seg(x,y,18,10,25,7,0.7)
    ||seg(x,y,15,18,13,23,0.4)||seg(x,y,17,18,19,23,0.4),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,16,13,C8.andon);
    px(g,7,6+o,P[3]);px(g,25,6-o,P[3]);
    px(g,13,24,P[2]);px(g,19,24,P[2]);
    if(f===1){px(g,16,25,P[4]);px(g,16,27,P[3]);}}},

 /* 119 カメガイ — 破擦 */
 {fi:9,ai:1,sz:'S',cr:'カメガイ',en:'殻を持つ翼足類。クリオネの餌',
  sg:'小さな殻に白い翼。閉じてはひらく——となりの卓の天使に狙われる身。',
  col:C8.moya,col2:C8.shinju,cx:16,cy:14,rx:6,ry:8,fy:10,es:'micro',
  mask:(x,y,q)=>circ(x,y,16,10.5,2.6,q)
    ||(y>=12&&y<=21&&Math.abs(x-16)<=(2.8-(y-12)*0.22)*q)
    ||ell(x,y,11,11,3.2,2.2,q)||ell(x,y,21,11,3.2,2.2,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    for(let y2=10;y2<=12;y2++)for(let x2=8;x2<=13;x2++)
      if(((x2+y2)&1)===0&&ell(x2+0.5,y2+0.5,11,11,3.2,2.2,1))px(g,x2,y2,P2[2]);
    for(let y2=10;y2<=12;y2++)for(let x2=19;x2<=24;x2++)
      if(((x2+y2)&1)===0&&ell(x2+0.5,y2+0.5,21,11,3.2,2.2,1))px(g,x2,y2,P2[2]);
    px(g,8,10+o,P2[3]);px(g,24,10-o,P2[3]);
    px(g,15,15,P[1]);px(g,16,18,P[1]);}},

 /* 120 ホウサンチュウ — 気流特殊 */
 {fi:9,ai:2,sz:'S',cr:'ホウサンチュウ',en:'ガラスの骨格から軸足を射出',
  sg:'ガラスの星。八方の軸足と、薄荷の格子。芯がひとつ灯る。',
  col:C8.gekko,col2:C8.hakko,cx:16,cy:15,rx:7,ry:8,fy:13,es:'core',nm:1,
  mask:(x,y,q)=>circ(x,y,16,15,3,q)
    ||seg(x,y,16,12,16,7,0.6)||seg(x,y,16,18,16,23,0.6)
    ||seg(x,y,13,15,8,15,0.6)||seg(x,y,19,15,24,15,0.6)
    ||seg(x,y,14,13,10,9,0.55)||seg(x,y,18,13,22,9,0.55)
    ||seg(x,y,14,17,10,21,0.55)||seg(x,y,18,17,22,21,0.55),
  deco:(g,B,P,f,P2)=>{
    [[15,14],[17,14],[15,16],[17,16]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[16,6],[16,24],[7,15],[25,15],[9,8],[23,8],[9,22],[23,22]]
      .forEach(([x,y])=>px(g,x,y,P[3]));}},

 /* 121 タルマワシ — 側面音 */
 {fi:9,ai:3,sz:'S+',cr:'タルマワシ',en:'樽の片側に取りつく',
  sg:'透明な樽の、片側にだけ取りつく住人(正文どおりの非対称)。',
  col:C8.shinju,col2:C8.moya,cx:15,cy:16,rx:6,ry:8,fy:13,es:'mono',nm:1,
  mask:(x,y,q)=>(y>=10&&y<=22&&Math.abs(x-16)>=3.2*q&&Math.abs(x-16)<=4.6*q)
    ||ell(x,y,16,10,4.6,1.2,q)||ell(x,y,16,22,4.6,1.2,q)
    ||ell(x,y,15,15,2.8,2.4,q)||(y>16&&y<=19&&Math.abs(x-14.5)<=1.2*q),
  deco:(g,B,P,f,P2)=>{
    [[12,12],[12,15],[12,18],[20,12],[20,15],[20,18]].forEach(([x,y])=>px(g,x,y,P2[1]));
    px(g,13,10,P2[2]);px(g,19,10,P2[2]);px(g,13,22,P2[2]);px(g,19,22,P2[2]);
    px(g,14,18,P[1]);px(g,15,19,P[1]);}},

 /* 122 ワムシ — ふるえ・はじき */
 {fi:9,ai:4,sz:'XS',cr:'ワムシ',en:'繊毛の輪が回り続ける',
  sg:'頭の二つの車輪で繊毛が回りつづける。眼点は紅ひとつ。',
  col:C8.andon,col2:C8.shinju,cx:16,cy:15,rx:6,ry:8,fy:12,es:'micro',
  mask:(x,y,q)=>circ(x,y,13.5,10,2.2,q)||circ(x,y,18.5,10,2.2,q)
    ||(y>=12&&y<=20&&Math.abs(x-16)<=(3-(y-12)*0.22)*q)
    ||(Math.abs(x-16)<=0.7&&y>20&&y<=24),
  deco:(g,B,P,f,P2)=>{
    const L=[[11.5,9],[13.5,8],[15.5,9],[12,11],[15,11],[13.5,12]];
    const R=[[16.5,9],[18.5,8],[20.5,9],[17,11],[20,11],[18.5,12]];
    L.forEach(([x,y],i)=>px(g,Math.round(x),y,((i+f)%3===0)?P2[3]:P2[1]));
    R.forEach(([x,y],i)=>px(g,Math.round(x),y,((i+f+1)%3===0)?P2[3]:P2[1]));
    px(g,16,11,C8.sango);
    px(g,15,24,P[2]);px(g,17,24,P[2]);}},

 /* 123 オタマボヤ — 摩擦 */
 {fi:9,ai:5,sz:'M-',cr:'オタマボヤ',en:'粘液の家を作り、また捨てる',
  sg:'泡の家の濾し網の中に、珊瑚色のオタマがひとり。家は使い捨て。',
  col:C8.gekko,col2:C8.sango,cx:14,cy:14,rx:8,ry:8,fy:13,es:'micro',nm:1,
  mask:(x,y,q)=>{const d=Math.hypot(x-16,y-14);
    return (d>=6.3*q&&d<=7.5*q)||ell(x,y,14,14,2.6,2,q)
      ||seg(x,y,15.5,15.5,20,18,0.8)||seg(x,y,20,18,17.5,20.5,0.7);},
  deco:(g,B,P,f,P2)=>{
    [[13,13],[14,13],[13,14],[14,14],[15,15]].forEach(([x,y])=>px(g,x,y,P2[2]));
    [[17,16],[18,17],[19,18],[18,20]].forEach(([x,y])=>px(g,x,y,P2[1]));
    [[11,9],[21,9],[9,14],[23,14],[11,19],[21,19]].forEach(([x,y])=>px(g,x,y,P[1]));}},

 /* 124 サルパ — 鼻 */
 {fi:9,ai:6,sz:'S+',cr:'サルパ',en:'透明の樽、まるい',
  sg:'透ける樽(thin)。筋帯の環と、芯の点だけ——まるさで語る。',
  col:C8.shinju,col2:C8.hakko,cx:16,cy:15,rx:6,ry:8,fy:12,es:'core',nm:1,
  mod:{thin:1},
  mask:(x,y,q)=>(y>=9&&y<=21&&Math.abs(x-16)<=4.2*q)
    ||ell(x,y,16,9,3.9,1.4,q)||ell(x,y,16,21,3.9,1.4,q),
  deco:(g,B,P,f,P2)=>{
    [11,14,17,20].forEach(y2=>{px(g,13,y2,P2[1]);px(g,16,y2,P2[1]);px(g,19,y2,P2[1]);});
    px(g,12,9,P2[2]);px(g,20,9,P2[2]);px(g,12,21,P2[2]);px(g,20,21,P2[2]);}},

 /* 125 クリオネ(成体・試作) — 微音・韻律 ★ 里帰り方式「このまま少し育つ」案 */
 {fi:9,ai:7,sz:'S',cr:'クリオネ',en:'静かな羽ばたき ※里帰り方式は要決定',
  sg:'幼体よりひとまわり育った流氷の天使。翼が静かな拍で羽ばたく。内に紅の玉。バッカルコーンは仕舞ったまま。',
  col:C8.gekko,col2:C8.sango,cx:16,cy:15,rx:7,ry:9,fy:9,es:'micro',
  mask:(x,y,q)=>circ(x,y,16,9.5,2.7,q)
    ||ell(x,y,16,15,3.6,5.5,q)
    ||ell(x,y,10.5,13,3.4,2.4,q)||ell(x,y,21.5,13,3.4,2.4,q)
    ||(y>19.5&&y<=22.5&&Math.abs(x-16)<=(1.4-(y-19.5)*0.35)*q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    px(g,16,15,P2[2]);px(g,15,16,P2[2]);px(g,16,17,P2[2]);
    px(g,14,7,P[2]);px(g,18,7,P[2]);px(g,14,6,P[3]);px(g,18,6,P[3]);
    px(g,8,12+o,P[4]);px(g,24,12-o,P[4]);
    px(g,7,13+o,P[3]);px(g,25,13-o,P[3]);
    px(g,16,23,P[3]);}},

 /* 126 ヒカリボヤ — 接近・流音 */
 {fi:9,ai:8,sz:'M-',cr:'ヒカリボヤ',en:'光る群体が流れる',
  sg:'薄荷の火の筒。個虫の灯が列を順に流れてゆく。',
  col:C8.hakko,col2:C8.gekko,cx:16,cy:15,rx:5,ry:11,fy:4,es:'core',nm:1,
  mask:(x,y,q)=>ell(x,y,16,6,2.6,1.4,q)
    ||K_eel(x,y,q,16,7,26,0.28,10,y2=>2.2),
  deco:(g,B,P,f,P2)=>{
    [[15,9],[17,12],[15,15],[17,18],[15,21],[17,24]].forEach(([x,y],i)=>
      px(g,x,y,(((i+f)%3)===0)?C8.gekko:P2[1]));
    px(g,14,6,P2[2]);px(g,18,6,P2[2]);}},

 /* 127 ゾウクラゲ — 母音 */
 {fi:9,ai:9,sz:'S+',cr:'ゾウクラゲ',en:'透明で大きな目、優雅',
  sg:'透ける体(thin)に象の鼻。族でただひとつの、大きくひらいた標準の目。',
  col:C8.gekko,col2:C8.moya,cx:17,cy:15,rx:7,ry:7,fy:12,es:'std',eh:2,eg:1,
  mod:{thin:1},
  mask:(x,y,q)=>ell(x,y,17,14,5.5,3.6,q)
    ||seg(x,y,12.5,13,7,10.5,1.0)||circ(x,y,6.5,10,1.2,q)
    ||ell(x,y,17,19,2.8,2.2,q)||seg(x,y,21.5,15,25,18,0.7),
  deco:(g,B,P,f,P2)=>{
    px(g,18,14,P2[1]);px(g,19,15,P2[1]);
    px(g,6,10,P[3]);px(g,25,18,P[2]);
    px(g,15,20,P2[2]);}},

 /* 128 ヤムシ — 喉音 */
 {fi:9,ai:10,sz:'S',cr:'ヤムシ',en:'透明な矢、暗い底にもいる',
  sg:'透ける矢(thin)。頭の顎毛が喉の武装、飲み込みの火照りが一点。',
  col:C8.gekko,col2:C8.minamo,cx:16,cy:15,rx:5,ry:11,fy:6,es:'micro',
  mod:{thin:1},
  mask:(x,y,q)=>circ(x,y,16,6.5,2.7,q)
    ||(y>=8&&y<=25&&Math.abs(x-16)<=(1.5-(y-8)*0.02)*q)
    ||ell(x,y,13.5,17,1.2,2.8,q)||ell(x,y,18.5,17,1.2,2.8,q)
    ||ell(x,y,16,25.5,1.8,1.5,q),
  deco:(g,B,P,f,P2)=>{
    px(g,13,5,P2[1]);px(g,12,4,P2[1]);px(g,19,5,P2[1]);px(g,20,4,P2[1]);
    px(g,16,9,mix(C8.andon,C8.shinkai,0.45));
    px(g,13,17,P2[2]);px(g,19,17,P2[2]);}},

 /* 129 ミジンウキマイマイ — 希少音 */
 {fi:9,ai:11,sz:'XS',cr:'ミジンウキマイマイ',en:'海の蝶。酸で殻が溶ける',
  sg:'小さな渦の殻に翼二枚。酸に溶けゆく身の上——だから稀。行灯の紋ひとつ。',
  col:C8.shinju,col2:C8.sango,cx:16,cy:14,rx:6,ry:6,fy:12,es:'micro',
  mask:(x,y,q)=>circ(x,y,16,15,3.2,q)
    ||ell(x,y,11.5,12.5,2.4,1.6,q)||ell(x,y,20.5,12.5,2.4,1.6,q),
  deco:(g,B,P,f,P2)=>{const o=wob(f);
    for(let a=0;a<6;a++){const t=a/6*3.6+1.4,r=0.8+a*0.36;
      px(g,Math.round(16+Math.cos(t)*r),Math.round(15+Math.sin(t)*r),P[1]);}
    px(g,16,11,C8.andon);
    px(g,9,12+o,P2[2]);px(g,23,12-o,P2[2]);}},

 /* 130 ヤコウチュウ — 均衡 */
 {fi:9,ai:12,sz:'S',cr:'ヤコウチュウ',en:'ありふれて、青く光る',
  sg:'ありふれた一粒の球。縁が二点だけ、青くほのか(正文)。触手一本。',
  col:C8.moya,col2:C8.hakko,cx:16,cy:15,rx:6,ry:6,fy:13,es:'core',nm:1,
  mask:(x,y,q)=>circ(x,y,16,15,4.8,q)||seg(x,y,19,17.5,22,20.5,0.5),
  deco:(g,B,P,f,P2)=>{
    px(g,12,12,P2[1]);px(g,20,18,P2[1]);
    px(g,15,14,P[1]);px(g,17,16,P[1]);
    px(g,22,21,P[2]);}}
];
SHIN_NEW.forEach(B=>{B.apv=1;}); /* 2026-08-06 最終便で13体承認・凍結。クリオネ里帰り方式=「このまま少し育つ」で確定(未決解消)。ヒカリボヤ例外も承認 */

/* ══════════ 状態 5 × 4コマ(v2/v3と同一) ══════════ */
const STATES={
 idle :{bob:[0,-1,0,1],   sq:[1,1.03,1,0.97], eye:'open',  mouth:'small'},
 eat  :{bob:[0,1,0,0],    sq:[1,0.94,1.05,1], eye:'open',  mouth:'openMid', food:1},
 sing :{bob:[-1,-2,-1,0], sq:[1,1.06,1.02,1], eye:'happy', mouth:'openBig', note:1},
 sleep:{bob:[0,1,1,0],    sq:[1,0.99,1,1.01], eye:'shut',  mouth:'small'},
 rare :{bob:[0,-2,0,-1],  sq:[1.04,0.96,1.06,1],eye:'wide',mouth:'openMid', spark:1}
};

/* ══════════ 合成(v3系エンジン・相オーバーレイなし) ══════════ */
function drawBeast(g,B,state,f){
  const P=makeRamp(B.col),st=STATES[state];
  g.clearRect(0,0,S,S);
  const q=st.sq[f], dy=st.bob[f], md=B.mod||{};
  const M=new Uint8Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++) if(B.mask(x+0.5,y+0.5-dy,q)) M[y*S+x]=1;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    if(M[y*S+x])continue;
    if((x>0&&M[y*S+x-1])||(x<S-1&&M[y*S+x+1])||(y>0&&M[(y-1)*S+x])||(y<S-1&&M[(y+1)*S+x])){
      if(md.dotted&&((x+y)&1))continue;
      px(g,x,y,P[0]);}}
  const fill=[P[1],P[2],P[3],P[4]];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    if(!M[y*S+x])continue;
    if(md.thin&&((x*2+y)%3===0))continue;
    const nx=(x-B.cx)/B.rx, ny=(y-B.cy-dy)/B.ry;
    const l=0.62-ny*0.40-nx*0.15-(nx*nx+ny*ny)*0.14-(md.dim||0);
    px(g,x,y,ramp(fill,l,x,y,0.20));}
  const P2=B.col2?makeRamp(B.col2):P;
  const Bp={cx:B.cx,cy:B.cy+dy,rx:B.rx,ry:B.ry,
            fy:(B.fy!==undefined?B.fy:B.cy-3)+dy,eg:(B.eg!==undefined?B.eg:2),
            eh:B.eh,es:B.es,ek:B.ek,mk:B.mk,nm:B.nm,mant:B.mant,mx:B.mx,
            eyesL:B.eyesL?B.eyesL.map(p=>[p[0],p[1]+dy]):null,q:q};
  if(B.deco) B.deco(g,Bp,P,f,P2);
  face(g,Bp,P,st,f,state);
  if(st.food&&f<2) px(g,B.cx-B.rx-4+f*2,B.cy+dy+1,C8.gekko);
  if(st.note&&f>1){px(g,B.cx+B.rx+2,B.cy+dy-4-f,C8.shinju);px(g,B.cx+B.rx+3,B.cy+dy-5-f,C8.shinju);}
  if(st.spark&&f>0)[[-6,-6],[6,-5],[0,-8]].forEach(([a,b],i)=>{
    if(f>i) px(g,B.cx+a,B.cy+dy+b,C8.andon);});
  if(state==='sleep'){const k=f>>1;
    px(g,B.cx+B.rx+1,B.cy+dy-B.ry-k,C8.shinju);px(g,B.cx+B.rx+2,B.cy+dy-B.ry-1-k,C8.shinju);
    px(g,B.cx+B.rx+3,B.cy+dy-B.ry-1-k,C8.shinju);px(g,B.cx+B.rx+2,B.cy+dy-B.ry-2-k,C8.moya);}
}

/* ══════════ 顔 — v2(stalk/slit/mantle)+v3(mono/bothleft)+新規stalk_pale ══════════ */
function face(g,B,P,st,f,state){
  const es=B.es||'std';
  const blink=(state==='idle'&&f===2);
  const closed=(st.eye==='shut'||blink);
  if(es==='std'||es==='tall'){
    const ex=[B.cx-B.eg-2,B.cx+B.eg], ey=B.fy;
    ex.forEach(x=>{
      if(closed){px(g,x,ey+1,P[0]);px(g,x+1,ey+1,P[0]);}
      else if(st.eye==='happy'){px(g,x,ey+1,P[0]);px(g,x+1,ey,P[0]);}
      else{const h=st.eye==='wide'?(B.eh||2)+1:(B.eh||2);
        for(let j2=0;j2<h;j2++){px(g,x,ey+j2,C8.shinkai);px(g,x+1,ey+j2,C8.shinkai);}
        px(g,x,ey,C8.gekko);}});
  }else if(es==='mono'){
    const x=B.cx-1, ey=B.fy;
    if(closed){px(g,x,ey+1,P[0]);px(g,x+1,ey+1,P[0]);}
    else if(st.eye==='happy'){px(g,x,ey+1,P[0]);px(g,x+1,ey,P[0]);}
    else{const h=st.eye==='wide'?3:2;
      for(let j2=0;j2<h;j2++){px(g,x,ey+j2,C8.shinkai);px(g,x+1,ey+j2,C8.shinkai);}
      px(g,x,ey,C8.gekko);}
  }else if(es==='bothleft'){
    (B.eyesL||[]).forEach(([x,y])=>{
      if(closed){px(g,x,y+1,P[0]);px(g,x+1,y+1,P[0]);}
      else if(st.eye==='happy'){px(g,x,y+1,P[0]);px(g,x+1,y,P[0]);}
      else{const h=st.eye==='wide'?3:2;
        for(let j2=0;j2<h;j2++){px(g,x,y+j2,C8.shinkai);px(g,x+1,y+j2,C8.shinkai);}
        px(g,x,y,C8.gekko);}});
  }else if(es==='slit'){
    const ex=[B.cx-B.eg-2,B.cx+B.eg], ey=B.fy;
    ex.forEach(x=>{
      if(closed){px(g,x,ey,P[0]);px(g,x+1,ey,P[0]);}
      else if(st.eye==='happy'){px(g,x,ey,C8.shinkai);px(g,x+1,ey-1,C8.shinkai);}
      else{px(g,x,ey,C8.shinkai);px(g,x+1,ey,C8.shinkai);
        if(st.eye==='wide'){px(g,x,ey+1,C8.shinkai);px(g,x+1,ey+1,C8.shinkai);}
        px(g,x+1,ey-1,C8.gekko);}});
  }else if(es==='stalk'){
    const ek=B.ek;
    [B.cx-4,B.cx+3].forEach(x=>{
      px(g,x,B.fy+1,P[2]);px(g,x,B.fy+2,P[2]);
      if(ek==='s'){
        if(closed){px(g,x,B.fy,P[1]);}
        else{px(g,x,B.fy-1,P[3]);px(g,x,B.fy,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy-1,C8.shinkai);
          if(st.eye==='happy')px(g,x+1,B.fy-1,C8.gekko);}
      }else if(ek==='l'){
        if(closed){px(g,x-1,B.fy,P[1]);px(g,x,B.fy,P[1]);px(g,x+1,B.fy,P[1]);}
        else if(st.eye==='happy'){px(g,x-1,B.fy,P[0]);px(g,x,B.fy-1,P[0]);px(g,x+1,B.fy,P[0]);}
        else{px(g,x-1,B.fy-1,P[3]);px(g,x+1,B.fy-1,P[3]);
          px(g,x-1,B.fy,P[3]);px(g,x+1,B.fy,P[3]);
          px(g,x,B.fy-1,C8.shinkai);px(g,x,B.fy,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy+1,C8.shinkai);}
      }else if(ek==='j'){
        if(closed){px(g,x-1,B.fy,P[1]);px(g,x,B.fy,P[1]);px(g,x+1,B.fy,P[1]);}
        else if(st.eye==='happy'){px(g,x,B.fy,P[0]);px(g,x+1,B.fy-1,P[0]);}
        else{px(g,x-1,B.fy-1,P[1]);px(g,x,B.fy-1,P[1]);px(g,x+1,B.fy-1,P[1]);
          px(g,x-1,B.fy,P[3]);px(g,x+1,B.fy,P[3]);
          px(g,x,B.fy,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy+1,C8.shinkai);}
      }else if(closed){px(g,x-1,B.fy,P[1]);px(g,x,B.fy,P[1]);px(g,x+1,B.fy,P[1]);}
      else{px(g,x-1,B.fy,P[3]);px(g,x+1,B.fy,P[3]);
        px(g,x,B.fy-1,P[3]);px(g,x,B.fy+0,C8.shinkai);
        if(st.eye==='wide')px(g,x,B.fy-1,C8.shinkai);
        if(st.eye==='happy')px(g,x+1,B.fy-1,C8.gekko);}});
  }else if(es==='stalk_pale'){
    [B.cx-4,B.cx+3].forEach(x=>{
      px(g,x,B.fy+1,P[1]);px(g,x,B.fy+2,P[1]);
      px(g,x-1,B.fy,C8.shinju);px(g,x+1,B.fy,C8.shinju);
      px(g,x,B.fy,C8.shinju);px(g,x,B.fy-1,C8.shinju);
      if(closed){px(g,x,B.fy-1,P[1]);}});
  }else if(es==='dots'){
    const ek=B.ek;
    [B.cx-(B.eg||1)-1,B.cx+(B.eg||1)+1].forEach(x=>{
      if(ek==='s'){
        px(g,x,B.fy+1,P[2]);
        if(closed)px(g,x,B.fy,P[1]);
        else{px(g,x,B.fy,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy-1,C8.shinkai);}
      }else if(ek==='l'){
        px(g,x,B.fy+2,P[2]);
        if(closed){px(g,x-1,B.fy,P[1]);px(g,x,B.fy,P[1]);px(g,x+1,B.fy,P[1]);}
        else{px(g,x-1,B.fy,P[4]);px(g,x+1,B.fy,P[4]);
          px(g,x-1,B.fy+1,P[4]);px(g,x+1,B.fy+1,P[4]);
          px(g,x,B.fy,C8.shinkai);px(g,x,B.fy+1,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy-1,C8.shinkai);}
      }else if(ek==='j'){
        px(g,x,B.fy+1,P[2]);
        if(closed){px(g,x-1,B.fy,P[1]);px(g,x,B.fy,P[1]);}
        else{px(g,x-1,B.fy-1,P[1]);px(g,x,B.fy-1,P[1]);px(g,x+1,B.fy-1,P[1]);
          px(g,x,B.fy,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy+1,C8.shinkai);}
      }else{
        px(g,x,B.fy+1,P[2]);
        if(closed){px(g,x-1,B.fy,P[1]);px(g,x,B.fy,P[1]);}
        else{px(g,x-1,B.fy,P[4]);px(g,x+1,B.fy,P[4]);px(g,x,B.fy-1,P[4]);
          px(g,x,B.fy,C8.shinkai);
          if(st.eye==='wide')px(g,x,B.fy+1,C8.shinkai);}
      }});
  }else if(es==='micro'){
    [B.cx-2,B.cx+2].forEach(x=>{
      if(closed)px(g,x,B.fy,P[0]);
      else px(g,x,B.fy,C8.shinkai);});
  }else if(es==='glow'){
    const ex=[B.cx-B.eg-2,B.cx+B.eg], ey=B.fy;
    ex.forEach(x=>{
      if(closed){px(g,x,ey+1,C8.moya);px(g,x+1,ey+1,C8.moya);}
      else{const h=st.eye==='wide'?3:2;
        for(let j2=0;j2<h;j2++){px(g,x,ey+j2,C8.hakko);px(g,x+1,ey+j2,C8.hakko);}
        px(g,x,ey,C8.gekko);}});
  }else if(es==='core'){
    const cy2=B.fy+2;
    if(closed)px(g,B.cx,cy2,C8.shinju);
    else{blobC(g,B.cx,cy2,(st.eye==='wide'||st.eye==='happy')?2.4:1.8,C8.shinju);
      px(g,B.cx,cy2,C8.gekko);
      if(st.eye==='happy'){px(g,B.cx-3,cy2-2,C8.gekko);px(g,B.cx+3,cy2-2,C8.gekko);}}
  }else if(es==='mantle'){
    const pts=B.mant||[];
    if(!closed){
      pts.forEach(([x,y])=>px(g,x,y,st.eye==='happy'?C8.gekko:C8.hakko));
      if(st.eye==='wide'&&pts.length){
        px(g,pts[0][0]-2,pts[0][1]+1,C8.hakko);
        px(g,pts[pts.length-1][0]+2,pts[pts.length-1][1]+1,C8.hakko);}}
  }
  if(!B.nm){
    const mx=(B.mx!==undefined?B.mx:B.cx), my=B.fy+5;
    const EC=(es==='glow')?C8.hakko:C8.shinkai;
    const mk=B.mk;
    if(mk==='tri'){
      if(st.mouth==='openBig'){px(g,mx,my,EC);
        px(g,mx-1,my+1,EC);px(g,mx,my+1,EC);px(g,mx+1,my+1,EC);}
      else if(st.mouth==='openMid'&&f%2){px(g,mx,my,EC);
        px(g,mx-1,my+1,EC);px(g,mx+1,my+1,EC);}
      else{px(g,mx,my,P[1]);px(g,mx-1,my+1,P[1]);px(g,mx+1,my+1,P[1]);}
    }else if(mk==='flat'){
      if(st.mouth==='openBig'){px(g,mx-1,my,EC);px(g,mx,my,EC);
        px(g,mx-1,my+1,EC);px(g,mx,my+1,EC);}
      else if(st.mouth==='openMid'&&f%2){px(g,mx-1,my,EC);px(g,mx,my,EC);}
      else{px(g,mx-1,my,P[1]);px(g,mx,my,P[1]);px(g,mx+1,my,P[1]);}
    }else{
      if(st.mouth==='openBig'){px(g,mx-1,my,EC);px(g,mx,my,EC);
        px(g,mx-1,my+1,EC);px(g,mx,my+1,EC);}
      else if(st.mouth==='openMid'&&f%2){px(g,mx-1,my,EC);px(g,mx,my,EC);}
      else px(g,mx,my,P[1]);
    }
  }
}

/* ══════════ 表示フィルタ(v2/v3と同一) ══════════ */
function scan(g,W,H,gap,wd,al){g.fillStyle='rgba(0,0,0,'+al+')';
  for(let y=0;y<H;y+=gap) g.fillRect(0,y+gap*0.45,W,wd);}
function vign(g,W,H,k){const r=g.createRadialGradient(W*.5,H*.5,H*.3,W*.5,H*.5,H*.9);
  r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,'+k+')');
  g.fillStyle=r;g.fillRect(0,0,W,H);}
function present(dst,src,mode){
  const W=dst.width,H=dst.height,g=dst.getContext('2d');
  g.imageSmoothingEnabled=false;
  g.fillStyle='#04070D';g.fillRect(0,0,W,H);
  if(mode==='raw'){g.drawImage(src,0,0,W,H);return;}
  g.save();g.globalCompositeOperation='screen';
  if(mode==='d1'){g.globalAlpha=.85;g.drawImage(src,0,0,W,H);
    g.globalAlpha=.22;g.drawImage(src,-W*.006,0,W,H);}
  else{g.globalAlpha=.62;g.drawImage(src,0,0,W,H);
    for(let i=1;i<=4;i++){g.globalAlpha=.16/i;
      g.drawImage(src,i*W*.010,0,W,H);g.drawImage(src,-i*W*.007,0,W,H);}}
  g.restore();
  scan(g,W,H,3,mode==='d1'?1.6:1.5,mode==='d1'?.34:.30);
  if(mode==='d1'){g.save();g.globalAlpha=.10;
    for(let x=0;x<W;x+=3){g.fillStyle=C8.hakko;g.fillRect(x,0,1,H);}g.restore();}
  vign(g,W,H,mode==='d1'?.75:.72);
}

/* ══════════ 全体図データ(HAICHI_130_260805 の写し) ══════════ */
const ASPS=['破裂','破擦','気流特殊','側面音','ふるえ・はじき','摩擦','鼻','微音・韻律','接近・流音','母音','喉音','希少音','均衡'];
const FAMN=['ゴツ','チヂ','ブルル','カチ','もにょ','さらり','あおん','ゆらり','ほお','しん'];
const MAP=[
['カニ','ヤドカリ','カラッパ','シオマネキ','タカアシガニ','ケガニ','マンジュウガニ','コメツキガニ','ガザミ','アサヒガニ','ユノハナガニ','カブトガニ','モクズガニ'],
['シャコガイ','ホタテ','イモガイ','アワビ','ミノウミウシ','ヒザラガイ','ハマグリ','ツメタガイ','アメフラシ','ホラガイ','スケーリーフット','オウムガイ','タカラガイ'],
['コウイカ','ヤリイカ','トビイカ','テナガダコ','メンダコ','マダコ','ダンゴイカ','ホタルイカ','ムラサキダコ','ダイオウイカ','コウモリダコ','ヒョウモンダコ','アオリイカ'],
['シャコ','イセエビ','テッポウエビ','ヨコエビ','ミジンコ','フジツボ','オオグソクムシ','オトヒメエビ','サクラエビ','ロブスター','ゴエモンコシオリエビ','カイコウオオソコエビ','クルマエビ'],
['ハコフグ','ブダイ','テッポウウオ','ヒラメ','ホウボウ','カワハギ','フグ','タツノオトシゴ','タチウオ','ミノカサゴ','デメニギス','シーラカンス','マンボウ'],
['ウツボ','ハモ','デンキウナギ','シギウナギ','ダイナンウミヘビ','チンアナゴ','ヌタウナギ','ニシキアナゴ','ウナギ','ハナヒゲウツボ','フクロウナギ','リュウグウノツカイ','マアナゴ'],
['アンドンクラゲ','カツオノエボシ','カツオノカンムリ','サカサクラゲ','ハナガサクラゲ','ウミエラ','タコクラゲ','カブトクラゲ','クダクラゲ','ミズクラゲ','クロカムリクラゲ','ベニクラゲ','オワンクラゲ'],
['ネコザメ','ノコギリエイ','コバンザメ','シュモクザメ','シビレエイ','カスザメ','オオセ','トラザメ','マンタ','ジンベエザメ','ラブカ','メガマウス','ネムリブカ'],
['ヒウチダイ','キアンコウ','オニボウズギス','フリソデウオ','ハダカイワシ','ソコダラ','ニュウドウカジカ','ヒカリキンメダイ','サケガシラ','アカマンボウ','チョウチンアンコウ','オオグチボヤ','キンメダイ'],
['カイアシ類','カメガイ','ホウサンチュウ','タルマワシ','ワムシ','オタマボヤ','サルパ','クリオネ','ヒカリボヤ','ゾウクラゲ','ヤムシ','ミジンウキマイマイ','ヤコウチュウ']
];
const APPROVED=new Set(['0-0','1-1','1-11','2-4','3-2','4-3','4-6','4-7','4-12','5-5','6-9','7-8','8-10',
 '0-1','0-2','0-3','0-4','0-5','0-6','0-7','0-8','0-9','0-10','0-11','0-12',
 '3-0','3-1','3-3','3-4','3-5','3-6','3-7','3-8','3-9','3-10','3-11','3-12',
 '1-0','1-2','1-3','1-4','1-5','1-6','1-7','1-8','1-9','1-10','1-12',
 '2-0','2-1','2-2','2-3','2-5','2-6','2-7','2-8','2-9','2-10','2-11','2-12',
 '5-0','5-1','5-2','5-3','5-4','5-6','5-7','5-8','5-9','5-10','5-11','5-12',
 '7-0','7-1','7-2','7-3','7-4','7-5','7-6','7-7','7-9','7-10','7-11','7-12',
 '6-0','6-1','6-2','6-3','6-4','6-5','6-6','6-7','6-8','6-10','6-11','6-12',
 '8-0','8-1','8-2','8-3','8-4','8-5','8-6','8-7','8-8','8-9','8-11','8-12',
 '4-0','4-1','4-2','4-4','4-5','4-8','4-9','4-10','4-11',
 '9-0','9-1','9-2','9-3','9-4','9-5','9-6','9-7','9-8','9-9','9-10','9-11','9-12']);
const SATO=new Set(['0-0','1-1','2-4','3-2','4-6','5-5','6-9','7-8','8-10','9-7']);
const BATCH=new Set([]);

/* ── 族行の合成(参照実装 2383-2439 の DOM 無し等価。fi順に10行×13体) ── */
var KJ130_NEWS=[GOTSU_NEW,CHIDI_NEW,BURURU_NEW,KACHI_NEW,MONYO_NEW,
                SARARI_NEW,AON_NEW,YURARI_NEW,HOO_NEW,SHIN_NEW];
var ROWS=[];
for(var kj_fi=0;kj_fi<10;kj_fi++){
  ROWS.push(FROZEN.filter(function(b){return b.fi===kj_fi;})
    .concat(KJ130_NEWS[kj_fi]).slice()
    .sort(function(a,b){return a.ai-b.ai;}));
}

/* ── エクスポート ── */
var API={
  S:S, FPS:FPS, C8:C8, STATES:STATES, ASPS:ASPS, FAMN:FAMN, MAP:MAP,
  FROZEN:FROZEN, ROWS:ROWS,
  drawBeast:drawBeast, face:face, present:present,
  mkTex:mkTex, makeRamp:makeRamp,
  no:function(B){return B.fi*13+B.ai+1;},
  setCanvasFactory:function(fn){KJ130_mkCanvas=fn;},
  _wrapFace:function(w){var o=face; face=function(){return w(o,arguments);};}
};
root.KISEIJU_KEMONO=API;
})(typeof window!=="undefined"?window:globalThis);
