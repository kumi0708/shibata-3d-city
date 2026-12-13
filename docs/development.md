# 新発田市3D 開発ガイド

[日本語 README](../README.md) · [English guide](development.en.md)

## ローカルで確認する

Node.js 24 と npm を使います。リポジトリのルートで以下を実行してください。

```sh
npm ci
npm run dev -- --port 5179 --strictPort
```

[ローカルのビューア](http://localhost:5179/) を開きます。バイナリや写真を HTTP 経由で取得するため、HTML ファイルを直接開くと読み込めません。ポートが使用中なら別の番号に変更し、テストにも同じ URL を渡します。

## 変更したい箇所から探す

| ファイル | 担当する処理 |
| --- | --- |
| [index.html](../index.html) | 日本語の画面、メニュー、スマホ向けレイアウト、出典表示 |
| [src.js](../src.js) | Three.js の初期化、視点、建物の読み込み、地面と空、描画ループ |
| [details.js](../details.js) | 三階櫓の屋根や格子、石垣、堀の反射、枝葉の生成 |
| [environment.js](../environment.js) | 時間帯ごとの光源と霧、季節、雪、再生と停止 |
| [streets.js](../streets.js) | 道路・線路の生成、車両・歩行者の経路と移動 |
| [public/](../public/) | 実行時に読み込む加工済みデータ |
| [dist/](../dist/) | Vite のビルド出力。修正は元ファイルに加えて再ビルドします |

## 視点を追加する例

[src.js](../src.js) の視点配列は、表示名、注視点の X・Z、カメラの相対 X、高さ、相対 Z の順です。単位はメートルで、X の正方向が東、Y が上、Z が南です。次の行を配列の末尾に加えると、市役所を現在より高い位置から眺められます。

```js
['市役所上空', 5, 228, 90, 160, 120]
```

この例のカメラ位置は (95, 160, 348) です。三階櫓の注視点の高さと列車の再配置には go 関数内に固有の処理があります。表示順を変える場合は初期選択とテストで使うボタン番号も確認してください。

## データの読み方

PLATEAU の地心座標をローカル座標へ変換し、建物ごとに基部の高さを揃えています。リポジトリには加工済みの配信用データが入っています。元の 3D Tiles から変換する全工程のスクリプトは含まれていません。

| ファイル | 内容 |
| --- | --- |
| blocks0.gz / blocks1.gz | 中心部と周辺部の建物を空間ごとに分割した三角形群。描画対象をカメラとの距離で絞ります |
| 0.bin ～ 6.bin と同番号の WebP | 写真付きモデル。頂点は Float32 の X、Y、Z、U、V の順です |
| center.jpg / wide.jpg | 中心部と広域の航空写真。地面と屋根の色に使用します |
| ao.png | 建物の足元の陰影を近似する濃淡画像 |
| dem.bin / trees.bin | 遠景の標高を表す Uint16 の格子と、木の位置を表す Int16 の X・Z 座標対 |
| routes.json | 道路幅員の区分と座標列。アプリ内では区分 8 を鉄道用に使います |

建物ファイルを gzip 展開すると、先頭の Uint32 がブロック数 N、続く N 個の Uint32 が各ブロックの三角形数です。残りは三角形ごとに3頂点、各頂点は Int16 の X・Y・Z です。メートルに戻す倍率は順に 0.25、0.01、0.25 です。

## 画面テスト

開発サーバーを動かしたまま、Google Chrome をインストールした環境で別のターミナルから実行します。

```sh
node check.mjs http://localhost:5179/
node seasonal.mjs http://localhost:5179/
```

前者は全景・城・市役所、後者は季節と時間帯を切り替えた5場面を撮影します。出力先は /tmp/v*.jpg と /tmp/season*.jpg です。画像を目視し、白い画面、建物の欠落、窓のちらつき、操作ボタンの重なりがないか確認します。自動の画像差分判定はありません。

## ビルドと公開

```sh
npm run build
npx vite preview --port 4173
```

[ビルド結果](http://localhost:4173/) を開きます。プレビューのポートが変わった場合はターミナルの表示を優先してください。公開先は gh-pages ブランチのルートです。README だけを変更した場合、main への反映で完了します。

アプリを公開する場合は、元ファイルの変更をコミットした上で、ビルド後の dist に空の .nojekyll を戻し、出力を確認します。次の例は公開権限を持つメンテナー向けです。

```sh
touch dist/.nojekyll
git add -f dist
git diff --cached --stat
git commit -m "Update production build"
git push origin main
git subtree push --prefix dist origin gh-pages
```

GitHub Pages のデプロイ完了後に[公開サイト](https://kumi0708.github.io/shibata-3d-city/)で同じ視点を確認します。
