FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npx prisma generate && npm run build
EXPOSE 3000
# 加上 --accept-data-loss 强制同步表结构，防止因为表结构不一致导致启动失败
CMD ["sh", "-c", "sleep 15 && npx prisma db push --accept-data-loss && node dist/main.js"]