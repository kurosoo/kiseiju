#!/usr/bin/env node
/* 希少音検出器の合成波形テスト。
   index.html の /*__SNDDET_BEGIN__* / 〜 /*__SNDDET_END__* / 間を抽出して Node で実行し、
   合成波形に対する検出(クリック・放出音・トリル・ʙ・うがい)と、
   非対象音(母音・ホワイトノイズ・純音)で誤検出しないことを検証する。 */
"use strict";
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const m = src.match(/\/\*__SNDDET_BEGIN__\*\/([\s\S]*?)\/\*__SNDDET_END__\*\//);
if (!m) { console.error("SNDDET マーカーが見つからない"); process.exit(1); }
const createSoundDetector = new Function(m[1] + "\n;return createSoundDetector;")();

const SR = 48000;
let failed = 0;

// 乱数は固定シード(テストの再現性)
function rng(seed) { let a = seed >>> 0; return function () {
  a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function makeDet(events) { return createSoundDetector(SR, (id) => events.push(id)); }

/* det に「音声チャンク+フレーム特徴量」を実機と同じ形で流す。
   feat=null なら無音フレーム扱い(pitch 0)。 */
function feedSamples(det, samples, feat) {
  const CH = 1024;
  for (let off = 0; off < samples.length; off += CH) {
    det.push(samples.subarray(off, Math.min(off + CH, samples.length)), 1);
    det.tick(feat || { pitch: 0, centroid: 0, flat: 0 }, CH / SR, !!(feat && feat.speech));
  }
}
function silence(sec, r) {
  const n = Math.round(SR * sec), b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = (r() * 2 - 1) * 0.001;
  return b;
}
function noiseBurst(ms, amp, r) {
  const n = Math.round(SR * ms / 1000), b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = (r() * 2 - 1) * amp;
  return b;
}
function sine(sec, hz, amp, amHz, amDepth) {
  const n = Math.round(SR * sec), b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = amHz ? (1 - amDepth) + amDepth * 0.5 * (1 + Math.sin(2 * Math.PI * amHz * t)) : 1;
    b[i] = Math.sin(2 * Math.PI * hz * t) * amp * env;
  }
  return b;
}
function check(name, events, expect, forbid) {
  const got = new Set(events);
  const okE = expect.every(id => got.has(id));
  const okF = forbid.every(id => !got.has(id));
  const ok = okE && okF;
  if (!ok) failed++;
  console.log((ok ? "OK " : "NG ") + name + "  ->  [" + events.join(", ") + "]");
}

/* ---- 1. クリック: 静寂の中の 2ms バースト、直後に声が続かない ---- */
{
  const r = rng(1), ev = [], det = makeDet(ev);
  feedSamples(det, silence(0.3, r), null);
  feedSamples(det, noiseBurst(2, 0.4, r), null);
  feedSamples(det, silence(0.4, r), null);
  check("クリック(2msバースト)", ev, ["click"], ["ejective", "trill", "bilabial_trill", "uvular_pharyngeal"]);
}

/* ---- 2. 放出音: バースト 5ms → 無音 40ms → バースト 8ms の二連 ---- */
{
  const r = rng(2), ev = [], det = makeDet(ev);
  feedSamples(det, silence(0.3, r), null);
  feedSamples(det, noiseBurst(5, 0.4, r), null);
  feedSamples(det, silence(0.04, r), null);
  feedSamples(det, noiseBurst(8, 0.4, r), null);
  feedSamples(det, silence(0.4, r), null);
  check("放出音(二連バースト)", ev, ["ejective"], ["click", "trill", "bilabial_trill"]);
}

/* ---- 3. トリル: 130Hz 有声 + 25Hz 振幅変調 0.5秒(重心は高め) ---- */
{
  const ev = [], det = makeDet(ev);
  feedSamples(det, sine(0.5, 130, 0.3, 25, 0.9), { pitch: 130, centroid: 1500, flat: 0.2, speech: true });
  check("トリル(25Hz変調・重心1500)", ev, ["trill"], ["bilabial_trill", "click", "ejective"]);
}

/* ---- 4. ʙ(くちびるのふるえ): 同上だが重心が極端に低い ---- */
{
  const ev = [], det = makeDet(ev);
  feedSamples(det, sine(0.5, 90, 0.3, 28, 0.9), { pitch: 90, centroid: 300, flat: 0.2, speech: true });
  check("ʙ(28Hz変調・重心300)", ev, ["bilabial_trill"], ["trill", "click", "ejective"]);
}

/* ---- 5. うがいのおと: 低い重心+高い平坦度の乱流が続く ---- */
{
  const r = rng(5), ev = [], det = makeDet(ev);
  const buf = noiseBurst(500, 0.15, r);
  feedSamples(det, buf, { pitch: 110, centroid: 800, flat: 0.42, speech: true });
  check("うがいのおと(低重心の乱流0.5秒)", ev, ["uvular_pharyngeal"], ["click", "ejective"]);
}

/* ---- 6. 非対象: ふつうの母音(定常・変調なし)は何も出さない ---- */
{
  const ev = [], det = makeDet(ev);
  feedSamples(det, sine(0.6, 220, 0.3, 0, 0), { pitch: 220, centroid: 1100, flat: 0.1, speech: true });
  check("母音(定常220Hz)→ 検出なし", ev, [], ["click", "ejective", "trill", "bilabial_trill", "uvular_pharyngeal"]);
}

/* ---- 7. 非対象: ホワイトノイズ(換気扇・雑踏ふう)は何も出さない ---- */
{
  const r = rng(7), ev = [], det = makeDet(ev);
  feedSamples(det, noiseBurst(600, 0.2, r), { pitch: 0, centroid: 4000, flat: 0.6, speech: true });
  check("ホワイトノイズ0.6秒 → 検出なし", ev, [], ["click", "ejective", "trill", "bilabial_trill", "uvular_pharyngeal"]);
}

/* ---- 8. 非対象: 母音の立ち上がり(急な開始)をクリック扱いしない ---- */
{
  const ev = [], det = makeDet(ev);
  feedSamples(det, sine(0.4, 220, 0.3, 0, 0), { pitch: 220, centroid: 1100, flat: 0.1, speech: true });
  const r = rng(8);
  feedSamples(det, silence(0.3, r), null);
  check("母音の立ち上がり → クリック扱いしない", ev, [], ["click"]);
}

console.log(failed === 0 ? "== 全条件パス ==" : "== " + failed + " 件失敗 ==");
process.exit(failed === 0 ? 0 : 1);
