// 寄声獣 — 歌コーデック往復テスト
// 使い方: プロジェクトルートで  node tests/codec_test.js
// 内容: index.html からマーカー間のコーデックを抽出し、
//       エンコード → 減衰・ノイズ付加 → デコードで17バイト一致を確認する。
// パス条件: 44100Hz / 48000Hz の全条件で OK。

const fs = require("fs");
const path = require("path");

// index.html を探す(ルート直下 → 旧名の順)
const candidates = ["index.html", "kiseiju_v0_1.html",
  path.join(__dirname, "..", "index.html"),
  path.join(__dirname, "..", "kiseiju_v0_1.html")];
let htmlPath = candidates.find(p => fs.existsSync(p));
if (!htmlPath) { console.error("index.html が見つかりません"); process.exit(1); }

const html = fs.readFileSync(htmlPath, "utf8");
const parts = html.split("/*__CODEC_BEGIN__*/");
if (parts.length < 2) { console.error("コーデックの開始マーカーがありません"); process.exit(1); }
const codecSrc = parts[1].split("/*__CODEC_END__*/")[0];

// コーデックを評価(KiseijuCodec を得る)
const KiseijuCodec = (new Function(codecSrc + "\nreturn KiseijuCodec;"))();

function run(sr, gain, noise) {
  const payload = new Uint8Array(17);
  const vals = [0x4B,1, 120,45,200,15, 88, 173, 7, 0, 0xDE,0xAD,0xBE,0xEF, 0x12,0x34];
  vals.forEach((v,i)=>payload[i]=v);
  payload[16] = KiseijuCodec.crc8(payload,16);

  const s = KiseijuCodec.buildSongSamples(payload, sr);
  const pre = Math.round(sr*0.3), post = Math.round(sr*0.2);
  const x = new Float32Array(pre + s.length + post);
  for (let i=0;i<x.length;i++) x[i] = (Math.random()*2-1)*noise; // 部屋のノイズ
  for (let i=0;i<s.length;i++) x[pre+i] += s[i]*gain;            // スピーカー減衰

  let got=null, frames=0;
  const dec = KiseijuCodec.createDecoder(sr, b=>{ frames++; if(!got) got=Array.from(b); });
  for (let i=0;i<x.length;i+=480) dec.push(x.subarray(i, Math.min(x.length,i+480)));

  const ok = !!got && got.every((v,i)=>v===payload[i]);
  console.log(`sr=${sr} gain=${gain} noise=${noise} -> ${ok?"OK":"FAIL"} (frames=${frames})`);
  return ok;
}

let pass = true;
pass = run(44100, 0.35, 0.015) && pass; // 標準
pass = run(48000, 0.35, 0.015) && pass;
pass = run(44100, 0.12, 0.030) && pass; // 小音量・騒がしい部屋
pass = run(48000, 0.80, 0.005) && pass; // 近距離
console.log("歌の全長:",
  (KiseijuCodec.buildSongSamples(new Uint8Array(17),44100).length/44100).toFixed(2)+"s");
console.log(pass ? "== 全条件パス ==" : "== 失敗あり ==");
process.exit(pass ? 0 : 1);
