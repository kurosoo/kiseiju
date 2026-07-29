# 寄声獣(きせいじゅう)

声を食べて育つ、卓上の音獣水槽。横向きのスマホを机に置くと水槽がひらき、
まわりの声や音を「たべて」獣が育ちます。録音はその場で消化され、
生の音声は「真珠」とよばれる数秒のほかは残りません。

Web版 v0.1(iPhone / iPad の Safari 想定・https 必須)。
本リポジトリは GitHub Pages 配信用です。

## 構成

- `index.html` — アプリ本体
- `data/kiseiju_data.js` — 言語テーブル(自動生成物)

`index.html` と `data/` を**フォルダごと**配信してください。`index.html` 単体では
言語テーブルが読めず、内蔵のプレースホルダ15語にフォールバックします。

## 出典・ライセンス

- 言語判定のデータは PHOIBLE 2.0(Moran, Steven & McCloy, Daniel (eds.) 2019.
  Max Planck Institute for the Science of Human History. https://phoible.org)に
  由来します。**`data/kiseiju_data.js` は PHOIBLE 由来のため CC BY-SA 3.0 を
  継承します。**
- 言語名の日本語表記は Unicode CLDR によります。
- 上記データ由来ファイルを除く本リポジトリのコード・文言のライセンスは未定です
  (All rights reserved)。
