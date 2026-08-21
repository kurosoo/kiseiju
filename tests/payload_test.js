/* 歌ペイロード(makePayload / parsePayload)の往復テスト。
   tests/codec_test.js はコーデック区間だけを見ており、17バイトの中身の詰め方は対象外なので
   こちらで検証する。langIdx の16bit化(ver 2)が正しく往復するかを確かめるのが主目的。

   使い方: node tests/payload_test.js
*/
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

/* index.html から必要な部分だけを切り出して評価する */
function extract(startMarker, endMarker) {
  const i = src.indexOf(startMarker);
  if (i < 0) throw new Error("見つからない: " + startMarker);
  const j = src.indexOf(endMarker, i);
  if (j < 0) throw new Error("見つからない: " + endMarker);
  return src.slice(i, j);
}

const codec = extract("/*__CODEC_BEGIN__*/", "/*__CODEC_END__*/");
const payload = extract("const PAYLOAD_VER", "/* ====");

const sandbox = `
${codec}
const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
function nameFromCode(code, nut){ return "n"+code; }   // 名前生成はここでは検証しない
${payload}
module.exports = { makePayload, parsePayload, PAYLOAD_VER, KiseijuCodec };
`;

const Module = require("module");
const m = new Module("payload-sandbox");
m._compile(sandbox, "payload-sandbox.js");
const { makePayload, parsePayload, PAYLOAD_VER, KiseijuCodec } = m.exports;

let fail = 0;
function check(label, cond, extra) {
  if (!cond) { fail++; console.log("  NG " + label + (extra ? "  " + extra : "")); }
}

/* --- 1. 代表的な値で往復する --- */
const cases = [
  { label: "langIdx=0",     langIdx: 0 },
  { label: "langIdx=255",   langIdx: 255 },   // ver1 の上限。境界
  { label: "langIdx=256",   langIdx: 256 },   // ver1 なら 0 に化けていた値
  { label: "langIdx=2185",  langIdx: 2185 },  // PHOIBLE 全収録時の最大
  { label: "langIdx=65535", langIdx: 65535 }, // 2バイトの上限
];
console.log("往復テスト (ver=" + PAYLOAD_VER + ")");
for (const c of cases) {
  const g = { nut: { p: 40, f: 30, n: 20, v: 60 }, conv: 7, hue: 200,
              langIdx: c.langIdx, seed: 0xDEADBEEF, nameCode: 0xABCD };
  const b = makePayload(g);
  const r = parsePayload(b);
  check(c.label, r.langIdx === c.langIdx, `期待 ${c.langIdx} → 実際 ${r.langIdx}`);
  check(c.label + " seed",     r.seed === 0xDEADBEEF);
  check(c.label + " nameCode", r.nameCode === 0xABCD);
  check(c.label + " hue",      r.hue === 200);
  check(c.label + " conv",     r.conv === 7);
  check(c.label + " ver",      r.ver === PAYLOAD_VER);
  check(c.label + " crc",      KiseijuCodec.crc8(b, 16) === b[16]);
  check(c.label + " 長さ17",   b.length === 17);
}

/* --- 2. 上限を超えた値が飽和すること(黙って別言語に化けないこと) --- */
{
  const g = { nut: { p: 1, f: 1, n: 1, v: 1 }, conv: 0, hue: 0,
              langIdx: 70000, seed: 1, nameCode: 1 };
  const r = parsePayload(makePayload(g));
  check("上限超過は65535に飽和", r.langIdx === 65535, `実際 ${r.langIdx}`);
}

/* --- 3. ver 1 の歌を受け取っても langIdx が壊れないこと(後方互換) --- */
{
  const g = { nut: { p: 10, f: 10, n: 10, v: 10 }, conv: 1, hue: 5,
              langIdx: 200, seed: 42, nameCode: 7 };
  const b = makePayload(g);
  b[1] = 1;                       // ver 1 の歌に偽装
  b[9] = 0;                       // ver 1 では b[9] は常に 0
  b[16] = KiseijuCodec.crc8(b, 16);
  const r = parsePayload(b);
  check("ver1 の langIdx", r.langIdx === 200, `実際 ${r.langIdx}`);
  check("ver1 の ver",     r.ver === 1);
}

/* --- 4. 栄養比率が 0-255 に正規化され、比率として復元できること --- */
{
  const g = { nut: { p: 100, f: 0, n: 0, v: 100 }, conv: 0, hue: 0,
              langIdx: 1, seed: 1, nameCode: 1 };
  const r = parsePayload(makePayload(g));
  const s = r.nut.p + r.nut.f + r.nut.n + r.nut.v;
  check("栄養 p の比率", Math.abs(r.nut.p / s - 0.5) < 0.01, `実際 ${(r.nut.p/s).toFixed(3)}`);
  check("栄養 f が0",    r.nut.f === 0);
}

console.log(fail === 0 ? "== 全条件パス ==" : `== ${fail}件 失敗 ==`);
process.exit(fail === 0 ? 0 : 1);
