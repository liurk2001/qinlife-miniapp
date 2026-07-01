ARG NODE_IMAGE=docker.m.daocloud.io/library/node:20-alpine

FROM ${NODE_IMAGE} AS builder

WORKDIR /app

COPY package.json ./
COPY admin/package.json admin/package.json
COPY miniprogram/package.json miniprogram/package.json
COPY server/package.json server/package.json

RUN npm config set registry https://registry.npmmirror.com
RUN npm install

COPY server server

RUN npm --prefix server run build
RUN npm prune --omit=dev

FROM ${NODE_IMAGE} AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

COPY package.json ./
COPY server/package.json server/package.json
COPY --from=builder /app/node_modules node_modules
COPY --from=builder /app/server/node_modules server/node_modules
COPY --from=builder /app/server/dist server/dist
COPY --from=builder /app/server/prisma server/prisma

WORKDIR /app/server

EXPOSE 3000

CMD ["node", "dist/main.js"]
