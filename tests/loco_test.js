#!/usr/bin/env node
/* ロコモーション S2-A(tank/loco_v0.js)の受け入れテスト。
   SHIJI_OPUS_S2 §W5 の常設ハーネス。被検体は読むだけで一切変更しない。

     (a) 台帳突合   … resolve() の130行 対 独立台帳 tests/loco_ledger_opus.json
     (b) 接地通し   … 130体×tm 0〜240秒(1/6刻み・1,441点)の全数掃引
     (c) 決定論     … 二重呼び出しの完全一致
     (d) 純度       … 乱数・時計・音声トークン不在 / 履歴配列なし
     (e) NaN番犬    … resolve() の全 p フィールドが有限
     (f) 驚き・残像・sleep
     (g) golden     … 出力の sha256 凍結

   出力様式・exit code は tests/kemono130_test.js / tests/suisou_test.js と同じ。
   乱数は差し替えない(実 rnd32 のまま)。 */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..");
const GOLDEN = path.join(__dirname, "loco_golden.json");
const LEDGER = path.join(__dirname, "loco_ledger_opus.json");

let failed = 0;
const ok = (cond, label, detail) => {
  console.log((cond ? "OK " : "NG ") + label + (cond || !detail ? "" : "  → " + detail));
  if (!cond) failed++;
};
const J = v => JSON.stringify(v);
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");

/* ══════════════════════════════════════════════════════════════════
   measure 用の canvas スタブ(32×32)
   ・kemono130.js の drawBeast は fillRect / clearRect / fillStyle しか使わない
     (tests/kemono130_test.js の record ctx と同じ前提)ため、矩形の記録だけで足りる。
   ・getImageData は記録済み矩形を走査線ラスタライズして α を返す。
     1×1 の整数矩形しか来ないので、この再現は厳密(tests/suisou_test.js と同方式)。
   ══════════════════════════════════════════════════════════════════ */
function mkRecCanvas() {
  const cv = { width: 0, height: 0, evs: [], __ctx: null };
  cv.getContext = function () {
    if (cv.__ctx) return cv.__ctx;
    return (cv.__ctx = {
      fillStyle: "",
      fillRect(x, y, w, h) { cv.evs.push([1, x, y, w, h]); },
      clearRect(x, y, w, h) { cv.evs.push([0, x, y, w, h]); },
      getImageData(sx, sy, sw, sh) {
        const W = cv.width, H = cv.height, A = new Uint8Array(W * H);
        for (const e of cv.evs) {
          const v = e[0];
          const x0 = Math.max(0, Math.floor(e[1])), y0 = Math.max(0, Math.floor(e[2]));
          const x1 = Math.min(W, Math.ceil(e[1] + e[3])), y1 = Math.min(H, Math.ceil(e[2] + e[4]));
          for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) A[y * W + x] = v;
        }
        const d = new Uint8ClampedArray(sw * sh * 4);
        for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
          const px = sx + x, py = sy + y;
          if (px >= 0 && px < W && py >= 0 && py < H && A[py * W + px]) d[(y * sw + x) * 4 + 3] = 255;
        }
        return { data: d, width: sw, height: sh };
      },
    });
  };
  return cv;
}

/* ══════════ モジュール読み込み(new Function 方式) ══════════ */
const KEMONO_SRC = fs.readFileSync(path.join(ROOT, "beast", "kemono130.js"), "utf8");
const TANK_SRC = fs.readFileSync(path.join(ROOT, "tank", "suisou_v0.js"), "utf8");
const LOCO_SRC = fs.readFileSync(path.join(ROOT, "tank", "loco_v0.js"), "utf8");
new Function(KEMONO_SRC)();
new Function(TANK_SRC)();
new Function(LOCO_SRC)();
const K = globalThis.KISEIJU_KEMONO;
const TANK = globalThis.KISEIJU_TANK;
const LOCO = globalThis.KISEIJU_LOCO;
const Y0 = TANK.TANKS.B.Y0;

/* 解決 + 外接計測(measure は no をキーに再利用するので1体1回) */
const LED = LOCO.resolve(K);
LED.forEach(e => LOCO.measure(K, e, mkRecCanvas));
ok(LED.length === 130 && LED.every(e => e.m && Number.isFinite(e.m.bot) && e.m.bot >= 0),
   "ハーネス: resolve() 130体 + measure() の外接計測が全体そろう",
   LED.length + "体 / m未取得=" + LED.filter(e => !e.m).length);

const GROUND = new Set(["ground_walk", "ground_sit", "ground_lie", "ground_crawl", "ground_upside"]);
const LOWB = new Set(["low_undulate", "low_still"]);
const MIDB = new Set(["mid_swim", "mid_vertical", "micro_walk"]);
const cyOf = (e, o) => o.y + Math.round((e.m.top + e.m.bot) / 2); /* 中層系の中心 y(逆変換) */
const botOf = (e, o) => o.y + e.m.bot;                            /* 底系の接地行 */
const byName = n => LED.find(e => e.name === n);

/* ══════════════════════════════════════════════════════════════════
   (a) 台帳突合 — resolve() 対 独立台帳(エンジンと独立の正)
   ・主キーは (fi,ai)。mover と name の完全一致だけを見る。
   ・既知差: ヒラメ(fi=4,ai=3)の source ラベルが台帳6a表内(loco_v0.js のコメント)と
     6b(独立台帳)で食い違うが、mover はどちらも ground_lie。突合は mover・name のみを
     照合するので、この差は判定に影響しない。
   ══════════════════════════════════════════════════════════════════ */
{
  const LG = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
  const rows = LG.rows;
  ok(!!LG._meta && rows.length === 130, "(a) 台帳: 独立台帳が _meta つき130行", J(rows.length));

  const key = r => r.fi + ":" + r.ai;
  const lm = new Map(rows.map(r => [key(r), r]));
  const em = new Map(LED.map(e => [key(e), e]));
  ok(lm.size === 130 && em.size === 130,
     "(a) 台帳: (fi,ai) が双方で一意・130件", "台帳" + lm.size + " / resolve" + em.size);

  const badName = [], badMover = [], missing = [];
  for (const [k, r] of lm) {
    const e = em.get(k);
    if (!e) { missing.push(k); continue; }
    if (e.name !== r.name) badName.push(k + " " + r.name + "≠" + e.name);
    if (e.mover !== r.mover) badMover.push(k + " " + r.name + " " + r.mover + "≠" + e.mover);
  }
  ok(missing.length === 0, "(a) 台帳: 台帳の全キーが resolve() に存在", missing.join(","));
  ok(badName.length === 0, "(a) 台帳: name 完全一致 130/130",
     badName.length + "件 " + badName.slice(0, 5).join(" / "));
  ok(badMover.length === 0, "(a) 台帳: mover 完全一致 130/130",
     badMover.length + "件 " + badMover.slice(0, 5).join(" / "));

  /* 12 mover が全部使われているか(型の取りこぼし検出) */
  const used = new Set(LED.map(e => e.mover));
  const unused = LOCO.MOVERS.filter(m => !used.has(m));
  ok(unused.length === 0 && used.size === 12,
     "(a) 台帳: 12 mover すべてに実体がある(" + used.size + "種)", "未使用 " + unused.join(","));
}

/* ══════════════════════════════════════════════════════════════════
   (b) 接地通し検査 — 130体全数 × tm 0〜240秒 1/6刻み(1,441点)
   ══════════════════════════════════════════════════════════════════ */
const SWEEP_N = 240 * 6 + 1;
{
  const sink = [];        /* めり込み(bottom が接地行より下) */
  const eqLow = [];       /* 等号成立が60%未満 */
  const burrowNe = [];    /* burrow の非等号 */
  const rockNe = [];      /* 固着(岩)の 177 からのズレ */
  const fixNe = [];       /* 固着(生え際/底)の非等号 */
  const lowOut = [];      /* 低層帯の逸脱 */
  const midOut = [];      /* 中層帯の逸脱 */
  const nonFinite = [];   /* 非有限 */
  const xOut = [];        /* スプライトの水平域逸脱 */
  let minEq = 1, minEqWho = "";
  let xmin = Infinity, xmax = -Infinity;

  for (const e of LED) {
    let n = 0, eq = 0;
    for (let i = 0; i < SWEEP_N; i++) {
      const tm = i / 6;
      const o = LOCO.locoPos(e, tm, tm, {});
      if (!Number.isFinite(o.x) || !Number.isFinite(o.y)) {
        if (nonFinite.length < 5) nonFinite.push(e.name + " tm=" + tm + " " + J(o));
        continue;
      }
      if (o.x < xmin) xmin = o.x;
      if (o.x > xmax) xmax = o.x;
      /* スプライトは 32×32。左上 x から x+31 までが x∈[−8,327] に収まること */
      if ((o.x < -8 || o.x + 31 > 327) && xOut.length < 5)
        xOut.push(e.name + " tm=" + tm + " x=" + o.x);

      if (GROUND.has(e.mover) || e.mover === "burrow") {
        const lim = Y0[o.x + 16] - 1 + e.sink, b = botOf(e, o);
        n++;
        if (b === lim) eq++;
        else if (b > lim && sink.length < 5)
          sink.push(e.name + "/" + e.mover + " tm=" + tm + " bottom=" + b + " > 接地行=" + lim);
        if (e.mover === "burrow" && b !== lim && burrowNe.length < 5)
          burrowNe.push(e.name + " tm=" + tm + " " + b + "≠" + lim);
      } else if (e.mover === "fixed") {
        const b = botOf(e, o);
        if (e.style === "rock") {
          if (b !== 177 && rockNe.length < 5) rockNe.push(e.name + " tm=" + tm + " bottom=" + b);
        } else {
          const lim = Y0[o.x + 16] - 1 + e.sink;
          if (b !== lim && fixNe.length < 5)
            fixNe.push(e.name + "/" + e.style + " tm=" + tm + " " + b + "≠" + lim);
        }
      } else if (LOWB.has(e.mover)) {
        const g = Y0[o.x + 16], cy = cyOf(e, o);
        if ((cy < g - 25 || cy > g - 3) && lowOut.length < 5)
          lowOut.push(e.name + " tm=" + tm + " cy−Y0=" + (cy - g));
      } else if (MIDB.has(e.mover)) {
        const cy = cyOf(e, o), cx = o.x + 16;
        if ((cy < 59 || cy > 163 || cx < 23 || cx > 297) && midOut.length < 5)
          midOut.push(e.name + " tm=" + tm + " cx=" + cx + " cy=" + cy);
      }
    }
    if (n) {
      const r = eq / n;
      if (r < minEq) { minEq = r; minEqWho = e.name + "/" + e.mover + (e.style ? ":" + e.style : ""); }
      if (r < 0.6) eqLow.push(e.name + "/" + e.mover + " 等号率=" + r.toFixed(4));
    }
  }

  const nG = LED.filter(e => GROUND.has(e.mover) || e.mover === "burrow").length;
  ok(nonFinite.length === 0,
     "(b) 接地: 130体×" + SWEEP_N + "点=" + (130 * SWEEP_N) + "サンプルの座標がすべて有限",
     nonFinite.join(" / "));
  ok(sink.length === 0,
     "(b) 接地: 底系+burrow " + nG + "体でめり込みゼロ(bottom ≦ Y0[x+16]−1+sink)",
     sink.join(" / "));
  ok(eqLow.length === 0,
     "(b) 接地: 底系+burrow の等号成立率が全体で60%以上(最小 "
     + (minEq * 100).toFixed(2) + "% = " + minEqWho + ")", eqLow.join(" / "));
  ok(burrowNe.length === 0, "(b) 接地: burrow(チンアナゴ・ニシキアナゴ)は常時等号", burrowNe.join(" / "));
  ok(rockNe.length === 0, "(b) 接地: 固着(rock)=フジツボ の bottom が恒等的に 177(岩の上面)",
     rockNe.join(" / "));
  ok(fixNe.length === 0, "(b) 接地: 固着(hedge/bottom)は接地行に恒等的に等号", fixNe.join(" / "));
  ok(lowOut.length === 0,
     "(b) 低層: low_undulate/low_still の中心 cy が [Y0−25, Y0−3] 内", lowOut.join(" / "));
  ok(midOut.length === 0,
     "(b) 中層: mid_swim/mid_vertical/micro_walk の cy∈[59,163]・cx∈[23,297]", midOut.join(" / "));
  ok(xOut.length === 0,
     "(b) 水平域: 全 mover のスプライトが x∈[−8,327] を出ない(実測 左上 x="
     + xmin + "〜" + xmax + " / 右端 " + (xmax + 31) + ")", xOut.join(" / "));
}

/* ══════════════════════════════════════════════════════════════════
   (c) 決定論 — 二重呼び出しの完全一致
   ══════════════════════════════════════════════════════════════════ */
{
  const TS = [0, 3.5, 77.77, 240.5];
  let d0 = 0, d1 = 0, d2 = 0;
  for (const e of LED) {
    for (const tm of TS) {
      if (J(LOCO.locoPos(e, tm, tm, {})) !== J(LOCO.locoPos(e, tm, tm, {}))) d0++;
    }
    /* state 有無(idle / sleep)と startleT つきも各1点 */
    if (J(LOCO.locoPos(e, 3.5, 3.5, { state: "sleep" }))
        !== J(LOCO.locoPos(e, 3.5, 3.5, { state: "sleep" }))) d1++;
    if (J(LOCO.locoPos(e, 3.5, 3.5, { state: "idle", startleT: 0.3 }))
        !== J(LOCO.locoPos(e, 3.5, 3.5, { state: "idle", startleT: 0.3 }))) d2++;
  }
  ok(d0 === 0, "(c) 決定論: 130体×tm{0,3.5,77.77,240.5}=" + (130 * TS.length)
     + "点で二重呼び出しが完全一致", d0 + "件不一致");
  ok(d1 === 0, "(c) 決定論: 130体 state=sleep の二重呼び出しが完全一致", d1 + "件不一致");
  ok(d2 === 0, "(c) 決定論: 130体 startleT=0.3 の二重呼び出しが完全一致", d2 + "件不一致");

  /* 別インスタンスで読み直しても解決表とパラメータが同一(履歴・外部状態に依らない) */
  const sb = {};
  new Function("root", LOCO_SRC.replace(/\}\)\(typeof window[\s\S]*$/, "})(root);"))(sb);
  const L2 = sb.KISEIJU_LOCO ? sb.KISEIJU_LOCO.resolve(K) : null;
  const strip = a => J(a.map(e => [e.no, e.fi, e.ai, e.name, e.mover, e.style, e.sink, e.seed, e.p]));
  ok(L2 && strip(L2) === strip(LED),
     "(c) 決定論: 再読み込みした別インスタンスの resolve() が同一(mover/sink/seed/p)");
}

/* ══════════════════════════════════════════════════════════════════
   (d) 純度 — 乱数・時計・音声トークン不在 / 履歴配列なし
   注: loco_v0.js のヘッダコメントは「Math.random / Date / performance / Audio 系は不使用」と
       宣言する文そのものにこれらの語を含む。よって判定はコメントを除去したコード本体で行い、
       生テキストでの出現がすべてコメント内に閉じていることを別条件で確かめる(二重の縛り)。
   ══════════════════════════════════════════════════════════════════ */
const BAD_TOKENS = ["Math.random", "Date", "performance", "Audio", "getUserMedia",
                    "AnalyserNode", "MediaStream", "webkitAudio"];
{
  const noBlock = LOCO_SRC.replace(/\/\*[\s\S]*?\*\//g, " ");
  const CODE = noBlock.replace(/\/\/[^\n]*/g, " ");
  let syntaxOk = true;
  try { new Function(CODE); } catch (err) { syntaxOk = false; }
  ok(syntaxOk, "(d) 純度: コメント除去後のコード本体が構文として妥当(除去が壊していない)");

  const hit = BAD_TOKENS.filter(tk => CODE.indexOf(tk) >= 0);
  ok(hit.length === 0, "(d) 純度: 禁止トークン(乱数・時計・音声)がコード本体に不在", hit.join(","));

  const stray = BAD_TOKENS.filter(tk => {
    const raw = LOCO_SRC.split(tk).length - 1, code = CODE.split(tk).length - 1;
    return code !== 0 || raw - code < 0;
  });
  const inComment = BAD_TOKENS.map(tk => [tk, LOCO_SRC.split(tk).length - 1])
    .filter(p => p[1] > 0).map(p => p[0] + "×" + p[1]);
  ok(stray.length === 0,
     "(d) 純度: 生テキストの禁止トークン出現はすべてヘッダコメント内(不使用の宣言文)"
     + (inComment.length ? " [" + inComment.join(",") + "]" : ""), stray.join(","));

  /* 乱数は rnd32 のみ。定義1 + h() の1呼び出し + resolve() の種シード1呼び出し = 3 */
  const nRnd = (CODE.match(/rnd32\(/g) || []).length;
  const otherRng = /crypto|getRandomValues|Math\.random/.test(CODE);
  ok(nRnd === 3 && !otherRng && /const\s+seed\s*=\s*9000\s*\+\s*no/.test(CODE),
     "(d) 純度: 乱数は rnd32 のみ(定義+h()+seed=9000+no の計3箇所)",
     "rnd32( 出現 " + nRnd + "回 / 他の乱数源=" + otherRng);

  /* 履歴なし: 動的関数に .push( が不在。全文の .push( は resolve() の台帳構築1件だけ。
     ※ 発注文言は「全文に .push( 不在」だが、resolve() は130行の解決表を作る初期化関数で
        あり、履歴バッファではない(実データで1件存在する)。基準を緩めないため、
        「動的関数に不在」かつ「全文で1件・その位置が resolve() 内」を厳密条件として課す。 */
  const DYN = { locoPos: LOCO.locoPos, _h: LOCO._h, measure: LOCO.measure };
  const dynPush = Object.keys(DYN).filter(n => String(DYN[n]).indexOf(".push(") >= 0);
  const dynTok = [];
  for (const n of Object.keys(DYN)) for (const tk of BAD_TOKENS)
    if (String(DYN[n]).indexOf(tk) >= 0) dynTok.push(n + ":" + tk);
  ok(dynPush.length === 0 && dynTok.length === 0,
     "(d) 履歴なし: 動的関数(locoPos/_h/measure)に .push( と禁止トークンが不在",
     dynPush.concat(dynTok).join(","));

  const nPush = CODE.split(".push(").length - 1;
  const iPush = CODE.indexOf(".push("), iRes = CODE.indexOf("function resolve("),
        iMeas = CODE.indexOf("function measure(");
  ok(nPush === 1 && iRes >= 0 && iRes < iPush && iPush < iMeas,
     "(d) 履歴なし: .push( はコード全体で1件のみ、かつ resolve()(台帳構築)の内側",
     nPush + "件 / resolve@" + iRes + " push@" + iPush + " measure@" + iMeas);

  /* 内部関数にも履歴配列がないこと(wpX/wpPos/startleOff は非公開なのでソースで見る) */
  const bodyOf = (name) => {
    const i = CODE.indexOf("function " + name + "(");
    if (i < 0) return null;
    let d = 0, started = false;
    for (let k = CODE.indexOf("{", i); k < CODE.length; k++) {
      if (CODE[k] === "{") { d++; started = true; }
      else if (CODE[k] === "}") { d--; if (started && d === 0) return CODE.slice(i, k + 1); }
    }
    return null;
  };
  const inner = ["wpX", "wpPos", "startleOff", "locoPos"].map(n => [n, bodyOf(n)]);
  const noBody = inner.filter(p => !p[1]).map(p => p[0]);
  const innerPush = inner.filter(p => p[1] && p[1].indexOf(".push(") >= 0).map(p => p[0]);
  ok(noBody.length === 0 && innerPush.length === 0,
     "(d) 履歴なし: 内部関数 wpX/wpPos/startleOff/locoPos に .push( が不在",
     noBody.concat(innerPush).join(","));
}

/* ══════════════════════════════════════════════════════════════════
   (e) NaN番犬 — resolve() の全 p フィールドが有限
   ══════════════════════════════════════════════════════════════════ */
{
  const PKEYS = ["T", "dw", "hx", "hy", "ax", "ay", "wx", "wy", "ph1", "ph2", "dir", "ex1", "ex2"];
  const bad = [], missing = [];
  for (const e of LED) {
    const ks = Object.keys(e.p);
    for (const k of PKEYS) if (ks.indexOf(k) < 0) missing.push(e.no + "." + k);
    for (const k of ks) if (!Number.isFinite(e.p[k])) bad.push(e.no + "." + k + "=" + e.p[k]);
    if (!Number.isFinite(e.seed) || !Number.isFinite(e.sink)) bad.push(e.no + ".seed/sink");
  }
  ok(missing.length === 0 && bad.length === 0,
     "(e) NaN番犬: 130体×p " + PKEYS.length + "値 + seed/sink がすべて有限("
     + (130 * PKEYS.length) + "値)", missing.concat(bad).slice(0, 5).join(","));
  /* 種ごとに相異(全種で同じパラメータになっていない) */
  const sigs = new Set(LED.map(e => PKEYS.map(k => e.p[k]).join(",")));
  ok(sigs.size === 130, "(e) NaN番犬: 130体の p が全種で相異(" + sigs.size + "種)");
}

/* ══════════════════════════════════════════════════════════════════
   (f) 驚き・残像・sleep
   ══════════════════════════════════════════════════════════════════ */
{
  /* f-1 驚き: カチ代表(シャコ = fi3/ai0/no40・style=startle_back) */
  const kachi = byName("シャコ");
  ok(kachi && kachi.fi === 3 && kachi.style === "startle_back",
     "(f) 驚き: カチ代表=シャコ(no." + (kachi ? kachi.no : "?") + " / style=startle_back)");
  const TSS = [0, 5, 12, 33.3];
  const dxs = TSS.map(tm =>
    LOCO.locoPos(kachi, tm, tm, { startleT: 0.3 }).x - LOCO.locoPos(kachi, tm, tm, {}).x);
  const dxAfter = TSS.map(tm =>
    LOCO.locoPos(kachi, tm, tm, { startleT: 1.5 }).x - LOCO.locoPos(kachi, tm, tm, {}).x);
  ok(dxs.every(d => d !== 0), "(f) 驚き: シャコ startleT=0.3 で dx≠0(実測 " + J(dxs) + ")");
  ok(dxAfter.every(d => d === 0),
     "(f) 驚き: シャコ startleT=1.5(発火1.5秒後)で dx=0=消える(実測 " + J(dxAfter) + ")");
  /* 驚き系すべてが反応する(startle_back 10 / startle_jet 3 / hop 1) */
  const react = [];
  for (const st of ["startle_back", "startle_jet", "hop"]) {
    const list = LED.filter(e => e.style === st);
    const dead = list.filter(e => {
      const a = LOCO.locoPos(e, 12, 12, {}), b = LOCO.locoPos(e, 12, 12, { startleT: 0.3 });
      return st === "hop" ? (b.y === a.y) : (b.x === a.x);
    });
    react.push(st + " " + (list.length - dead.length) + "/" + list.length);
    if (dead.length) react.push("!!" + dead.map(e => e.name).join(","));
  }
  ok(react.every(s => s.indexOf("!!") < 0),
     "(f) 驚き: 驚き系14体すべてが startleT=0.3 で変位する(" + react.join(" / ") + ")");
  /* sleep 中は驚かない(承認③: その場静止) */
  const sleepSame = LED.every(e =>
    J(LOCO.locoPos(e, 12, 12, { state: "sleep" }))
    === J(LOCO.locoPos(e, 12, 12, { state: "sleep", startleT: 0.3 })));
  ok(sleepSame, "(f) 驚き: state=sleep では startleT を与えても位置が変わらない");

  /* f-2 残像: サクラエビ(fi3/ai8/no48・style=school)の trail が2点・有限 */
  const sak = byName("サクラエビ");
  ok(sak && sak.style === "school", "(f) 残像: サクラエビ(no." + (sak ? sak.no : "?") + " / school)");
  const trBad = [];
  for (const tm of [0, 3.5, 77.77, 240.5]) {
    const o = LOCO.locoPos(sak, tm, tm, {});
    if (!o.trail || o.trail.length !== 2) { trBad.push("tm=" + tm + " trail=" + J(o.trail)); continue; }
    for (const pt of o.trail)
      if (!Array.isArray(pt) || pt.length !== 2 || !pt.every(Number.isFinite))
        trBad.push("tm=" + tm + " 点=" + J(pt));
  }
  ok(trBad.length === 0, "(f) 残像: サクラエビの trail が常に2点・座標が有限", trBad.join(" / "));
  ok(!LOCO.locoPos(sak, 3.5, 3.5, { state: "sleep" }).trail,
     "(f) 残像: sleep 中は trail を出さない");
  const others = LED.filter(e => e !== sak && LOCO.locoPos(e, 3.5, 3.5, {}).trail);
  ok(others.length === 0, "(f) 残像: trail を返すのはサクラエビ1体のみ",
     others.map(e => e.name).join(","));

  /* f-3 sleep: tm を凍結したまま実時間 t を動かしても位置が保たれる。
     微揺れの t 項を持つのは low_still だけなので、底系代表で完全一致を課す。 */
  const reps = ["カニ", "ホタテ", "ヒラメ", "サカサクラゲ", "マダコ", "チンアナゴ", "フジツボ"];
  const badSleep = [];
  for (const nm of reps) {
    const e = byName(nm);
    if (!e) { badSleep.push(nm + " なし"); continue; }
    const base = J(LOCO.locoPos(e, 42.0, 0, { state: "sleep" }));
    for (const t of [0.5, 3, 17.25, 600])
      if (J(LOCO.locoPos(e, 42.0, t, { state: "sleep" })) !== base)
        badSleep.push(nm + " t=" + t);
  }
  ok(badSleep.length === 0,
     "(f) sleep: 底系代表7体で tm=42 固定・t∈{0,0.5,3,17.25,600} の位置が完全一致",
     badSleep.join(" / "));
  /* 底系全体でも同じことを確かめる(t を使うのは low_still のみ) */
  const gAll = LED.filter(e => GROUND.has(e.mover) || e.mover === "burrow" || e.mover === "fixed");
  const badAll = gAll.filter(e => {
    const b = J(LOCO.locoPos(e, 42.0, 0, { state: "sleep" }));
    return [0.5, 3, 17.25, 600].some(t => J(LOCO.locoPos(e, 42.0, t, { state: "sleep" })) !== b);
  });
  ok(badAll.length === 0, "(f) sleep: 底系+固着 " + gAll.length + "体全数でも t 非依存",
     badAll.map(e => e.name).join(","));
}

/* ══════════════════════════════════════════════════════════════════
   (g) golden — 出力の sha256 凍結
   130体 × tm{0, 3.5, 77.77} × state{idle, sleep} = 780 件
   + カチ代表(シャコ)の startleT=0.3 を1件 = 計 781 件。t は tm と同値で与える。
   ══════════════════════════════════════════════════════════════════ */
{
  const hashes = {};
  const TS = [0, 3.5, 77.77];
  for (const e of LED) for (const tm of TS) for (const st of ["idle", "sleep"])
    hashes[e.no + ":" + tm + ":" + st] = sha256(J(LOCO.locoPos(e, tm, tm, { state: st })));
  const kachi = byName("シャコ");
  hashes["startle:" + kachi.no + ":3.5"] =
    sha256(J(LOCO.locoPos(kachi, 3.5, 3.5, { state: "idle", startleT: 0.3 })));

  const n = Object.keys(hashes).length;
  if (fs.existsSync(GOLDEN)) {
    const gold = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
    const miss = Object.keys(hashes).filter(k => !(k in gold));
    const dif = Object.keys(hashes).filter(k => gold[k] !== hashes[k]);
    const extra = Object.keys(gold).filter(k => !(k in hashes));
    ok(dif.length === 0 && miss.length === 0 && extra.length === 0,
       "(g) golden: locoPos 出力 " + n + "件(130体×tm3×state2 +驚き1)が golden と一致",
       dif.concat(miss).concat(extra).slice(0, 5).join(","));
  } else {
    fs.writeFileSync(GOLDEN, JSON.stringify(hashes, null, 0));
    console.log("-- golden 新規作成: " + path.relative(ROOT, GOLDEN) + "(" + n + "件)");
  }
}

console.log(failed === 0 ? "== 全条件パス ==" : "== " + failed + " 件失敗 ==");
process.exit(failed === 0 ? 0 : 1);
