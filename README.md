# TOEIC 900 Progressive Studio (Cloudflare Pages PWA)

800点台から段階的に850点・900点突破へステップアップする、Android / Mac 対応の自主トレーニング用PWAです。

## フォルダ構成
```text
toeic900-cloudflare-pwa/
├── index.html          # PWA本体（モバイル片手操作・音声・WPM・間隔反復対応）
├── manifest.json       # PWAマニフェスト（ホーム画面追加・全画面起動用）
├── sw.js               # Service Worker（全データをプリキャッシュ＆オフライン対応）
├── icon.svg            # アプリアイコン
├── _headers            # Cloudflare Pages用キャッシュ制御設定
├── tools/
│   └── build_lessons_js.py # data/*.json → data/lessons.js 生成スクリプト
└── data/               # 【学習データ専用フォルダ】
    ├── lessons.js      # 全教材プリセット同梱版（自動生成・ファイル選択不要）
    ├── catalog.json    # 教材一覧インデックス
    ├── day_000_1.json 〜 day_000_10.json # 耳鳴らし時事ニュース編
    ├── day_001.json 〜 day_060.json      # 本編 Day 1〜60
    └── _TEMPLATE_day.json # 新規教材作成用テンプレート
```

## Cloudflare Pages への公開方法
1. このフォルダ一式を GitHub リポジトリに push するか、Cloudflare Pages の「Direct Upload（アセットのアップロード）」へドラッグ＆ドロップします。
2. ビルドコマンドは不要（静的サイトのため空欄、出力ディレクトリは `/`）で公開できます。
3. 発行された `https://〇〇.pages.dev` を Android と Mac の Chrome で開き、「ホーム画面に追加（インストール）」を実行してください。

## 新しい学習データを `data/` に追加する方法
1. `data/` フォルダ内に **`day_061.json`、`day_062.json` … と連番のJSONファイル** を置き、`catalog.json` の `lessons` に追記します。
2. リポジトリ直下で `python3 tools/build_lessons_js.py` を実行すると、全教材が `data/lessons.js` にプリセット同梱されます（PWAはこれをデフォルトで読み込むため、ファイル選択は不要です）。あわせて `sw.js` の `CORE_ASSETS` にも新しいファイルを追加してください。
3. アプリ内の「データ・同期」タブにある「Lv.800 / Lv.850 / Lv.900 生成プロンプトコピー」ボタンを押すと、そのまま `day_061.json` 形式のJSONをAIに作成させるプロンプトがコピーされます。
