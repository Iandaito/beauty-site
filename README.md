# 木花（このはな）｜化粧品ECサイト

[![CI](https://github.com/Iandaito/beauty-site/actions/workflows/ci.yml/badge.svg)](https://github.com/Iandaito/beauty-site/actions/workflows/ci.yml)
[![Backend CI](https://github.com/Iandaito/beauty-site-backend/actions/workflows/ci.yaml/badge.svg)](https://github.com/Iandaito/beauty-site-backend/actions/workflows/ci.yaml)

React と Spring Boot で作った、化粧品のECサイトです。商品の検索から、カート、Stripe によるカード決済、注文確認メール、会員登録とログイン（パスワード＋メールの6桁コード、パスキー）、管理者による商品・注文管理までを実装しています。

個人の学習・ポートフォリオ用の作品です。決済は Stripe のテスト環境で動作し、実際の販売や請求は行いません。

- フロントエンド：このリポジトリ
- バックエンド：[beauty-site-backend](https://github.com/Iandaito/beauty-site-backend)























https://github.com/user-attachments/assets/cc7ef7b0-cf35-448e-94ea-dc73b60b1cd8

<img width="1523" height="620" alt="美容サイト購入後のメール送信" src="https://github.com/user-attachments/assets/656d3c5f-a297-42af-9530-5f8355f9a413" />












## 主な機能

| 購入者 | 管理者 |
|---|---|
| 商品の検索・絞り込み | 2段階ログイン（パスワード＋メールの6桁コード）・ログアウト |
| お気に入り | パスキーの登録とパスキーでのログイン |
| カート（再読み込み後も保持） | 商品名・価格・在庫の変更 |
| カード決済（Stripe Elements） | 注文一覧の確認 |
| 注文確認メールと注文詳細ページ | |
| 会員登録・2段階ログイン・パスワード再設定 | |
| マイページ・パスキーの登録とログイン | |
| ログイン中は決済画面にお客様情報を自動入力 | |

会員登録は任意で、ログインしなくてもこれまでどおりゲストとして購入できます。注文詳細は、メールに記載された推測しにくいURL（UUID）から確認できます。

パスキーは、ブラウザが `PublicKeyCredential.parseCreationOptionsFromJSON` に対応している必要があります（最近の Chrome・Edge・Safari）。非対応のブラウザではパスキーのボタンを表示しません。また、パスキーは `localhost` に紐づいています。

## 使用技術

| 分類 | 技術 |
|---|---|
| フロントエンド | React 19 / Vite 8 / React Router 7 / CSS |
| バックエンド | Java 17 / Spring Boot 4.1（Web MVC・Security・Data JPA・Validation・Mail） |
| データベース | PostgreSQL 18 |
| 決済・メール | Stripe（PaymentIntent / Webhook）・Gmail SMTP |
| 開発環境 | Docker Compose（DB）・VS Code・Eclipse |

## 構成

```mermaid
flowchart LR
    U[ブラウザ / React] -->|REST API| B[Spring Boot]
    U -->|カード情報| S[Stripe]
    B -->|PaymentIntent 作成| S
    S -->|Webhook| B
    B --> D[(PostgreSQL)]
    B -->|注文確認メール| M[Gmail SMTP]
```

カード情報は Stripe へ直接送信され、このアプリのサーバーを通りません。

## 工夫した点

- **売り越しを防ぐ在庫管理**：決済の開始時に在庫を取り置き、約10分で支払いがなければ在庫を戻します。在庫2個に4件を同時に注文し、1件だけ成功することを確認しました。
- **金額はサーバーで計算**：ブラウザからは商品IDと個数だけを送り、価格はデータベースの値を使います。
- **Webhook で支払いを確定**：画面の表示ではなく、署名を検証した Stripe の通知で注文を確定します。
- **不正な操作への対策**：CSRF対策、管理APIの認可、入力検証、決済とログインの回数制限を入れています。
- **カートの保持**：`localStorage` に商品IDと個数を保存し、読み込む際に形式を検証します。

ログインの仕組みとセキュリティ設計の詳細は、[バックエンドのREADME](https://github.com/Iandaito/beauty-site-backend#readme)と[学習メモ](https://github.com/Iandaito/beauty-site-backend/blob/main/docs/auth-notes.md)に記載しています。

## 画面

| URL | 内容 |
|---|---|
| `/` | 商品一覧 |
| `/cart` | カート |
| `/checkout` | お客様情報の入力・支払い（ログイン中は自動入力） |
| `/payment-result` | 支払い結果 |
| `/orders/:token` | 注文詳細 |
| `/login` | 会員ログイン（パスワード・パスキー） |
| `/login/code` | 会員ログインのコード入力 |
| `/register` | 会員登録 |
| `/password-reset` | パスワード再設定 |
| `/mypage` | マイページ（パスキーの登録） |
| `/admin/login` | 管理者ログイン（パスワード・パスキー） |
| `/admin/login/code` | 管理者ログインのコード入力 |
| `/admin/products` | 商品管理・パスキーの登録（管理者のみ） |
| `/orders` | 注文一覧（管理者のみ） |

## 起動方法

必要なもの：Node.js 22 以上、Docker、Java 17、Stripe のテストアカウント

1. データベースを起動します。`beauty-docker/.env` に `POSTGRES_PASSWORD`、`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET` を設定して、次を実行します。

   ```powershell
   docker compose -f beauty-docker/compose.yaml up -d db
   ```

2. [バックエンドのREADME](https://github.com/Iandaito/beauty-site-backend#readme)に従って、バックエンドを起動します。管理者のログイン用コードを受け取るため、環境変数 `ADMIN_EMAIL` も設定します（詳細はバックエンドのREADME）。

3. このリポジトリの直下に `.env` を作り、Stripe の公開可能キーを設定します。

   ```properties
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxx
   ```

4. フロントエンドを起動し、<http://localhost:5173> を開きます。

   ```powershell
   npm ci
   npm run dev
   ```

テスト決済には、Stripe のテストカード `4242 4242 4242 4242`（有効期限は未来の日付、CVCは任意の3桁）を使えます。

## 今後の課題

- API・画面のURLを環境変数にする（現在は `localhost` 固定）
- バックエンドを含めて Docker Compose だけで起動できるようにする
- 自動テストの追加
