# handdrawing-skill

手書き風SVGドードルをジェネレーティブに生成する **Claude Code スキル**。52点の素材(注釈マーク・イラスト・和文/欧文レタリング)を収録。オフライン・依存ゼロ・MITライセンス。

![カタログ](screenshots/catalog.png)

## インストール(Claude Code)

```bash
# スキルとして配置
git clone https://github.com/harusan-renzyu/handdrawing-skill.git
cp -r handdrawing-skill ~/.claude/skills/handdrawing-skill
```

または project 単位なら `.claude/skills/` にコピー。`SKILL.md` が自動認識される。

## スクリーンショット

| 素材カタログ | サービスLP | スイスポスター |
|---|---|---|
| ![カタログ](screenshots/catalog-illust.png) | ![LP](screenshots/concept.png) | ![スイス](screenshots/swiss.png) |

## 使い方(概要)

```html
<script src="handdrawn.js"></script>
<div data-doodle="circle-loop" style="width:120px"></div>
<script>HanddrawnSVG.hydrate(); HanddrawnSVG.enableBoil();</script>
```

- `engine/handdrawn.js` — エンジン本体(52素材内蔵)。これ1つをプロジェクトにコピーするだけ
- `example.html` — 最小使用例
- `catalog/` — 全素材をブラウザでプレビューできるカタログ。`catalog/index.html` を開く。ラフさ・線幅・色・筆圧をスライダーで調整でき、SVGコード/透過PNGをそのままコピー・保存可能

詳細は [SKILL.md](SKILL.md) に記載(52素材のid一覧・デザイン指針・カスタム素材の作り方)。

## 特徴

- **筆圧テーパー** — 開いた線は幅の変わるリボンとして生成。ペンの強弱を再現
- **沸騰(boil)アニメーション** — ホバーで線が手描きらしく揺れる。`prefers-reduced-motion` 対応
- **シード固定で再現性あり** — 同じidは常に同じ形。コピーしたSVGは座標固定済み
- **和文レタリング対応** — ありがとう/すごい!/なるほど/はい 等

## License

MIT — 素材・コードともに商用・改変・再配布OK。
