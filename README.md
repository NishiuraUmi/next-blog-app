# プログラミング3 第08〜09回 土台パック (DB + API + 新規作成フォーム)

課題2パックを動かすための土台です。第08回 (Prisma + SQLite + カテゴリAPI) と
第09回 (記事一覧・新規作成API + カテゴリ新規/編集・記事新規フォーム) の分が入っています。
課題2パック (管理画面3ページなど) はコピー済みの前提です。

## 中身

```
prisma/schema.prisma        テーブル定義 (Post / Category / PostCategory)
prisma/seed.ts              初期データ (カテゴリ4件・投稿4件)
prisma7.config.ts           Prisma設定 (seedコマンド含む)
src/lib/prisma.ts           PrismaClient シングルトン
src/app/_types/Category.ts  カテゴリ型
src/app/api/categories/route.ts              GET  カテゴリ一覧
src/app/api/admin/categories/route.ts        POST カテゴリ追加
src/app/api/admin/categories/[id]/route.ts   PUT 名前変更 / DELETE 削除
src/app/api/posts/route.ts                   GET  投稿記事一覧 (カテゴリ付き)
src/app/api/admin/posts/route.ts             POST 投稿記事追加
src/app/admin/categories/new/page.tsx        カテゴリ新規作成フォーム
src/app/admin/categories/[id]/page.tsx       カテゴリ編集・削除フォーム
src/app/admin/posts/new/page.tsx             投稿記事新規作成フォーム
```

## 手順

### 1. 開発サーバを止める

ターミナルで `Ctrl + C`。

### 2. ライブラリをインストール (ターミナルに1行ずつコピペ)

```
npm i --save-exact next@16.4.6
npm i -D --save-exact eslint-config-next@16.4.6
npm i -D --save-exact prisma@7.10.1 dotenv@17.4.2
npm i --save-exact @prisma/adapter-better-sqlite3@7.10.1 @prisma/client@7.10.1
npm i -D --save-exact tsx@4.23.15
```

`npm -v` が 12 の場合だけ、追加で次も実行:

```
npm install-scripts ls
npm install-scripts approve prisma @prisma/engines better-sqlite3 esbuild unrs-resolver
npm rebuild prisma @prisma/engines better-sqlite3 esbuild unrs-resolver
```

### 3. ファイルをコピー

このパックの中身 (`prisma` フォルダ、`prisma7.config.ts`、`src` フォルダ) を
`next-blog-app` の直下に重ねてコピー (マージ) する。README はコピー不要。

### 4. .env に DATABASE_URL を追記

`next-blog-app/.env` が無ければ新規作成し、あれば末尾に追記:

```
DATABASE_URL="file:./dev.db"
```

### 5. DBを作成して初期データを入れる

```
npx prisma db push
npx prisma generate
npx prisma db seed
```

- `db push` で `dev.db` が作られ、3テーブルができる
- `generate` で `src/generated/prisma` に型などが生成される
- `seed` でカテゴリ4件・投稿4件が入る (再実行すると既存データは入れ替わる)

### 6. 動作確認

```
npm run dev
```

- http://localhost:3000/api/posts → 投稿4件のJSONが返る
- http://localhost:3000/api/categories → カテゴリ4件のJSONが返る
- http://localhost:3000 → 記事一覧が表示される
- http://localhost:3000/admin/categories → カテゴリ一覧 (課題2)
- http://localhost:3000/admin/posts → 投稿記事一覧 (課題2)
- 一覧の「編集」→ 記事編集ページ (課題2)
- http://localhost:3000/admin/posts/new → 新規投稿して詳細ページに遷移する

### 7. ビルド確認

`Ctrl + C` で止めてから:

```
npm run build
```

## 注意

- `.env` と `dev.db` は Git にコミットしない (`.gitignore` に入っているか確認)。
- 第10回で Supabase (PostgreSQL) に移行するときは、`schema.prisma` の
  `provider` 変更や `.env` の書き換えなど講義資料の手順に従うこと。
  このパックの `src/lib/prisma.ts` は SQLite 用アダプタなので、そのときに差し替えになる。
- エラーが出たらターミナルの赤いログをそのまま貼って相談すること。
