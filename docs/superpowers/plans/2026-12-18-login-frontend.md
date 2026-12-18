# ログイン機能（フロントエンド）実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 会員のログイン・登録・パスワード再設定・マイページと、管理者の2段階ログイン、パスキーの登録とログインの画面を作り、決済画面に会員情報を最初から入れる。

**Architecture:** API 呼び出し（Cookie・CSRF トークン付き）を `src/api/client.js` の1か所にまとめ、会員と管理者で同じ部品（コード入力フォーム、パスキー処理）を共有する。画面は会員用（`src/pages/account/`）と管理者用（既存の `AdminLogin.jsx` などを修正）に分ける。

**Tech Stack:** React 19 / React Router 7 / Vite / ブラウザ標準の WebAuthn API

**Spec:** `beauty-site-backend/docs/superpowers/specs/2026-12-17-login-design.md`（5.9 画面）

**前提：** バックエンド計画 `beauty-site-backend/docs/superpowers/plans/2026-12-18-login-backend.md` の Task 4 まで（パスキーの画面は Task 7 まで）が終わっていること。API の URL・パラメータ名・応答はバックエンド計画の Task 4〜7 の Interfaces に従う。

## Global Constraints

- API の基点は今までどおり `http://localhost:8080`。すべて `credentials: "include"`。
- POST の前に `GET /api/csrf` でトークンを取り、ヘッダーに付ける。ログインの各段階のあとはサーバー側でトークンが作り直されるため、毎回取り直す（キャッシュしない）。
- パスワード段階とコード確認は、既存の管理者ログインと同じフォーム形式（`application/x-www-form-urlencoded`）。会員登録・再設定・パスキーは JSON。
- 応答コードの意味：200 成功、401 失敗、409 登録済み、429「しばらく待ってから試してください」、400 入力エラー。
- ログイン失敗の文言は1種類：「メールアドレスかパスワードが違うか、一時的にログインできません」（管理者は「ユーザー名かパスワードが…」）。ロック中かどうかを画面で区別しない。
- パスキーは `PublicKeyCredential.parseCreationOptionsFromJSON` / `parseRequestOptionsFromJSON` と `credential.toJSON()` を使う。使えないブラウザではパスキーのボタンを出さない。
- 自動テストの仕組みは今はないので追加しない（認証の挙動はバックエンドの自動テストで確かめる）。各 Task は `npm run lint` と `npm run build` の成功と、ブラウザでの手動確認で完了とする。
- 既存の見た目（`App.css`・各ページの CSS）に合わせる。

## Review Focus

- **CSRF トークンの取り直し忘れ**：パスワード段階の直後にコード確認を送ると 403 になる。→ Task 1 の `apiPost` が毎回取り直す。Task 2 の手動確認で「パスワード → コード」が通ることを確かめる。
- **ブラウザの戻るボタン**：コード入力画面を直接開いた・再読み込みした場合も、エラーではなく「もう一度ログインしてください」とログイン画面へのリンクを出す。→ Task 2 の手動確認。
- **ログイン済みで決済画面の値を書き換えた場合**：書き換えた値で注文される（会員情報は変わらない）。→ Task 4 の手動確認。
- **429 の表示**：連続でログインを失敗させたとき、何も起きないのではなく待つよう表示される。→ Task 2 の手動確認。
- **パスキーの操作をキャンセルした場合**：ブラウザの指紋や PIN の画面を閉じたとき、エラーで止まらず「キャンセルしました」と出て元の画面に戻る。→ Task 5 の手動確認。

---

## ファイル構成

```
src/
  api/client.js            apiGet / apiPost / apiPostForm（CSRF 付き）
  auth/passkey.js          registerPasskey(basePath) / loginWithPasskey(basePath)
  auth/useCustomer.js      ログイン中の会員を取る hook
  components/CodeForm.jsx  6桁コード入力＋再送（会員・管理者で共用）
  components/PasskeyButton.jsx
  pages/account/Login.jsx, LoginCode.jsx, Register.jsx, PasswordReset.jsx, MyPage.jsx, Account.css
  pages/AdminLogin.jsx     2段階に変更
  pages/AdminLoginCode.jsx 新規
  pages/AdminProducts.jsx  パスキー登録ボタンを追加
  pages/Checkout.jsx       会員情報を最初から入れる
  App.jsx                  ヘッダーに「ログイン」/「マイページ」
  main.jsx                 ルートを追加
```

---

### Task 1: API 呼び出しの共通化

**Files:**
- Create: `src/api/client.js`
- Modify: `src/pages/AdminLogin.jsx`（既存の CSRF 取得と fetch を `client.js` に置き換えるだけ。挙動は変えない）

**Interfaces:**
- Produces:
  - `API_BASE = "http://localhost:8080"`
  - `async apiGet(path) → Response`
  - `async apiPost(path, body) → Response`（JSON。毎回 `/api/csrf` を取ってヘッダーに付ける）
  - `async apiPostForm(path, params) → Response`（`URLSearchParams`。CSRF は同上）
  - 例外は投げず `Response` を返す（画面側で `status` を見て文言を決める）

- [ ] **Step 1:** 実装する。CSRF のヘッダー名とトークンは `/api/csrf` の応答（`headerName`・`token`）から取る。
- [ ] **Step 2:** `npm run lint` と `npm run build` が成功する。
- [ ] **Step 3:** 手動確認：管理者ログイン（この時点ではバックエンドの状態に合わせる）と商品編集が今までどおり動く。
- [ ] **Step 4: コミット**：`git commit -m "Add API client with CSRF handling"`

---

### Task 2: 会員のログイン・登録・マイページ

**Files:**
- Create: `src/components/CodeForm.jsx`, `src/auth/useCustomer.js`, `src/pages/account/Login.jsx`, `LoginCode.jsx`, `Register.jsx`, `MyPage.jsx`, `Account.css`
- Modify: `src/main.jsx`（`/login`, `/login/code`, `/register`, `/mypage`）、`src/App.jsx`（カートの隣に、未ログインなら「ログイン」、ログイン中なら「マイページ」）

**Interfaces:**
- Consumes: `apiGet`, `apiPost`, `apiPostForm`
- Produces:
  - `<CodeForm basePath onDone />`：6桁の入力欄（`inputMode="numeric"`、`autoComplete="one-time-code"`、`maxLength=6`）、「確認」と「コードを再送」。`{basePath}/login/code`（パラメータ `token`）と `{basePath}/login/code/resend` を呼ぶ。401 は「認証コードが正しくないか、有効期限が切れています」、429 は「しばらく待ってから再送してください」。
  - `useCustomer() → { customer, loading, reload }`：`GET /api/account/me` が 200 なら会員情報、それ以外は `null`。
  - 画面の流れ：
    - `/login` → `POST /api/account/login`（`email`, `password`）→ 200 なら `/login/code` へ（`state` で遷移元を引き継ぐ）。
    - `/login/code` → 完了で遷移元（なければ `/mypage`）へ。
    - `/register` → 201 で「登録しました」と表示し `/login` へ。
    - `/mypage` → 未ログインなら `/login` へ。登録情報、注文履歴（`GET /api/account/orders`、各行から `/orders/{orderToken}` へリンク）、ログアウト（`POST /api/account/logout` → `/`）。パスキーのボタンは Task 5 で足す。

- [ ] **Step 1:** 実装する。
- [ ] **Step 2:** `npm run lint` と `npm run build` が成功する。
- [ ] **Step 3: 手動確認**（バックエンドを起動し、メールは実際に届くか、届かない環境ならバックエンドのログで確かめる）
  - 登録 → ログイン → コード → マイページが表示される。
  - 間違ったコードで文言が出る。再送が1分以内だと待つよう表示される。
  - パスワードを3回間違えると、正しいパスワードでも入れない（文言は通常の失敗と同じ）。
  - `/login/code` を直接開くと「もう一度ログインしてください」とリンクが出る。
  - ヘッダーの表示がログイン状態で切り替わる。ログアウトで戻る。
- [ ] **Step 4: コミット**：`git commit -m "Add customer login, registration and my page"`

---

### Task 3: パスワード再設定

**Files:**
- Create: `src/pages/account/PasswordReset.jsx`
- Modify: `src/main.jsx`（`/password-reset`）、`src/pages/account/Login.jsx`（「パスワードを忘れた方」のリンク）

**Interfaces:**
- Consumes: `apiPost`
- Produces：1つの画面で2段階。①メールアドレス → `POST /api/account/password-reset` → 応答の文言を表示して②へ。②コードと新しいパスワード（確認用にもう一度）→ `POST /api/account/password-reset/confirm` → 200 で「再設定しました」と表示し `/login` へ。400 はサーバーの `message` を表示。

- [ ] **Step 1:** 実装する。新しいパスワードと確認用が違う場合は送信せずに知らせる。
- [ ] **Step 2:** `npm run lint` と `npm run build` が成功する。
- [ ] **Step 3: 手動確認**：再設定後に新しいパスワードでログインでき、古いパスワードでは入れない。ロック中のアカウントも再設定で入れるようになる。
- [ ] **Step 4: コミット**：`git commit -m "Add password reset page"`

---

### Task 4: 決済画面に会員情報を入れる

**Files:**
- Modify: `src/pages/Checkout.jsx`

**Interfaces:**
- Consumes: `useCustomer`
- Produces：`customer` が取れたら、空欄の `name`・`mailaddress`・`address`・`phonenumber` にだけ値を入れる（お客様が先に入力した値は上書きしない）。ゲストのときは今までどおり。

- [ ] **Step 1:** 実装する。
- [ ] **Step 2:** `npm run lint` と `npm run build` が成功する。
- [ ] **Step 3: 手動確認**：ログイン中は最初から入っている。値を書き換えて購入すると書き換えた値で注文され、マイページの注文履歴に出る。ゲストでも購入できる。
- [ ] **Step 4: コミット**：`git commit -m "Prefill checkout for logged-in customers"`

---

### Task 5: 管理者の2段階ログインとパスキー

**Files:**
- Create: `src/auth/passkey.js`, `src/components/PasskeyButton.jsx`, `src/pages/AdminLoginCode.jsx`
- Modify: `src/pages/AdminLogin.jsx`（200 `{"next":"CODE"}` で `/admin/login/code` へ）、`src/main.jsx`（`/admin/login/code`）、`src/pages/AdminProducts.jsx`（「パスキーを登録」ボタン）、`src/pages/account/Login.jsx`（「パスキーでログイン」）、`src/pages/account/MyPage.jsx`（「パスキーを登録」）

**Interfaces:**
- Consumes: `apiPost`, `CodeForm`（`basePath="/api/admin"`）、バックエンド計画 Task 7 で決まったパスキーの URL（方式A／方式B）
- Produces:
  - `isPasskeySupported() → boolean`
  - `async registerPasskey(urls, label) → "ok" | "cancelled"`：登録オプションを取得 → `parseCreationOptionsFromJSON` → `navigator.credentials.create` → `toJSON()` を登録 URL に送る。送る JSON の形は Spring Security 7 の WebAuthn の JavaScript（`spring-security` リポジトリの `webauthn` 用スクリプト）に合わせる。
  - `async loginWithPasskey(urls) → "ok" | "cancelled" | "failed"`：認証オプション → `parseRequestOptionsFromJSON` → `navigator.credentials.get` → ログイン URL に送る。
  - `NotAllowedError`（キャンセル）は `"cancelled"` として返す。
  - `<PasskeyButton mode="register"|"login" urls onDone />`：`isPasskeySupported()` が false なら何も描かない。
  - 方式B の場合、管理者側のパスキーのボタンは置かない。

- [ ] **Step 1:** 実装する。
- [ ] **Step 2:** `npm run lint` と `npm run build` が成功する。
- [ ] **Step 3: 手動確認**（Chrome で）
  - 管理者：パスワード → コード → 商品管理が開く。コードなしで `/admin/products` を開くとログインへ戻される。
  - 会員：マイページでパスキーを登録 → ログアウト → 「パスキーでログイン」でマイページに入れる。
  - 会員のパスワードを3回間違えてロックしても、パスキーではログインできる。
  - 管理者（方式A のとき）：パスキーを登録 → パスキーで管理画面に入れる。会員のパスキーでは管理画面に入れない。
  - 指紋・PIN の画面をキャンセルすると「キャンセルしました」と出る。
- [ ] **Step 4: コミット**：`git commit -m "Add admin two-step login and passkeys"`

---

### Task 6: README とデモ

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** README の機能一覧・画面一覧に、会員登録・ログイン（2段階）・パスワード再設定・マイページ・パスキーを追加する。起動手順に `ADMIN_EMAIL` を追加する。
- [ ] **Step 2:** `npm run lint` と `npm run build` が成功する。
- [ ] **Step 3: コミット**：`git commit -m "Update README for login features"`
