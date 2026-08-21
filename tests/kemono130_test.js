#!/usr/bin/env node
/* 獣130体の機械検品(HACCHUSHO_kemono130_260806 §5-2 の常設ハーネス)。
   1) 台帳: 10族×13相=130、ai重複なし、全体apv=1
   2) 2,600描画: fillRect座標の整数性 / [-8,39]域内 / [0,31]外クリップは凍結エイの
      4点(-1,15 / 32,6 / 32,7 / 32,8)のみ許容
   3) 接地検査(kemono Q2・正文 2026-08-22 転記): 各体の idle f0(q=1・ボブ補正なし)で
      face() が描く全画素について、当該画素からチェビシェフ距離3以内(dx,dy∈[−3,+3] の
      7×7 近傍)に本体マスク画素(mask(x+0.5, y+0.5, 1)=真)が少なくとも1つ存在すること。
      32×32 域外の顔画素は判定対象外。全130体合格(2026-08-21 ユーザー承認Q2)
   4) ピクセル凍結: 全2,600描画の描画列ハッシュを golden と照合(初回は golden を生成。
      参照実装 kiseiju_130_grid_v0_1.html が手元にあれば原本との一致も検証) */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const GOLDEN = path.join(__dirname, "kemono130_golden.json");
const REF = "/Users/kurosoo/Downloads/kiseiju_130_grid_v0_1.html";
let failed = 0;
const ok = (cond, label, detail) => {
  console.log((cond ? "OK " : "NG ") + label + (cond || !detail ? "" : "  → " + detail));
  if (!cond) failed++;
};

/* ---- モジュール読み込み ---- */
new Function(fs.readFileSync(path.join(ROOT, "beast", "kemono130.js"), "utf8"))();
const K = globalThis.KISEIJU_KEMONO;
const ALL = K.ROWS.flat();
const STATES = Object.keys(K.STATES);
const S = K.S;

/* ---- 1) 台帳 ---- */
ok(K.ROWS.length === 10 && K.ROWS.every(r => r.length === 13), "台帳: 10族×13相");
ok(ALL.length === 130, "台帳: 総数130");
ok(K.ROWS.every(r => r.map(b => b.ai).join() === "0,1,2,3,4,5,6,7,8,9,10,11,12"),
   "台帳: 各族の相 0..12 が重複・欠落なし");
ok(ALL.every(b => b.apv === 1), "台帳: 全130体 apv=1");

/* ---- 描画レコーダ ---- */
function record(B, st, f) {
  const evs = [];
  const ctx = {
    fillStyle: "",
    clearRect(x, y, w, h) { evs.push(["C", x, y, w, h]); },
    fillRect(x, y, w, h) { evs.push(["F", x, y, w, h, this.fillStyle]); },
  };
  K.drawBeast(ctx, B, st, f);
  return evs;
}

/* ---- 2) 2,600描画の機械検品 ---- */
const CLIP_WHITELIST = new Set(["-1,15", "32,6", "32,7", "32,8"]);
const MANTA = ALL.find(b => b.fi === 7 && b.ai === 8);
let draws = 0, nonInt = 0, outDomain = 0;
const clipViolations = [], clipManta = new Set();
for (const B of ALL) for (const st of STATES) for (let f = 0; f < 4; f++) {
  const evs = record(B, st, f); draws++;
  for (const e of evs) {
    if (e[0] !== "F") continue;
    const [, x, y, w, h] = e;
    if (![x, y, w, h].every(Number.isInteger)) { nonInt++; continue; }
    for (let ix = x; ix < x + w; ix++) for (let iy = y; iy < y + h; iy++) {
      if (ix < -8 || ix > 39 || iy < -8 || iy > 39) outDomain++;
      if (ix < 0 || ix > 31 || iy < 0 || iy > 31) {
        const key = ix + "," + iy;
        if (B === MANTA && CLIP_WHITELIST.has(key)) clipManta.add(key);
        else clipViolations.push(B.cr + " " + st + " f" + f + " (" + key + ")");
      }
    }
  }
}
ok(draws === 2600, "検品: 2,600描画を実行(実測 " + draws + ")");
ok(nonInt === 0, "検品: 1×1 fillRect 座標の非整数 0件", nonInt + "件");
ok(outDomain === 0, "検品: [-8,39]域外 0件", outDomain + "件");
ok(clipViolations.length === 0, "検品: [0,31]外は凍結エイの4点のみ",
   clipViolations.slice(0, 5).join(" / "));
ok(clipManta.size <= 4, "検品: エイのクリップ点数 " + clipManta.size + "≦4");

/* ---- 3) 接地検査(顔画素がマスクから距離3以内・q=1) ---- */
{
  let facePix = null;
  K._wrapFace((orig, args) => {
    const g = args[0];
    const inner = {
      clearRect(x, y, w, h) { g.clearRect(x, y, w, h); },
      fillRect(x, y, w, h) { if (facePix) facePix.push([x, y]); g.fillRect(x, y, w, h); },
      get fillStyle() { return g.fillStyle; },
      set fillStyle(v) { g.fillStyle = v; },
    };
    const a2 = [...args]; a2[0] = inner;
    return orig.apply(null, a2);
  });
  const D = 3, badList = [];
  for (const B of ALL) {
    const M = new Uint8Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++)
      if (B.mask(x + 0.5, y + 0.5, 1)) M[y * S + x] = 1;
    facePix = [];
    record(B, "idle", 0);
    const near = (x, y) => {
      for (let dy = -D; dy <= D; dy++) for (let dx = -D; dx <= D; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < S && ny >= 0 && ny < S && M[ny * S + nx]) return true;
      } return false;
    };
    if (facePix.some(([x, y]) => x >= 0 && x < S && y >= 0 && y < S && !near(x, y)))
      badList.push(B.cr);
    facePix = null;
  }
  ok(badList.length === 0, "接地: 全130体の顔画素がマスクから距離3以内",
     badList.slice(0, 5).join(","));
}

/* ---- 4) ピクセル凍結(ハッシュ台帳) ---- */
/* _wrapFace は fillStyle を外側へ透過するため、適用後も描画列(色含む)は不変。 */
const hashes = {};
for (const B of ALL) for (const st of STATES) for (let f = 0; f < 4; f++) {
  const key = K.no(B) + ":" + st + ":" + f;
  hashes[key] = crypto.createHash("sha1")
    .update(JSON.stringify(record(B, st, f))).digest("hex").slice(0, 12);
}
if (fs.existsSync(GOLDEN)) {
  const gold = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
  const diff = Object.keys(hashes).filter(k => gold[k] !== hashes[k]);
  ok(diff.length === 0, "凍結: golden と全2,600一致", diff.slice(0, 5).join(","));
} else {
  fs.writeFileSync(GOLDEN, JSON.stringify(hashes, null, 0));
  console.log("-- golden 新規作成: " + path.relative(ROOT, GOLDEN));
}

/* ---- 4b) 参照実装の原本との一致(原本が手元にあるときのみ) ---- */
if (fs.existsSync(REF)) {
  const src = fs.readFileSync(REF, "utf8").match(/<script>([\s\S]*?)<\/script>/)[1];
  const mkCtx = () => ({ fillStyle: "", fillRect() {}, clearRect() {}, drawImage() {},
    save() {}, restore() {}, createRadialGradient: () => ({ addColorStop() {} }) });
  const mkCv = () => ({ width: 0, height: 0, getContext: mkCtx, appendChild() {}, setAttribute() {} });
  const mkEl = () => ({ className: "", innerHTML: "", textContent: "", appendChild() {},
    addEventListener() {}, setAttribute() {}, querySelectorAll: () => [] });
  const sb = { document: { createElement: t => t === "canvas" ? mkCv() : mkEl(),
      getElementById: () => mkEl() }, window: {}, requestAnimationFrame() {},
    console, Math, Uint8Array, Set, parseInt, String };
  sb.globalThis = sb; vm.createContext(sb);
  vm.runInContext(src + "\n;globalThis.__X={FROZEN,GOTSU_NEW,KACHI_NEW,CHIDI_NEW,BURURU_NEW,SARARI_NEW,YURARI_NEW,AON_NEW,HOO_NEW,MONYO_NEW,SHIN_NEW,drawBeast};", sb, { filename: "ref.js" });
  const X = sb.__X;
  const NEWS = [X.GOTSU_NEW, X.CHIDI_NEW, X.BURURU_NEW, X.KACHI_NEW, X.MONYO_NEW,
    X.SARARI_NEW, X.AON_NEW, X.YURARI_NEW, X.HOO_NEW, X.SHIN_NEW];
  let diff = 0, total = 0;
  for (let fi = 0; fi < 10; fi++) {
    const row = X.FROZEN.filter(b => b.fi === fi).concat(NEWS[fi]).sort((a, b) => a.ai - b.ai);
    for (const B of row) for (const st of STATES) for (let f = 0; f < 4; f++) {
      const evs = [];
      const ctx = { fillStyle: "",
        clearRect(x, y, w, h) { evs.push(["C", x, y, w, h]); },
        fillRect(x, y, w, h) { evs.push(["F", x, y, w, h, this.fillStyle]); } };
      X.drawBeast(ctx, B, st, f); total++;
      const h = crypto.createHash("sha1").update(JSON.stringify(evs)).digest("hex").slice(0, 12);
      if (hashes[(B.fi * 13 + B.ai + 1) + ":" + st + ":" + f] !== h) diff++;
    }
  }
  ok(diff === 0 && total === 2600, "移植忠実性: 参照実装の原本と全2,600描画一致(" + total + "件)",
     diff + "件不一致");
} else {
  console.log("-- 参照実装の原本が見つからないため 4b はスキップ(golden照合が守る)");
}

console.log(failed === 0 ? "== 全条件パス ==" : "== " + failed + " 件失敗 ==");
process.exit(failed === 0 ? 0 : 1);
