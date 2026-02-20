FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .

EXPOSE 5000

ENV NODE_ENV=production

RUN groupadd -r nodejs && useradd -r -g nodejs nodejs
USER nodejs

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "backend/src/index.js"]
