# TOEIC 900 Progressive Studio (Cloudflare Pages PWA)

800点台から段階的に850点・900点突破へステップアップする、Android / Mac 対応の自主トレーニング用PWAです。

## フォルダ構成
```text
toeic900-cloudflare-pwa/
├── index.html          # PWA本体（モバイル片手操作・音声・WPM・間隔反復対応）
├── manifest.json       # PWAマニフェスト（ホーム画面追加・全画面起動用）
├── sw.js               # Service Worker（/data/*.json の自動更新＆オフライン対応）
├── icon.svg            # アプリアイコン
├── _headers            # Cloudflare Pages用キャッシュ制御設定
└── data/               # 【学習データ専用フォルダ】
    ├── catalog.json    # 教材一覧インデックス
    ├── day_001.json    # Day 1（Lv.800：基礎スピード・現代IT語彙導入）
    ├── day_002.json    # Day 2（Lv.800：日程調整・社内連絡）
    ├── day_003.json    # Day 3（Lv.850：速度強化・障害対応）
    ├── day_004.json    # Day 4（Lv.850：契約更新・交渉表現）
    ├── day_005.json    # Day 5（Lv.900：システム廃止・監査クロス参照）
    ├── day_006.json    # Day 6（Lv.900：国際物流・危機対応プロトコル）
    └── _TEMPLATE_day.json # 新規教材作成用テンプレート
```

## Cloudflare Pages への公開方法
1. このフォルダ一式を GitHub リポジトリに push するか、Cloudflare Pages の「Direct Upload（アセットのアップロード）」へドラッグ＆ドロップします。
2. ビルドコマンドは不要（静的サイトのため空欄、出力ディレクトリは `/`）で公開できます。
3. 発行された `https://〇〇.pages.dev` を Android と Mac の Chrome で開き、「ホーム画面に追加（インストール）」を実行してください。

## 新しい学習データを `data/` に追加する方法
1. `data/` フォルダ内に **`day_007.json`、`day_008.json` … と連番のJSONファイル** を置くだけで、アプリ起動時に自動検出して読み込みます（`catalog.json` への追記も任意で可能です）。
2. アプリ内の「データ・同期」タブにある「Lv.800 / Lv.850 / Lv.900 生成プロンプトコピー」ボタンを押すと、そのまま `day_007.json` 形式のJSONをAIに作成させるプロンプトがコピーされます。
