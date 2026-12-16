# 新幹線 運転シミュレーター

iPad で遊ぶために個人で作った、東海道・山陽新幹線の運転シミュレーターです（`index.html` が東海道、`sanyo.html` が山陽。題名画面で切り替え）。鉄道会社とは関係のない非公式のものです。

## 地図データの出典

- 航空写真・標高・建物・水面: [国土地理院（地理院タイル）](https://maps.gsi.go.jp/development/ichiran.html)。標高タイルと写真の一部は加工して使っています。
- 建物: [国土交通省 Project PLATEAU](https://www.mlit.go.jp/plateau/site-policy/) の3D都市モデルを加工して使っています。
- 道路・線路・建物: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors。`hd/`・`pl/`・`sanyo/` のうち OpenStreetMap から作ったデータは [ODbL](https://opendatacommons.org/licenses/odbl/) です。
- 樹木の分布（東海道）: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。山陽の樹木は地理院の航空写真から推定

## 素材

- 3D 表示: [three.js](https://threejs.org/)（MIT License）
- 文字: Chakra Petch、M PLUS Rounded 1c、BIZ UDPGothic、Fira Sans Condensed、DotGothic16（SIL Open Font License 1.1）
- 500系の性能と音（`car/tec500.zip`）: BVE 車両データ「500系新幹線電車」© 2016 F81 tec200。作者の許可を得て使用しています。著作権は作者にあります。再配布・転載はしないでください（作者の利用規定は ZIP の中の Read me.txt）
- 質感・空の写真: [ambientCG](https://ambientcg.com/)、[Poly Haven](https://polyhaven.com/)（CC0）
