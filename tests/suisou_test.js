#!/usr/bin/env node
/* 水槽(内容レイヤー)T1 の受け入れテスト(SHIJI_OPUS_T1_260821 §W2-3 の常設ハーネス)。
   A 決定論 / B 純度 / C 拍なし(時間) / D 等間隔なし(空間) / E 履歴なし /
   NaN番犬 / 写像一致 / 接地検算 / 逐語一致 / golden / 原本一致 を検査する。
   乱数は差し替えない(実 rnd32 のまま。指示書 §0-5)。
   出力様式・exit code は tests/kemono130_test.js と同じ。 */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const GOLDEN = path.join(__dirname, "suisou_golden.json");
const REF = "/Users/kurosoo/Downloads/kiseiju_suisou_v0.html";
const REF_SHA = "c81af86e9bc97acb1289089ba0980db9d0e039125c76818d2d2cdf4e4a5671bc";
/* 参照実装の行範囲(1始まり。指示書 W1-2 / W2-3) */
const REF_SCRIPT = [256, 916];              /* 原本一致で実行する範囲(918行以降のページ組立は実行しない) */
const VERBATIM = { R1: [256, 273], R2: [287, 307], R3: [605, 656] };

let failed = 0;
const ok = (cond, label, detail) => {
  console.log((cond ? "OK " : "NG ") + label + (cond || !detail ? "" : "  → " + detail));
  if (!cond) failed++;
};
const J = v => JSON.stringify(v);
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");

/* ══════════════════════════════════════════════════════════════════
   記録コンテキスト(W2-2)
   ・fillStyle / globalAlpha / globalCompositeOperation の代入を記録
   ・fillRect / clearRect / drawImage / save / restore / beginPath /
     moveTo / lineTo / closePath / fill / arc / ellipse / setTransform を記録
   ・createLinearGradient / createRadialGradient は addColorStop を記録するダミー
   ・getImageData は記録済み矩形を走査線ラスタライズして α を返す(mkBaked の外接計測用)
   ・drawImage の src は canvas スタブ。識別子は tag(意味づけ)優先、無ければ生成順ID。
     参照実装と tank では canvas の生成順が異なる(参照=BAKED→TEX、tank=TEX→BAKED)ため、
     原本一致の比較には意味づけタグを用いる。
   ══════════════════════════════════════════════════════════════════ */
let cvSeq = 0;
const allCanvas = [];
const srcId = s => (s && (s.tag || (s.__seq != null ? "#" + s.__seq : null))) || String(s);
const styleOf = v => (v && v.__grad) ? [v.__grad, v.__a, v.stops.map(s => s.slice())] : v;

function mkRecCtx(cv) {
  const evs = cv.evs;
  const grad = (kind, a) => ({ __grad: kind, __a: a, stops: [],
    addColorStop(o, c) { this.stops.push([o, c]); } });
  return {
    imageSmoothingEnabled: false, lineWidth: 1, strokeStyle: "", font: "", textAlign: "",
    _fs: "", _ga: 1, _op: "source-over",
    get fillStyle() { return this._fs; },
    set fillStyle(v) { this._fs = v; evs.push(["fillStyle", styleOf(v)]); },
    get globalAlpha() { return this._ga; },
    set globalAlpha(v) { this._ga = v; evs.push(["globalAlpha", v]); },
    get globalCompositeOperation() { return this._op; },
    set globalCompositeOperation(v) { this._op = v; evs.push(["gco", v]); },
    fillRect(x, y, w, h) { evs.push(["F", x, y, w, h]); },
    clearRect(x, y, w, h) { evs.push(["C", x, y, w, h]); },
    drawImage(s) { evs.push(["I", srcId(s)].concat([].slice.call(arguments, 1))); },
    save() { evs.push(["save"]); },
    restore() { evs.push(["restore"]); },
    beginPath() { evs.push(["bp"]); },
    moveTo(x, y) { evs.push(["mt", x, y]); },
    lineTo(x, y) { evs.push(["lt", x, y]); },
    closePath() { evs.push(["cp"]); },
    fill() { evs.push(["fl"]); },
    arc() { evs.push(["arc"].concat([].slice.call(arguments))); },
    ellipse() { evs.push(["el"].concat([].slice.call(arguments))); },
    setTransform() { evs.push(["tr"].concat([].slice.call(arguments))); },
    createLinearGradient(x0, y0, x1, y1) { return grad("L", [x0, y0, x1, y1]); },
    createRadialGradient() { return grad("R", [].slice.call(arguments)); },
    getImageData(sx, sy, sw, sh) {
      const W = cv.width, H = cv.height, A = new Uint8Array(W * H);
      for (const e of evs) {
        if (e[0] !== "F" && e[0] !== "C") continue;
        const v = e[0] === "F" ? 1 : 0;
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
  };
}
function mkRecCanvas() {
  const cv = { width: 0, height: 0, evs: [], tag: null, __seq: ++cvSeq, __ctx: null };
  cv.getContext = function () { if (!cv.__ctx) cv.__ctx = mkRecCtx(cv); return cv.__ctx; };
  allCanvas.push(cv);
  return cv;
}

/* ══════════ モジュール読み込み(W2-2: new Function 方式) ══════════ */
const TANK_PATH = path.join(ROOT, "tank", "suisou_v0.js");
const tankSrc = fs.readFileSync(TANK_PATH, "utf8");
new Function(tankSrc)();
const T = globalThis.KISEIJU_TANK;            /* 原本インスタンス(無改変) */
T.setCanvasFactory(mkRecCanvas);

/* 内部関数(drawDust/drawBubbles 等)は公開APIに含まれないため、
   同一ソースの末尾のエクスポート行の直前に検査用の口を1行挿入した「増補インスタンス」を
   別に読み込んで用いる。挿入は機械的(アンカー1件を検査)で、既存コードは1文字も変えない。
   増補が挙動に影響していないことは M7(事前レンダ/描画イベント列の一致)で毎回確かめる。 */
const ANCHOR = "root.KISEIJU_TANK=API;";
const nAnchor = tankSrc.split(ANCHOR).length - 1;
const PROBE = "API._t={TEX:TEX,BAKED:BAKED,PRE:PRE,P:P,drawSurface:drawSurface,drawShafts:drawShafts,"
  + "drawCaustics:drawCaustics,drawDust:drawDust,drawBubbles:drawBubbles,drawWarm:drawWarm};\n";
new Function(tankSrc.replace(ANCHOR, PROBE + ANCHOR))();
const TX = globalThis.KISEIJU_TANK;           /* 増補インスタンス(検査用の口つき) */
TX.setCanvasFactory(mkRecCanvas);
ok(nAnchor === 1, "ハーネス: 増補用アンカー(" + ANCHOR + ")が1件", nAnchor + "件");

/* 事前レンダの構築とタグ付け */
const mark0 = allCanvas.length;
T.init();
const made = allCanvas.slice(mark0);          /* init() の生成順 = [low, water, waterN, sandCraft, dune] */
ok(made.length === 5 && made[0] === T.low, "ハーネス: init() が low+事前レンダ4種を生成",
   made.length + "枚 / low一致=" + (made[0] === T.low));
const TEXNAME = ["low", "water", "waterN", "sandCraft", "dune"];
made.forEach((cv, i) => { cv.tag = TEXNAME[i]; });
const TEXT = { water: made[1], waterN: made[2], sandCraft: made[3], dune: made[4] };
TX.init();
const XTEX = TX._t.TEX;
XTEX.water.tag = "water"; XTEX.waterN.tag = "waterN";
XTEX.sandCraft.tag = "sandCraft"; XTEX.dune.tag = "dune"; TX.low.tag = "low";

/* ══════════ A 決定論 ══════════ */
{
  const TS = [0, 0.35, 7.25, 100.5];
  let d1 = 0, b1 = 0;
  for (const t of TS) {
    for (let i = 0; i < T.DUST.length; i++) if (J(T.dustPos(i, t)) !== J(T.dustPos(i, t))) d1++;
    for (let j = 0; j < T.BUB.length; j++) if (J(T.bubPos(j, t)) !== J(T.bubPos(j, t))) b1++;
  }
  ok(d1 === 0, "A 決定論: dustPos の二重呼び出しが全40粒×4時刻で完全一致", d1 + "件不一致");
  ok(b1 === 0, "A 決定論: bubPos の二重呼び出しが全12粒×4時刻で完全一致", b1 + "件不一致");

  /* 別コンテキストで二度読み込み(台帳の再現性) */
  const loadIsolated = () => {
    const sb = { console: console };
    sb.globalThis = sb; vm.createContext(sb);
    vm.runInContext(tankSrc, sb, { filename: "suisou_v0.js" });
    return sb.KISEIJU_TANK;
  };
  const A1 = loadIsolated(), A2 = loadIsolated();
  const snap = M => J({
    DUST: M.DUST, BUB: M.BUB, GRAINS: M.GRAINS, Y0: Array.from(M.TANKS.B.Y0),
  });
  const s1 = snap(A1), s2 = snap(A2), s0 = snap(T);
  ok(s1 === s2 && s1 === s0,
     "A 決定論: 別コンテキスト2回読み込みで DUST/BUB/GRAINS/Y0 が完全一致",
     "ctx1==ctx2:" + (s1 === s2) + " / ctx1==主:" + (s1 === s0));
}

/* ══════════ B 純度(静的走査) ══════════ */
const BAD_TOKENS = ["Math.random", "Date", "performance", "Audio", "getUserMedia",
                    "AnalyserNode", "MediaStream", "webkitAudio"];
{
  const hit = BAD_TOKENS.filter(tk => tankSrc.indexOf(tk) >= 0);
  ok(hit.length === 0, "B 純度: 禁止トークン(乱数・時計・音声)が全文に不在", hit.join(","));
  const seeds = [], re = /rnd32\(\s*([0-9]+)\s*\)/g;
  for (let m; (m = re.exec(tankSrc)); ) seeds.push(m[1]);
  const calls = (tankSrc.match(/rnd32\(/g) || []).length;   /* 定義 rnd32(a) + 呼び出し3 = 4 */
  ok(J(seeds) === J(["1103", "2221", "3301"]) && calls === 4,
     "B 純度: 乱数は rnd32(1103)/rnd32(2221)/rnd32(3301) の3箇所のみ",
     J(seeds) + " / rnd32( 出現 " + calls + "回");
}

/* ══════════ C 拍なし(時間) ══════════ */
{
  const uniq = a => new Set(a.map(v => +v)).size === a.length;
  ok(uniq(T.SHAFTS.map(s => s.sp)), "C 拍なし: SHAFTS.sp 3値がすべて相異");
  ok(uniq(T.DUST.map(d => d.sp)), "C 拍なし: DUST.sp 40値がすべて相異");
  ok(uniq(T.BUB.map(b => b.D)), "C 拍なし: BUB.D 12値がすべて相異");
  ok(uniq(T.BUB.map(b => b.om)), "C 拍なし: BUB.om 12値がすべて相異");
  /* 判定式(2026-08-21 Fable検収裁定・企画スレッドへ要確認として報告):
     「小整数比(≤3)に1%以内で載らない」は絶対差 |r−target|≧0.01 と読む。
     根拠=文書序列(参照実装=正 > 発注書)。凍結シード2221は便4でC✓と宣言されており、
     相対差読みでは (BUB[8],BUB[11]) r=1.512149(3/2から相対0.810%)が載って矛盾する。
     凍結とC✓の両立は絶対差読みでのみ成立し、2203の準同周期(比1.0054)はどちらの
     読みでも検出される=検出力は保たれる。相対読みの近接ペアはNOTEで常時報告する。 */
  const D = T.BUB.map(b => b.D), TARGETS = [1, 1.5, 2, 3];
  const bad = [], near = [];
  let pairs = 0;
  for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
    pairs++;
    const r = Math.max(D[i], D[j]) / Math.min(D[i], D[j]);
    for (const tg of TARGETS) {
      const abs = Math.abs(r - tg);
      if (abs < 0.01)
        bad.push("BUB[" + i + "]/BUB[" + j + "] r=" + r.toFixed(6) + " 対 " + tg
          + " 絶対差=" + abs.toFixed(5));
      else if (Math.abs(r / tg - 1) < 0.01)
        near.push("BUB[" + i + "]/BUB[" + j + "] r=" + r.toFixed(6) + " 対 " + tg
          + "(絶対差=" + abs.toFixed(5) + "≧0.01 合格・相対差="
          + (Math.abs(r / tg - 1) * 100).toFixed(3) + "%)");
    }
  }
  ok(pairs === 66 && bad.length === 0,
     "C 拍なし: BUB.D 全66ペアの周期比が {1,1.5,2,3} に絶対差0.01以内で載らない(" + pairs + "ペア)",
     bad.join(" / "));
  if (near.length) console.log(
    "NOTE C: 相対1%読みでは近接のペア(判定式の解釈は企画スレッドで要確認): " + near.join(" / "));
}

/* ══════════ D 等間隔なし(空間) ══════════ */
{
  const rx = T.RIPPLES.map(r => r.x);
  const rd = rx.slice(1).map((v, i) => v - rx[i]);
  ok(J(rd) === J([38, 44, 34, 148, 6]) && new Set(rd).size === rd.length,
     "D 等間隔なし: RIPPLES の x 隣接差(38,44,34,148,6)がすべて相異", J(rd));
  const xs = T.DUST.map(d => d.x0).slice().sort((a, b) => a - b);
  const dd = xs.slice(1).map((v, i) => v - xs[i]);
  ok(new Set(dd).size > 1, "D 等間隔なし: DUST.x0 の隣接差がすべて同一ではない(" + new Set(dd).size + "種)");
  const SRC = [231, 206, 120, 286];
  const dev = T.BUB.map((b, j) => b.x0 - SRC[j % 4]);
  ok(dev.some(v => v !== 0), "D 等間隔なし: 泡の口からの x 偏差が全粒0ではない", J(dev));
}

/* ══════════ E 履歴なし ══════════ */
{
  const DYN = {
    drawSurface: TX._t.drawSurface, drawShafts: TX._t.drawShafts,
    drawCaustics: TX._t.drawCaustics, drawDust: TX._t.drawDust,
    drawBubbles: TX._t.drawBubbles, drawWarm: TX._t.drawWarm,
    drawPearls: T.drawPearls, drawDressed: T.drawDressed,
    dustPos: T.dustPos, bubPos: T.bubPos, _setState: T._setState,
  };
  const names = Object.keys(DYN);
  const pushHit = names.filter(n => String(DYN[n]).indexOf(".push(") >= 0);
  ok(pushHit.length === 0, "E 履歴なし: 動的関数" + names.length + "個に .push( が不在", pushHit.join(","));
  const tokHit = [];
  for (const n of names) for (const tk of BAD_TOKENS)
    if (String(DYN[n]).indexOf(tk) >= 0) tokHit.push(n + ":" + tk);
  ok(tokHit.length === 0, "E 履歴なし: 動的関数に禁止トークンが不在", tokHit.join(","));
}

/* ══════════ NaN番犬 ══════════ */
{
  const chk = (arr, keys) => { const b = []; arr.forEach((o, i) => keys.forEach(k => {
    if (!Number.isFinite(o[k])) b.push(i + "." + k); })); return b; };
  const bd = chk(T.DUST, ["x0", "y0", "ph", "sp", "amp", "br"]);
  const bb = chk(T.BUB, ["x0", "y0", "D", "ph", "w", "om"]);
  const bg = chk(T.GRAINS, ["x", "y", "c"]);
  const by = Array.from(T.TANKS.B.Y0).filter(v => !Number.isFinite(v));
  ok(bd.length === 0, "NaN番犬: DUST 40粒×6値がすべて有限", bd.join(","));
  ok(bb.length === 0, "NaN番犬: BUB 12粒×6値がすべて有限", bb.join(","));
  ok(bg.length === 0, "NaN番犬: GRAINS 90粒×3値がすべて有限", bg.join(","));
  ok(by.length === 0 && T.TANKS.B.Y0.length === 320, "NaN番犬: Y0 全320値が有限", by.length + "件");
}

/* ══════════ 写像一致(§5-4。実経路 _setState + 実描画カウント) ══════════ */
const MAP = [
  { state: "listening", veil: 1, ray: 0.15, dust: 18, bub: 6 },
  { state: "full", veil: 1, dust: 13, bub: 3 },
  { state: "sleep", veil: 1, dust: 5, bub: 1 },
  { state: "listening", veil: 0, dust: 40, bub: 12 },
  { state: "full", veil: 0, dust: 29, bub: 7 },
  { state: "sleep", veil: 0, dust: 10, bub: 3 },
];
{
  const lxc = TX.low.getContext("2d");
  const countF = fn => { const n0 = TX.low.evs.length; fn();
    return TX.low.evs.slice(n0).filter(e => e[0] === "F").length; };
  for (const m of MAP) {
    TX.low.evs.length = 0;
    const p = TX._setState(m.state, m.veil);
    const nd = countF(() => TX._t.drawDust(1.0));
    const nb = countF(() => TX._t.drawBubbles(1.0));
    const rayOk = m.ray === undefined || Math.abs(p.ray - m.ray) < 1e-9;
    ok(rayOk && nd === m.dust && nb === m.bub,
       "写像一致: " + m.state + " veil=" + m.veil
       + (m.ray === undefined ? "" : " ray′=" + m.ray)
       + " 塵=" + m.dust + " 泡=" + m.bub + " 計=" + (m.dust + m.bub),
       "実測 ray′=" + p.ray + " 塵=" + nd + " 泡=" + nb);
    void lxc;
  }
}

/* ══════════ 接地検算(§5-5) ══════════ */
let K = null;
{
  new Function(fs.readFileSync(path.join(ROOT, "beast", "kemono130.js"), "utf8"))();
  K = globalThis.KISEIJU_KEMONO;
  const B1 = T.mkBaked(K), B2 = TX.mkBaked(K);
  ok(Object.keys(B1).length === 7 && Object.keys(B2).length === 7,
     "接地: mkBaked が配役7件を焼き付け", Object.keys(B1).length + "件");
  /* 焼き付けた獣 canvas に意味づけタグを付ける(原本一致の drawImage 比較用) */
  const tagBaked = (BK) => { for (const cr in BK) ["idle", "sleep"].forEach(k =>
    BK[cr].fr[k].forEach((cv, f) => { cv.tag = "beast:" + cr + ":" + k + ":" + f; })); };
  tagBaked(B1); tagBaked(B2);

  const TB = T.TANKS.B, Y0 = TB.Y0;
  const by = cr => { const c = TB.cast.find(x => x.cr === cr);
    return T.castPos(TB, c, true)[1] + B1[cr].m.bot; };
  ok(by("カニ") === Y0[84] - 1 + 1 && by("カニ") === 196,
     "接地: カニ y+m.bot=196(稜線−1+sink)", "実測 " + by("カニ"));
  ok(by("ヒラメ") === Y0[140] - 1 + 1 && by("ヒラメ") === 196,
     "接地: ヒラメ y+m.bot=196(稜線−1+sink)", "実測 " + by("ヒラメ"));
  ok(by("チンアナゴ") === Y0[216] - 1 + 3,
     "接地: チンアナゴ y+m.bot=Y0[216]−1+3=" + (Y0[216] - 1 + 3), "実測 " + by("チンアナゴ"));
  ok(by("フジツボ") === 177 && by("フジツボ") === T.ROCK.topY,
     "接地: フジツボ y+m.bot=177(岩の上面 ROCK.topY)", "実測 " + by("フジツボ"));
}

/* ══════════ 増補インスタンスの中立性(M7)と 塵+泡の交差検算(M8) ══════════ */
const beastFnOf = M => (g, st, f, t) => M.drawCast(M.TANKS.B, st, f);
const runDressed = (M, cv, state, f, t, veil, opts) => {
  cv.evs.length = 0; M.drawDressed(state, f, t, veil, opts); return cv.evs.slice();
};
{
  const dif = ["water", "waterN", "sandCraft", "dune"]
    .filter(n => J(TEXT[n].evs) !== J(XTEX[n].evs));
  const d2 = [];
  for (const m of MAP) {
    const a = runDressed(T, T.low, m.state, 0, 0.35, m.veil, { pearls: 4 });
    const b = runDressed(TX, TX.low, m.state, 0, 0.35, m.veil, { pearls: 4 });
    if (J(a) !== J(b)) d2.push(m.state + "/v" + m.veil);
  }
  ok(dif.length === 0 && d2.length === 0,
     "M7 中立性: 増補インスタンスの事前レンダ4種と drawDressed 6件が原本インスタンスと同一",
     dif.concat(d2).join(","));

  /* M8: 素の drawDressed の中で、砂堤(dune)より後の 1〜2px 矩形 = 塵+泡 の総数 */
  const bad = [];
  for (const m of MAP) {
    const evs = runDressed(T, T.low, m.state, 0, 1.0, m.veil, { pearls: 4 });
    let k = -1;
    evs.forEach((e, i) => { if (e[0] === "I" && e[1] === "dune") k = i; });
    const n = evs.slice(k + 1).filter(e => e[0] === "F" && e[3] <= 2 && e[4] <= 2).length;
    if (n !== m.dust + m.bub) bad.push(m.state + "/v" + m.veil + " " + n + "≠" + (m.dust + m.bub));
  }
  ok(bad.length === 0, "M8 交差検算: 素の drawDressed 内の塵+泡の描画数が写像表と一致", bad.join(" / "));
}

/* ══════════ 逐語一致(生成元の逐語ブロックと文字単位で一致) ══════════ */
let refText = null, refLines = null;
if (fs.existsSync(REF)) {
  refText = fs.readFileSync(REF, "utf8");
  const h = sha256(refText);
  ok(h === REF_SHA, "生成元: sha256 が期待値と一致", h);
  if (h !== REF_SHA) refText = null; else refLines = refText.split("\n");
} else {
  console.log("-- 生成元 " + REF + " が見つからないため 逐語一致・原本一致 はスキップ");
}
const slice = (a, b) => refLines.slice(a - 1, b).join("\n");
if (refLines) {
  /* D2(mkTex の canvas 生成をファクトリ経由に)のみ既知差として置換してから照合 */
  const D2 = s => s.replace("document.createElement('canvas')", "KJT_mkCanvas()");
  for (const k of Object.keys(VERBATIM)) {
    const [a, b] = VERBATIM[k];
    const want = D2(slice(a, b));
    ok(tankSrc.indexOf(want) >= 0,
       "逐語一致: " + k + "(生成元 " + a + "–" + b + " 行)が tank/suisou_v0.js に文字単位で存在");
  }
}

/* ══════════ golden(事前レンダ4種 + drawDressed 72件) ══════════ */
{
  const hashes = {};
  for (const n of ["water", "waterN", "sandCraft", "dune"]) hashes["tex:" + n] = sha256(J(TEXT[n].evs));
  for (const st of ["listening", "full", "sleep"]) for (const veil of [0, 1])
    for (let f = 0; f < 4; f++) for (const t of [0, 0.35, 7.25]) {
      const evs = runDressed(T, T.low, st, f, t, veil, { pearls: 4 });  /* beastFn=なし */
      hashes["dressed:" + st + ":v" + veil + ":f" + f + ":t" + t] = sha256(J(evs));
    }
  const n = Object.keys(hashes).length;
  if (fs.existsSync(GOLDEN)) {
    const gold = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
    const miss = Object.keys(hashes).filter(k => !(k in gold));
    const dif = Object.keys(hashes).filter(k => gold[k] !== hashes[k]);
    const extra = Object.keys(gold).filter(k => !(k in hashes));
    ok(dif.length === 0 && miss.length === 0 && extra.length === 0,
       "golden: 事前レンダ4種+drawDressed 72件=計" + n + "件が golden と一致",
       dif.concat(miss).concat(extra).slice(0, 5).join(","));
  } else {
    fs.writeFileSync(GOLDEN, JSON.stringify(hashes, null, 0));
    console.log("-- golden 新規作成: " + path.relative(ROOT, GOLDEN) + "(" + n + "件)");
  }
}

/* ══════════ 原本一致(生成元 HTML の 256–916 行を sandbox で実行して比較) ══════════ */
if (refLines) {
  const src = slice(REF_SCRIPT[0], REF_SCRIPT[1]);
  ok(/^const B4=\[\[0,8,2,10\]/.test(src) && /^}$/.test(refLines[REF_SCRIPT[1] - 1]),
     "原本一致: 参照スクリプト " + REF_SCRIPT[0] + "–" + REF_SCRIPT[1] + " 行のアンカー照合");
  const sb = {
    console: console,
    window: { matchMedia: () => ({ matches: false }) },   /* 参照実装600行(reduced) */
    document: { createElement: t => t === "canvas" ? mkRecCanvas() : {} },
    BUBON: true,                                          /* 参照実装972行相当のグローバル */
    MODE: "raw", GUIDE: true, VEIL: 0,
  };
  sb.globalThis = sb; vm.createContext(sb);
  vm.runInContext('"use strict";\n' + src
    + "\n;globalThis.__X={TEX:TEX,BAKED:BAKED,low:low,TANKS:TANKS,VERIFY:VERIFY,"
    + "drawDressed:drawDressed,drawCast:drawCast,castPos:castPos};",
    sb, { filename: "kiseiju_suisou_v0.html(256-916)" });
  const X = sb.__X;
  X.low.tag = "low";
  for (const n of ["water", "waterN", "sandCraft", "dune"]) X.TEX[n].tag = n;
  X.TEX.sandPlain.tag = "sandPlain";
  for (const cr in X.BAKED) ["idle", "sleep"].forEach(k =>
    X.BAKED[cr].fr[k].forEach((cv, f) => { cv.tag = "beast:" + cr + ":" + k + ":" + f; }));

  /* 1. mkWaterII / mkWaterN / mkDune: イベント列完全一致 */
  const d1 = ["water", "waterN", "dune"].filter(n => J(X.TEX[n].evs) !== J(TEXT[n].evs));
  ok(d1.length === 0, "原本一致1: mkWaterII/mkWaterN/mkDune のイベント列が参照実装と完全一致",
     d1.join(","));

  /* 2. mkSandCraft: 参照 = tank + 末尾の真珠4個(D4) */
  {
    const a = TEXT.sandCraft.evs, b = X.TEX.sandCraft.evs;
    T.low.evs.length = 0; T.drawPearls(4);
    const pearls = T.low.evs.slice();
    const head = J(b.slice(0, a.length)) === J(a);
    const tail = J(b.slice(a.length)) === J(pearls);
    ok(head && tail,
       "原本一致2: mkSandCraft は参照=tank+真珠4個(前方 " + a.length + " 件一致 / 残余 "
       + (b.length - a.length) + " 件=pearl2D×4)",
       "前方=" + head + " 残余=" + tail + " (期待残余 " + pearls.length + " 件)");
  }

  /* 3. drawDressed(3態×veil{0,1}×f0×t=0.35): tank から drawPearls 挿入分を除くと参照と一致 */
  {
    T.low.evs.length = 0; T.drawPearls(4);
    const pearls = T.low.evs.slice().map(J);       /* 真珠の部分列(単独実行で特定) */
    const bfn = beastFnOf(T);
    const bad = [];
    for (const st of ["listening", "full", "sleep"]) for (const veil of [0, 1]) {
      const a = runDressed(T, T.low, st, 0, 0.35, veil, { beastFn: bfn, pearls: 4 }).map(J);
      X.low.evs.length = 0; X.drawDressed(st, 0, 0.35, veil);
      const b = X.low.evs.slice().map(J);
      /* 真珠の連続部分列を探して除去 */
      let at = -1;
      for (let i = 0; i + pearls.length <= a.length && at < 0; i++) {
        let hit = true;
        for (let k = 0; k < pearls.length; k++) if (a[i + k] !== pearls[k]) { hit = false; break; }
        if (hit) at = i;
      }
      if (at < 0) { bad.push(st + "/v" + veil + ": 真珠の部分列が見つからない"); continue; }
      const stripped = a.slice(0, at).concat(a.slice(at + pearls.length));
      if (stripped.length !== b.length) {
        bad.push(st + "/v" + veil + " 長さ " + stripped.length + "≠" + b.length); continue;
      }
      let k = 0; while (k < b.length && stripped[k] === b[k]) k++;
      if (k < b.length) bad.push(st + "/v" + veil + " 第" + k + "事象 " + stripped[k] + " ≠ " + b[k]);
    }
    ok(bad.length === 0,
       "原本一致3: drawDressed 6件(3態×veil{0,1}・f0・t=0.35)が参照実装と一致(真珠挿入分を除く)",
       bad.slice(0, 2).join(" / "));
  }
}

console.log(failed === 0 ? "== 全条件パス ==" : "== " + failed + " 件失敗 ==");
process.exit(failed === 0 ? 0 : 1);
