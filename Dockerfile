
# Node.jsの実行環境
FROM node:22-alpine

# コンテナ内の作業ディレクトリ
WORKDIR /app

# パッケージ管理ファイルをコピー
COPY package*.json ./

# ライブラリをインストール
RUN npm ci

# Reactのコードをコピー
COPY . .

# Viteの開発サーバー
EXPOSE 5173

# Reactを起動
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
