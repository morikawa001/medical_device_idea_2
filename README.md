# 医療機器開発アイデア AI分析システム v2

> [医療機器開発アイデア AI分析システム v2](https://morikawa001.github.io/medical_device_idea_2/) — Gemini AI 駆動型・メールレポートペースト→一括分析

## 概要

[idea_form_2](https://morikawa001.github.io/idea_form_2/) から送信されたMIT（Medical Innovation Triage）メールレポートをそのままコピー&ペーストするだけで、Gemini AIが医療機器開発の観点から包括的に分析します。

## 機能

- 📋 **MITレポート貼り付け** — idea_form_2のメールレポートをコピー&ペーストするだけ
- 📚 **先行研究・エビデンス調査** — PubMed等の検索キーワードも提示
- 🔖 **関連特許調査** — J-PlatPat / Google Patentsの推奨検索キーワード付き
- 💴 **採算性・事業性分析** — 市場規模・開発費用・収益モデル
- 🗺️ **開発ロードマップ** — フェーズ別の詳細計画（POC〜市場投入）
- 🧩 **TRIZ発明分析** — 40の発明原理を用いた革新的解決策提案
- 🏭 **競合製品分析** — 差別化ポイントの明確化
- ⚖️ **規制・薬機法対応** — クラス分類・承認戦略
- 🚀 **次のアクション提案** — 今すぐ・短期・中長期のロードマップ
- 📊 **総合評価** — 6項目の5段階評価
- 📋 **コピーボタン** — 分析結果をワンクリックでコピー
- 📄 **PDF出力ボタン** — ブラウザの印刷機能でPDF保存

## 使い方

1. [idea_form_2](https://morikawa001.github.io/idea_form_2/) で提案フォームに入力・送信
2. 受信したメールのレポート本文をコピー
3. このアプリのテキストエリアにペースト
4. 分析したい項目にチェックを入れる
5. 「AIで総合分析する」ボタンをクリック
6. レポートをコピーまたはPDF出力

## 関連アプリ

- [idea_form_2](https://morikawa001.github.io/idea_form_2/) — アイデア提案フォーム（MIT形式）
- [medical_device_idea](https://morikawa001.github.io/medical_device_idea/) — 手動入力型のアイデア分析アプリ（v1）

## 技術スタック

- HTML / CSS / JavaScript（バニラ）
- Google Apps Script（Gemini APIプロキシ）
- GitHub Pages（ホスティング）
