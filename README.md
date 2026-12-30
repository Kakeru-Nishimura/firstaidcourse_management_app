# 救急講習管理アプリ

救急講習の公開から申し込み、キャンセル、名簿の確認までを扱うWebアプリです。受講者はマイページで自分の申込状況を確認でき、主催者は自分が開く講習ごとに申込者を管理できます。

![Myページ](./frontend/public/mypage.png)  
![講習一覧](./frontend/public/coursepage.png)  
![主催者専用画面](./frontend/public/organizerpage.png)  
![ログイン画面](./frontend/public/login.png)  

たとえば、定員1名の講習で申込者がキャンセルすると、**次の人が申し込めるように枠が空き、名簿にはキャンセルの記録が残ります。** 空きがあるかは確定した申込の数で判断し、講習を削除できるかはキャンセルを含む申込履歴の有無で判断します。

[開発の流れ](#開発の流れ) · [詰まったところ](#開発中に詰まったところ) · [画面とAPI](#画面とapiの実装) · [DB設計](#db設計) · [Dockerでの起動](#dockerでの起動) · [テスト](#テスト) · [本番構成](#本番構成とリリース) · [今後の課題](#今後の課題)

## 開発の流れ

| 時期 | 取り組んだこと |
| --- | --- |
| 2026年10月前半 | Docker ComposeでAPIとPostgreSQLを起動。Prismaでテーブルを定義し、マイグレーションと初期データを用意しました。 |
| 10月後半 | Expressのアプリ定義とサーバー起動を分離。認証、講習の公開、申し込み、出欠更新、キャンセルのAPIとテストを追加しました。 |
| 10月末〜11月 | ReactとViteを開発環境に追加。講習の詳細画面を一覧に統合し、主催者画面、マイページ、画面テストを実装しました。 |
| 12月 | Cookie認証にCSRF対策を加え、開発用と本番用のDocker構成を分離。GitHub ActionsからAmazon ECRにイメージを登録し、EC2へ配信する手順を組みました。 |

## 開発中に詰まったところ

### コンテナにDBの接続設定が届かない

接続先が、どこから通信するかで変わります。初期のExpressは `3001` 番で待ち受けていましたが、Composeの `3001:3000` に合わせてコンテナ内の待受ポートを `3000` に変更しました。ホストからは `localhost:3001`、Viteからは `api:3000` で同じAPIに接続します。

### 講習を削除できたのに、応答が終わらない

[削除処理](backend/src/controllers/organizer/deleteCourseController.ts)に `console.log` を一つずつ入れて追うと、削除成功時の処理が `res.status(204)` で止まっていました。ステータスを設定しただけで応答を終了していなかったため、`return res.sendStatus(204)` に変更しました。

一方、ログアウトの実装では、成功した応答をフロントでJSONとして読み取ろうとしてエラーになりました。`204 No Content` に本文はないため、[共通の通信処理](frontend/src/api/client.ts)で `response.json()` を呼ぶ前に `null` を返すようにしました。講習削除でも同じ処理を使っています。

### ログインと新規登録に同じ名前の入力欄がある

どちらのフォームにも「メールアドレス」と「パスワード」があり、ラベルだけではテストの操作対象が一つに決まりません。[認証画面](frontend/src/pages/AuthPage.tsx)で各フォームに `aria-label` を付け、[ログインテスト](frontend/src/tests/Auth.test.tsx)では `within(loginForm)` で検索範囲を絞りました。

### ログインを境にCSRFトークンが変わる

[ログイン処理](backend/src/controllers/auth/authLoginController.ts)でセッションを再生成するため、ログイン前のトークンをそのまま次の操作には使えません。更新リクエストの前に `GET /api/csrf-token` を呼び、同じセッションのCookieと `X-CSRF-Token` を送るようにしました。

[APIテスト](backend/src/tests/security/csrf.test.ts)では、同じセッションでのトークン取得と、別セッションのトークンやCookieなしのリクエストが `403` になることを確認しています。

## 画面とAPIの実装

| 利用者 | 画面 | 主な操作 |
| --- | --- | --- |
| 未ログイン | `/`、`/auth` | 開始前の公開講習を開催順に閲覧。新規登録、ログイン |
| ログイン済み | `/`、`/home` | 講習に申し込み、自分の申込状況を確認・キャンセル |
| 主催者 | `/organizer`、`/organizer/new` | 自分の講習の下書き作成、公開、申込履歴のない講習の削除 |
| 主催者 | `/course/:courseId/registrations` | 申込者の氏名、メールアドレス、申込日時、キャンセル状況を確認 |

### フロントエンド

React 19、TypeScript、React Router 8、Vite 8、Tailwind CSS 4を使用しています。[App.tsx](frontend/src/App.tsx)でパスが変わるたびに `GET /api/auth/me` でログイン状態を確認し、主催者用のメニューと画面を切り替えます。

[講習一覧](frontend/src/pages/CoursesPage.tsx)では送信中の申込ボタンを無効にして連打を防ぎます。[マイページ](frontend/src/pages/MyPage.tsx)ではキャンセル後に一覧を再取得し、申込件数と各講習の表示を更新します。[新規作成画面](frontend/src/pages/NewCoursePage.tsx)では入力した日時をISO 8601形式に変換して送信し、講習一覧では日本時間で表示します。

### バックエンド

Node.js 24、Express 5、TypeScript、Zod 4、Prisma 7を使用しています。

[ルーティング](backend/src/routes)で認証・認可を適用し、[コントローラー](backend/src/controllers)で入力検証とHTTP応答、[サービス](backend/src/services)で業務ルールの判定とDB操作を行います。

- **認証**　パスワードはbcryptでハッシュ化します。ログイン後は `express-session` と `connect-pg-simple` でセッションをPostgreSQLに保存します。
- **権限**　`requireAuth` で有効なユーザーを特定し、主催者用APIでは続いて `requireOrganizer` を実行します。講習の取得・更新には主催者本人のIDも使い、他の主催者の講習を操作できないようにしています。
- **申し込み**　[`POST /api/courses/:id/registrations`](backend/src/services/course/createRegistrationByCourseIdService.ts) で公開状態、締切、確定人数、本人の申込履歴を確認します。一覧の表示条件は「公開済みで開始前」です。申込締切を過ぎた講習も一覧には残り、申し込み時に `409` を返します。
- **出欠**　[出欠更新API](backend/src/services/organizer/editRegistrationAttendanceStatusService.ts)で確定済みの申込に出席・欠席を記録できます。現在の名簿画面には出欠の入力欄がありません。

## DB設計

主催者と受講者を `users` で管理し、`courses` に講習とその主催者を、`registrations` に講習ごとの受講者の申込状況と出欠を記録します。

![dbdiagram.ioで作成した救急講習管理アプリのER図（users・courses・registrations）](frontend/public/firstaidcourse-dbdiagram.png)

図の `organizer_id` は実装では `organizerId` です。各カラムの正確な名前と型は[Prismaスキーマ](backend/prisma/schema.prisma)で確認できます。図に含まれないセッション用の `session` テーブルは `connect-pg-simple` が必要に応じて作成します。

- **講習**　当初は公開日時が必須でしたが、[下書きを保存できるようにNULLを許可](backend/prisma/migrations/20261014104726_init/migration.sql)しました。作成時は `DRAFT` で、公開時に `PUBLISHED` と公開日時を設定します。[DBのCHECK制約](backend/prisma/migrations/20261014073724_init/migration.sql)で、定員を1〜100名、日時を「申込締切 ＜ 開始 ＜ 終了」に制限します。
- **申し込み**　`(course_id, user_id)` に複合ユニーク制約を設け、同じ人と講習の組み合わせを1行に限定します。キャンセル時は `CANCELLED` に更新し、キャンセル日時を残します。
- **出欠**　申込状態と出欠を別々に保存します。申し込んだ人が当日欠席した場合は、申込状態が `CONFIRMED`、出欠が `ABSENT` です。事前のキャンセルと区別できます。

### 定員1名の講習で見る、残席と履歴の違い

| 操作後の状態 | 確定人数 | 申込履歴の行数 | 別の人の申し込み | 講習の削除 |
| --- | ---: | ---: | --- | --- |
| 公開直後 | 0 | 0 | 可能 | 可能 |
| Aさんが申し込んだ | 1 | 1 | 満席 | 不可 |
| Aさんがキャンセルした | 0 | 1 | 可能 | 不可 |

申込締切前の例です。残席はカラムに保存せず、`CONFIRMED` の件数と定員を比較します。一方、[講習の削除](backend/src/services/organizer/deleteCourseService.ts)ではキャンセル済みを含むすべての申込履歴を確認します。現在はAさん自身の再申し込みも、履歴があるため拒否されます。

## Dockerでの起動

Docker Composeが使える環境で、リポジトリのルートから実行します。開発用の[フロントエンド](frontend/Dockerfile)と[バックエンド](backend/Dockerfile)はどちらも `node:24-alpine` を使います。

```text
ブラウザ → localhost:5173 → app（Vite）
                              └─ /api/* → api:3000（Express）→ db:5432（PostgreSQL 17）
ホスト   → localhost:3001 ──────────────→ api:3000
```

### 1. 環境変数を用意する

### 2. DBを初期化して起動する

[講習一覧](http://localhost:5173/)を開きます。初期状態は0件です。`/api` へのリクエストは[Viteのプロキシ](frontend/vite.config.ts)がAPIに転送します。[講習一覧のJSON](http://localhost:3001/api/courses)も直接確認できます。

サンプルを使う場合は、空の開発DBに一度だけ `docker compose exec api npx prisma db seed` を実行します。[初期データ](backend/prisma/seed.ts)は主催者と受講者が各1名、講習1件、申込1件です。再実行するとメールアドレスが重複します。

### 3. 画面で一連の流れを試す

1. 「新規登録・ログイン」で主催者を登録し、ログインします。テストには架空の氏名とメールアドレスを使います。
2. 「主催者専用画面」から「講習会を新規作成」を開き、定員を1名、申込締切を明日、開催日を明後日に設定して「下書きを作成」を押します。続いて「公開する」を押します。
3. 別のブラウザかプライベートウィンドウで「一般（受講者）」を登録してログインし、講習一覧で「申し込む」を押します。
4. 受講者の「マイページ」と主催者の「申込者一覧」で反映を確認します。受講者側でキャンセル後、主催者側の一覧を開き直すと「キャンセル済み」と表示されます。

停止は `docker compose down`、次回起動は `docker compose up -d` です。起動時に問題があれば `docker compose logs app api db` で各サービスのログを確認します。

## テスト

**開発DBとテストDBは分けます。** [Prisma](backend/src/lib/prisma.ts)と[セッションストア](backend/src/app.ts)はどちらも `DATABASE_URL` を参照します。`TEST_DATABASE_URL` を定義しただけでは接続先は切り替わりません。

`TEST_DATABASE_URL` がテスト専用の `firstaid_test` を指していることを確認してから実行します。接続先の変更はこのコマンド内だけに適用されます。

| 対象 | 主なテスト | 2026年12月30日の検証結果 |
| --- | --- | ---: |
| [バックエンド](backend/src/tests) | Vitest・Supertestで認証、CSRF、他人の講習への操作、締切、満席、重複申込、出欠を検証 | 17ファイル、71件成功 |
| [フロントエンド](frontend/src/tests) | Vitest・Testing Libraryで権限ごとの表示、ログイン、講習作成、名簿表示を検証 | 6ファイル、10件成功 |

DockerのNode.js 24とPostgreSQL 17で確認しました。APIテストの実行方法には、手順の検証中に見つかった2つの問題を反映しています。

## 本番構成とリリース

開発時はViteがフロントエンドを配信します。本番用には[Webイメージ](frontend/Dockerfile.prod)と[APIイメージ](backend/Dockerfile.prod)を別々にビルドし、EC2上で[本番用Compose](docker-compose.prod.yml)を使う構成です。

| サービス | EC2上の接続先 | 役割 |
| --- | --- | --- |
| `web` | `127.0.0.1:18080` → `8080` | [Nginx](frontend/nginx.prod.conf)でReactのビルド成果物を配信。画面URLへの直接アクセスは `index.html` に戻す |
| `api` | `127.0.0.1:13000` → `3000` | ビルドしたExpressを起動。EC2上の環境変数ファイルを読み込み、Amazon RDS用のCA証明書を読み取り専用でマウント |

本番ではセッションCookieに `Secure` を付けます。プロキシを経由した際にExpressがHTTPSを判別できるよう、`TRUST_PROXY` にComposeのネットワークゲートウェイを指定しています。

### GitHub ActionsからEC2への配信

1. [CI](.github/workflows/ci.yml)は `main` へのプッシュとプルリクエストで実行します。バックエンドではPostgreSQL 17を用意し、Prisma Clientの生成、マイグレーション、型チェック、テスト、ビルドを行います。フロントエンドはビルドのみで、画面テストは手動で実行しています。
2. [Release](.github/workflows/release.yml)は `main` を指定して手動で開始します。CIが通るとARMランナーで2つのイメージを作成し、OIDCでAWSのロールを引き受けてECRに登録します。
3. AWS Systems Manager（SSM）からEC2上の `firstaid-deploy` をBashで実行し、コマンドの成否をGitHub Actionsで確認します。

## 今後の課題

1. **残り1枠への同時申し込み**　現在は確定人数の取得と申込の作成が別の処理です。異なる2人が同時に空きを確認すると定員を超える可能性があります。講習単位で行ロックを取り、判定から登録までを1トランザクションにまとめ、同時に申し込んでも成功が1件だけになることを検証するのが次の課題です。
2. **主催者の登録方法**　現状は[新規登録フォーム](frontend/src/pages/AuthPage.tsx)と[登録API](backend/src/schema/registerSchema.ts)で主催者を選べます。当初の設計では、公開登録を受講者に限定し、主催者は初期データで用意する想定でした。公開範囲に合わせて発行手順を決める必要があります。
3. **再申し込みと出欠入力**　締切前かつ空きがある場合にキャンセル済みの行を再利用する処理と、主催者が名簿から出欠を更新できる画面が未実装です。
