/* ------------------------------------------------------------------
   寄声獣 — ロコモーション S2-A (tank/loco_v0.js)
   正: HACCHUSHO_kemono130_260806 §6(6a 族の型10・6b 個別例外)/
       舞台条件 = HACCHUSHO_suisou_260821 §6(水槽T1 tank/suisou_v0.js の契約値を読むだけ)
   承認: PROPOSAL_S2_260821 §4①〜⑦(2026-08-21 ユーザー「まとめて承認」)
     ①さらり二態: 生える=チンアナゴ・ニシキアナゴ/うねる=残り10種
     ②配置規則: 生え際3スロット x=206/216/226・縦立ちアンカー y∈[60,162]・
       中層可動域 x∈[24,296]×y∈[60,162]・底可動域 cx∈[32,154](踏み面契約の内側)
     ③sleep=その場静止(帰巣なし。呼び出し側が運動時計 tm を凍結し、微揺れのみ実時間 t)
     ④「驚く」系(後ずさり・噴射・跳び)= rare 状態の発火時のみ(opts.startleT 経由)
     ⑤サクラエビ=残像2粒(trail 座標を返す。描画は呼び出し側・1px・体色ランプP[2])
     ⑦本ファイル名
   凍結物不触: 獣スプライト(beast/)・水槽契約値(tank/suisou_v0.js)は読むだけで変更しない。
   系列非保持: 乱数は種番号由来の定数シード rnd32 のみ。Math.random / Date /
   performance / Audio 系は不使用。マイク・音素統計への結線なし(状態イベントは
   アプリが opts で渡す)。位置は (tm, t) の純関数(履歴配列なし)。
   注記: 伏せ系の sink は承認②の「伏せ系2」に対し、T1 検証配役ヒラメ(sink=1)との
   整合を優先して 1 とした(逆さ=2 は承認どおり)。
   凍結: 2026-08-21 中間検収OK(ユーザー)により mover・パラメータを凍結。
   変更は差し戻し手続きのみ。検品は tests/loco_test.js(独立台帳突合+接地通し130体)。
------------------------------------------------------------------ */
(function(root){
"use strict";

/* ── 規約ユーティリティ(CONTENT_2D_20 と同一の rnd32・最小限) ── */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rnd32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const S1=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const lerp=(a,b,k)=>a+(b-a)*k;

/* ── 決定的ハッシュ乱数: 種シード×エポックk×用途j → [0,1)。純関数(履歴なし) ── */
const h=(seed,k,j)=>rnd32((seed ^ Math.imul(k+1,2654435761) ^ Math.imul(j+1,40503))|0)();

/* ── 台帳6aの族既定(fi順)と 6b/承認① の例外(名前は KISEIJU_KEMONO.MAP の表記) ── */
const MOVERS=['ground_walk','ground_sit','ground_lie','ground_crawl','ground_upside',
              'fixed','burrow','low_undulate','low_still','mid_swim','mid_vertical','micro_walk'];
const FAM_DEFAULT=[
  {mover:'ground_walk'},                     /* 0 ゴツ: 底を横歩き(ガザミ滑空は未確定=実装せず) */
  {mover:'ground_sit'},                      /* 1 チヂ: 底に据わる */
  {mover:'mid_swim', style:'hover_jet'},     /* 2 ブルル: ふわり+噴射でスッ */
  {mover:'ground_walk', style:'startle_back'},/* 3 カチ: 底を歩き、驚くと後ろへピッ */
  {mover:'mid_swim', style:'swim'},          /* 4 もにょ: 中層を泳ぐ */
  {mover:'low_undulate'},                    /* 5 さらり: 二態の既定=低層をうねる(生えるは①) */
  {mover:'mid_swim', style:'float_pulse'},   /* 6 あおん: ぷかぷか+傘の拍 */
  {mover:'mid_swim', style:'glide'},         /* 7 ゆらり: ゆったり滑空・大きな弧 */
  {mover:'low_still'},                       /* 8 ほお: 低層でじっと。たまにゆらり */
  {mover:'micro_walk'}                       /* 9 しん: ちいさなランダムウォーク+微動 */
];
const EXC={ /* '族fi:MAP名' → 上書き(出典=6b、①のみ承認①) */
  '1:ホタテ':      {mover:'ground_sit', style:'hop'},          /* 稀にぱたぱた跳ぶ */
  '2:テナガダコ':  {mover:'ground_crawl', style:'startle_jet'},/* 底這い・噴射は驚いたときだけ */
  '2:マダコ':      {mover:'ground_crawl', style:'startle_jet'},
  '2:ヒョウモンダコ':{mover:'ground_crawl', style:'startle_jet'},
  '3:ミジンコ':    {mover:'micro_walk', style:'tick'},         /* 中層ぴくぴく */
  '3:フジツボ':    {mover:'fixed', style:'rock'},              /* 固着=岩上面 y=177 */
  '3:サクラエビ':  {mover:'mid_swim', style:'school'},         /* 群れで流れる(⑤残像2粒) */
  '4:ヒラメ':      {mover:'ground_lie'},                       /* 底伏せ(6a表内) */
  '4:タチウオ':    {mover:'mid_vertical'},                     /* 中層に縦で立つ */
  '4:ホウボウ':    {mover:'ground_walk', style:'fingers'},     /* 指の鰭で歩く */
  '5:チンアナゴ':  {mover:'burrow'},                           /* 承認① */
  '5:ニシキアナゴ':{mover:'burrow'},                           /* 承認① */
  '5:リュウグウノツカイ':{mover:'mid_vertical'},               /* 縦立ちで漂う */
  '6:ウミエラ':    {mover:'fixed', style:'hedge'},             /* 固着=生え際 */
  '6:サカサクラゲ':{mover:'ground_upside'},                    /* 底に逆さで寝そべる */
  '7:ネコザメ':    {mover:'ground_lie', style:'glide'},        /* 底伏せ+ときどき短い滑空 */
  '7:シビレエイ':  {mover:'ground_lie', style:'glide'},
  '7:カスザメ':    {mover:'ground_lie', style:'glide'},
  '7:オオセ':      {mover:'ground_lie', style:'glide'},
  '8:オオグチボヤ':{mover:'fixed', style:'bottom'},            /* 固着 */
  '8:アカマンボウ':{mover:'mid_swim', style:'circle'},         /* 中層をゆったり回る */
  '8:フリソデウオ':{mover:'mid_vertical'},                     /* 中層に縦で漂う */
  '8:サケガシラ':  {mover:'mid_vertical'},
  '9:ヒカリボヤ':  {mover:'mid_swim', style:'slow'}            /* ごくゆっくり進む */
};

/* ── 配置規則(承認②) ── */
const BANDS={ mid:{x:[24,296], y:[60,162]}, walk:{cx:[32,154]}, lowOff:[6,22] };
const SLOTS={ hedge:[206,216,226] };
const SINK ={ ground_walk:1, ground_sit:1, ground_lie:1, ground_crawl:1,
              ground_upside:2, burrow:3, fixed_hedge:2, fixed_bottom:2 };

/* ── 解決: 130体 → {no,fi,ai,name,B,mover,style,sink,seed,p} ── */
function resolve(K){
  const L=[];
  for(let fi=0;fi<10;fi++)for(let ai=0;ai<13;ai++){
    const name=K.MAP[fi][ai], B=K.ROWS[fi][ai], no=fi*13+ai+1;
    const ex=EXC[fi+':'+name];
    const mover=(ex?ex.mover:FAM_DEFAULT[fi].mover);
    const style=(ex&&ex.style)||(!ex&&FAM_DEFAULT[fi].style)||null;
    const seed=9000+no, g=rnd32(seed);
    /* 種パラメータは固定シードから一定順で引く(全種で相異・決定的) */
    const p={ T:7+g()*6, dw:0.35+g()*0.25,
              hx:g(), hy:g(),
              ax:14+g()*26, ay:5+g()*8,
              wx:0.045+g()*0.05, wy:0.06+g()*0.06,
              ph1:g()*6.283, ph2:g()*6.283,
              dir:(g()<0.5?-1:1), ex1:g(), ex2:g() };
    let sink=SINK[mover]||0;
    if(mover==='fixed') sink=(style==='hedge')?SINK.fixed_hedge:(style==='bottom')?SINK.fixed_bottom:0;
    L.push({no,fi,ai,name,B,mover,style,sink,seed,p,m:null,slot:null});
  }
  return L;
}

/* ── 外接計測(idle f0)。canvas は注入(製品=DOM / 検品=記録ctx+getImageData) ── */
const MEAS={};
function measure(K,e,mkCanvas){
  if(MEAS[e.no]){ e.m=MEAS[e.no]; return e.m; }
  const c=mkCanvas(); c.width=K.S; c.height=K.S;
  const g=c.getContext('2d');
  K.drawBeast(g,e.B,'idle',0);
  const d=g.getImageData(0,0,K.S,K.S).data;
  let top=K.S,bot=-1,left=K.S,right=-1;
  for(let y=0;y<K.S;y++)for(let x=0;x<K.S;x++){ if(d[(y*K.S+x)*4+3]>0){
    if(y<top)top=y; if(y>bot)bot=y; if(x<left)left=x; if(x>right)right=x; }}
  e.m=MEAS[e.no]={top,bot,left,right};
  return e.m;
}

/* ── ウェイポイント(純関数): エポックkの目標間を dwell→smoothstep で移動 ── */
function wpX(e,k,x0,x1,moveP,range,home){
  if(moveP===undefined) return x0+h(e.seed,k,0)*(x1-x0);           /* 常に徘徊 */
  return home+((h(e.seed,k,1)<moveP)?(h(e.seed,k,0)-0.5)*2*range:0); /* ときどき */
}
function wpPos(e,tm,x0,x1,moveP,range,home){
  const T=e.p.T*(moveP===undefined?1:3);         /* 「ときどき」系はエポック長め */
  const k=Math.floor(tm/T), u=tm/T-k;
  const a=wpX(e,k,x0,x1,moveP,range,home), b=wpX(e,k+1,x0,x1,moveP,range,home);
  const dw=e.p.dw+(moveP===undefined?0:0.35);
  const s=(u<dw)?0:S1((u-dw)/(1-dw));
  return {x:lerp(a,b,s), s:(u<dw?0:(u-dw)/(1-dw)), moved:a!==b, k};
}

/* ── 驚き(承認④: rare発火時のみ、1回だけ短く)。st=発火からの秒 ── */
function startleOff(e,st){
  if(!(st>=0)||st>1.4) return [0,0];
  const rise=S1(Math.min(st/0.22,1)), fall=1-S1(Math.max(0,(st-0.55))/0.85);
  if(e.style==='startle_back') return [-9*e.p.dir*rise*fall, 0];
  if(e.style==='startle_jet')  return [ 22*e.p.dir*rise*fall, -3*rise*fall];
  if(e.style==='hop')          return [0, -6*Math.abs(Math.sin(Math.PI*Math.min(st/0.7,1)))*fall];
  return [0,0];
}

/* ── 本体: locoPos(entry, tm, t, opts) → {x,y,(trail)} = 32×32 左上座標
   tm=運動時計(sleep中は呼び出し側が凍結)/ t=実時間(微揺れのみ)/
   opts={state, startleT, slot}。事前に measure() で e.m が要る。 ── */
function locoPos(e,tm,t,opts){
  const TANK=root.KISEIJU_TANK; if(!TANK) throw new Error('loco: KISEIJU_TANK が未読込');
  if(!e.m) throw new Error('loco: measure() 未実施 no='+e.no);
  const T=TANK.TANKS.B, o=opts||{}, sleep=(o.state==='sleep');
  const sway=sleep?0.35:1;
  const [sx,sy]=sleep?[0,0]:startleOff(e,o.startleT);
  const W=BANDS.walk.cx, M=BANDS.mid;
  let cx,cy,lift=0,mid=false,trail=null;

  switch(e.mover){
  case 'ground_walk': case 'ground_crawl': {
    const sp=(e.mover==='ground_crawl')?0.30:0.60;   /* 歩みは穏やかに・這いはさらに遅く(W3症状C対応) */
    const w=wpPos(e,tm*sp,W[0],W[1]);
    cx=w.x; break; }
  case 'ground_sit': {
    const home=W[0]+e.p.hx*(W[1]-W[0]);
    const w=wpPos(e,tm,W[0],W[1],0.22,10,home);
    cx=w.x;
    if(e.style==='hop'&&w.moved===false&&w.s>0&&h(e.seed,w.k,2)<0.35)
      lift=-5*Math.abs(Math.sin(2*Math.PI*w.s));     /* 稀にぱたぱた(その場) */
    if(e.style==='hop'&&w.moved&&w.s>0) lift=-5*Math.abs(Math.sin(2*Math.PI*w.s));
    break; }
  case 'ground_lie': case 'ground_upside': {
    const home=W[0]+e.p.hx*(W[1]-W[0]);
    const glide=(e.style==='glide');
    const w=wpPos(e,tm,W[0],W[1],glide?0.28:0,glide?22:0,home);
    cx=w.x;
    if(glide&&w.moved&&w.s>0) lift=-9*Math.sin(Math.PI*w.s); /* ときどき短い滑空 */
    break; }
  case 'fixed': {
    if(e.style==='rock'){ cx=TANK.ROCK.cx; }
    else if(e.style==='hedge'){ cx=SLOTS.hedge[(o.slot!=null?o.slot:1)%3]; }
    else { cx=W[0]+e.p.hx*(W[1]-W[0]); }
    break; }
  case 'burrow': {
    cx=SLOTS.hedge[(o.slot!=null?o.slot:Math.floor(e.p.hx*3))%3];
    break; }
  case 'low_undulate': {
    const w=wpPos(e,tm*0.5,32,288);
    cx=w.x; mid=true;
    cy=T.Y0[clamp(Math.round(cx),0,319)]-(14+6*Math.sin(e.p.wy*tm+e.p.ph2));
    break; }
  case 'low_still': {
    const home=40+e.p.hx*240;
    const w=wpPos(e,tm,40,280,0.2,14,home);
    cx=w.x; mid=true;
    cy=T.Y0[clamp(Math.round(cx),0,319)]-12+2*Math.sin(e.p.wy*t+e.p.ph2)*sway;
    break; }
  case 'mid_vertical': {
    mid=true;
    cx=(M.x[0]+16)+e.p.hx*((M.x[1]-16)-(M.x[0]+16))+5*Math.sin(e.p.wx*tm+e.p.ph1)*sway;
    cy=M.y[0]+e.p.hy*(M.y[1]-M.y[0])+4*Math.sin(e.p.wy*tm+e.p.ph2)*sway;
    break; }
  case 'micro_walk': {
    mid=true;
    const home=M.x[0]+16+e.p.hx*(M.x[1]-M.x[0]-32);
    const w=wpPos(e,tm*1.6,home-6,home+6);
    cx=w.x;
    cy=M.y[0]+e.p.hy*(M.y[1]-M.y[0])+2*Math.sin(e.p.wy*tm+e.p.ph2)*sway;
    if(e.style==='tick'&&!sleep) cx+=(h(e.seed,Math.floor(tm*3),5)<0.5?0:1); /* ぴくぴく */
    break; }
  default: { /* mid_swim 系 */
    mid=true;
    const cx0=M.x[0]+e.p.ax+e.p.hx*((M.x[1]-M.x[0])-2*e.p.ax);
    const cy0=M.y[0]+e.p.ay+e.p.hy*((M.y[1]-M.y[0])-2*e.p.ay);
    if(e.style==='hover_jet'){
      /* 噴射スッ=短い速移動。行き先は住処±80pxに限定(W3症状B: 画面横断級の疾走を抑える) */
      const w=wpPos(e,tm,Math.max(M.x[0]+14,cx0-80),Math.min(M.x[1]-14,cx0+80));
      cx=w.x; cy=cy0+e.p.ay*0.6*Math.sin(e.p.wy*tm+e.p.ph2)*sway;
    }else if(e.style==='circle'){
      cx=cx0+e.p.ax*Math.cos(e.p.wx*tm+e.p.ph1)*1.2;
      cy=cy0+e.p.ay*1.4*Math.sin(e.p.wx*tm+e.p.ph1);
    }else if(e.style==='slow'){
      cx=cx0+(M.x[1]-M.x[0])*0.4*Math.sin(0.010*tm+e.p.ph1);
      cy=cy0+3*Math.sin(0.02*tm+e.p.ph2);
    }else if(e.style==='glide'){
      cx=cx0+Math.min(58,e.p.ax*2)*Math.sin(e.p.wx*0.6*tm+e.p.ph1);
      cy=cy0+e.p.ay*2.2*Math.sin(e.p.wx*1.2*tm+e.p.ph2); /* 大きな弧 */
    }else if(e.style==='float_pulse'){
      const ph=(tm/(3.2+e.p.ex1*1.8))%1;                  /* 傘の拍 */
      cx=cx0+e.p.ax*0.5*Math.sin(e.p.wx*tm+e.p.ph1);
      cy=cy0+e.p.ay*Math.sin(e.p.wy*tm+e.p.ph2)-5*Math.exp(-5*ph)*sway;
    }else{ /* swim / school */
      const wxs=e.p.wx*(e.style==='school'?1.9:1); /* 群れは「流れる」=やや速く */
      cx=cx0+e.p.ax*Math.sin(wxs*tm+e.p.ph1);
      cy=cy0+e.p.ay*Math.sin(e.p.wy*tm+e.p.ph2);
      if(e.style==='school'&&!sleep){
        trail=[-2.2,-4.4].map(d=>{ /* 残像は2.2秒間隔=本体から見える距離に(W3症状Dの修正) */
          const tt=tm+d;
          return [Math.round(cx0+e.p.ax*Math.sin(wxs*tt+e.p.ph1)),
                  Math.round(cy0+e.p.ay*Math.sin(e.p.wy*tt+e.p.ph2))]; });
      }
    }
  }}

  cx+=sx;
  /* 変換: 底系=接地行(稜線−1+sink)/固着岩=上面177/中層系=外接の中心合わせ */
  let xtl,ytl;
  if(mid){
    cx=clamp(cx,M.x[0],M.x[1]);
    if(e.mover==='low_undulate'||e.mover==='low_still'){
      const gy=T.Y0[clamp(Math.round(cx),0,319)];
      cy=clamp(cy,gy-24,gy-4);   /* 低層帯=稜線−24〜−4(承認②)。中層クランプは掛けない(W3症状Aの修正) */
    } else cy=clamp(cy,M.y[0],M.y[1]);
    xtl=Math.round(cx)-16;
    ytl=Math.round(cy)-Math.round((e.m.top+e.m.bot)/2);
  }else{
    if(e.mover!=='fixed'&&e.mover!=='burrow') cx=clamp(cx,W[0],W[1]);
    const xi=clamp(Math.round(cx),0,319);
    xtl=xi-16;
    if(e.mover==='fixed'&&e.style==='rock') ytl=TANK.ROCK.topY-e.m.bot;
    else ytl=TANK.TANKS.B.Y0[xi]-e.m.bot-1+e.sink;
    ytl+=Math.round(lift)+Math.round(sy);
  }
  const out={x:xtl,y:ytl};
  if(trail) out.trail=trail;
  return out;
}

/* ── エクスポート ── */
root.KISEIJU_LOCO={
  VERSION:'loco-v0 S2-A 2026-08-21',
  MOVERS:MOVERS, FAM_DEFAULT:FAM_DEFAULT, EXC:EXC,
  BANDS:BANDS, SLOTS:SLOTS, SINK:SINK,
  resolve:resolve, measure:measure, locoPos:locoPos,
  _h:h /* テスト用 */
};
})(typeof window!=="undefined"?window:globalThis);
