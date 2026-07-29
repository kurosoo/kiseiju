/* ------------------------------------------------------------------
   寄声獣 — 音の手ざわりテーブル(自動生成。手で編集しないこと)
   生成: scripts/build_sound_table.py

   図鑑「であったおと」の静的データ。単位は個別音素ではなく
   「音の手ざわり(音響グループ)」(2026-07-29 ユーザー決定①)。
   rate はそのグループの音素をひとつでも持つ言語の割合(%)。
   分母は PHOIBLE 収録の 2186 言語であって、世界の全言語ではない。

   ■ 出典
   PHOIBLE 2.0 — Moran, Steven & McCloy, Daniel (eds.) 2019.
     Max Planck Institute for the Science of Human History. https://phoible.org
     ライセンス — PHOIBLE: CC BY-SA 3.0(継承)。本ファイルは PHOIBLE 由来の
     データを含むため、再配布時は継承条項に従うこと。
   CLTS (Cross-Linguistic Transcription Systems) — List, Anderson, Tresoldi & Forkel.
     https://clts.clld.org  ライセンス — CLTS: CC BY 4.0。
     reps[].clts の英語素性名は CLTS 由来(カード説明文と将来機能「五十音図」用の素材)。

   ■ 集計規則
   フィルタは data/kiseiju_data.js と同一(声調・Marginal=true を除外、言語は Glottocode 単位)。
   グループの定義表は scripts/build_sound_table.py の GROUP_DEFS を正とする。
   detect: 現行アプリの特徴量で検出器を実装する対象。tier: rare=希少枠 / common=コモン枠。
   カード名・字幕のひらがな文言はここには持たない(フェーズ2で承認制のため、アプリ側で定義)。

   ■ 言語テーブルとの関係
   本ファイルは data/kiseiju_data.js と独立で、langIdx・歌ペイロードに一切影響しない。
   読み込み失敗時はアプリ側で図鑑機能のみ静かに無効化される想定。
------------------------------------------------------------------ */
window.KISEIJU_SOUNDS = {
  version: 1,
  denomLangs: 2186,
  groups: [
    {id:"click", tier:"rare", detect:true, langs:18, rate:0.82, segments:179,
     reps:[{g:"kǃ",langs:13,clts:"voiceless alveolar click consonant"},{g:"kǀ",langs:11,clts:"voiceless dental click consonant"},{g:"kǃʰ",langs:8,clts:"from voiceless alveolar click to voiceless glottal fricative cluster"},{g:"ŋǃ",langs:8,clts:"voiced alveolar nasal-click consonant"},{g:"kǁ",langs:8,clts:"voiceless alveolar lateral click consonant"},{g:"kǀʰ",langs:7,clts:"aspirated voiceless dental click consonant"},{g:"ŋǀ͓",langs:5,clts:"with-friction voiced dental nasal-click consonant"},{g:"kǀ͓",langs:5,clts:"voiceless dental click consonant"}]},
    {id:"ejective", tier:"rare", detect:true, langs:185, rate:8.5, segments:185,
     reps:[{g:"kʼ",langs:168,clts:"voiceless velar ejective stop consonant"},{g:"tʼ",langs:129,clts:"voiceless alveolar ejective stop consonant"},{g:"t̠ʃʼ",langs:123,clts:"voiceless post-alveolar ejective sibilant affricate consonant"},{g:"pʼ",langs:115,clts:"voiceless bilabial ejective stop consonant"},{g:"tsʼ",langs:95,clts:"voiceless alveolar ejective sibilant affricate consonant"},{g:"qʼ",langs:60,clts:"voiceless uvular ejective stop consonant"},{g:"kʷʼ",langs:52,clts:"labialized voiceless velar ejective stop consonant"},{g:"t̪ʼ",langs:33,clts:"voiceless dental ejective stop consonant"}]},
    {id:"bilabial_trill", tier:"rare", detect:true, langs:3, rate:0.14, segments:2,
     reps:[{g:"ʙ",langs:2,clts:"voiced bilabial trill consonant"},{g:"t̪ʙ",langs:1,clts:"with-trilled-release voiceless alveolar stop consonant"}]},
    {id:"uvular_pharyngeal", tier:"rare", detect:true, langs:305, rate:14.0, segments:108,
     reps:[{g:"q",langs:179,clts:"voiceless uvular stop consonant"},{g:"χ",langs:157,clts:"voiceless uvular fricative consonant"},{g:"ʁ",langs:104,clts:"voiced uvular fricative consonant"},{g:"ħ",langs:61,clts:"voiceless pharyngeal fricative consonant"},{g:"qʼ",langs:60,clts:"voiceless uvular ejective stop consonant"},{g:"qʰ",langs:54,clts:"aspirated voiceless uvular stop consonant"},{g:"χʷ",langs:44,clts:"labialized voiceless uvular fricative consonant"},{g:"ʕ",langs:43,clts:"voiced pharyngeal fricative consonant"}]},
    {id:"implosive", tier:"rare", detect:false, langs:273, rate:12.5, segments:32,
     reps:[{g:"ɓ",langs:245,clts:"voiced bilabial implosive consonant"},{g:"ɗ",langs:208,clts:"voiced dental implosive consonant"},{g:"ʄ",langs:34,clts:"voiced palatal implosive consonant"},{g:"ɠ",langs:18,clts:"voiced velar implosive consonant"},{g:"ɗ̪|ɗ",langs:14,clts:"voiced dental implosive consonant"},{g:"ɗː",langs:10,clts:"long voiced dental implosive consonant"},{g:"ɓ̥",langs:9,clts:"devoiced voiced bilabial implosive consonant"},{g:"ɓː",langs:8,clts:"long voiced bilabial implosive consonant"}]},
    {id:"lateral_fricative", tier:"rare", detect:false, langs:160, rate:7.3, segments:53,
     reps:[{g:"ɬ",langs:122,clts:"voiceless alveolar lateral fricative consonant"},{g:"ɮ",langs:42,clts:"voiced alveolar lateral fricative consonant"},{g:"ɬ̪|ɬ",langs:24,clts:"voiceless alveolar lateral fricative consonant"},{g:"tɬʼ",langs:23,clts:"voiceless alveolar ejective lateral affricate consonant"},{g:"tɬ",langs:13,clts:"voiceless alveolar lateral affricate consonant"},{g:"t̪ɬ̪ʼ|tɬʼ",langs:11,clts:"voiceless alveolar ejective lateral affricate consonant"},{g:"tɬʰ",langs:10,clts:"aspirated voiceless alveolar lateral affricate consonant"},{g:"ɬ̪",langs:8,clts:"voiceless dental lateral fricative consonant"}]},
    {id:"retroflex", tier:"rare", detect:false, langs:727, rate:33.3, segments:139,
     reps:[{g:"ʈ",langs:357,clts:"voiceless retroflex stop consonant"},{g:"ɳ",langs:317,clts:"voiced retroflex nasal consonant"},{g:"ɭ",langs:292,clts:"voiced retroflex lateral approximant consonant"},{g:"ɻ",langs:265,clts:"voiced retroflex approximant consonant"},{g:"ɖ",langs:171,clts:"voiced retroflex stop consonant"},{g:"ʂ",langs:142,clts:"voiceless retroflex sibilant fricative consonant"},{g:"ɽ",langs:138,clts:"voiced retroflex tap consonant"},{g:"ɹ̺",langs:89,clts:"voiced apical alveolar approximant consonant"}]},
    {id:"trill", tier:"common", detect:true, langs:1238, rate:56.6, segments:64,
     reps:[{g:"r",langs:1083,clts:"voiced alveolar trill consonant"},{g:"r̺",langs:109,clts:"voiced apical alveolar trill consonant"},{g:"r̪|r",langs:48,clts:"voiced alveolar trill consonant"},{g:"rː",langs:47,clts:"long voiced alveolar trill consonant"},{g:"r̪",langs:34,clts:"voiced dental trill consonant"},{g:"r̥",langs:29,clts:"devoiced voiced alveolar trill consonant"},{g:"rʲ",langs:27,clts:"palatalized voiced alveolar trill consonant"},{g:"rʷ",langs:21,clts:"labialized voiced alveolar trill consonant"}]}
  ]
};
