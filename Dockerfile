FROM node:18-alpine

WORKDIR /usr/src/app

RUN apk add --no-cache python3 make g++

COPY package*.json ./
COPY prisma ./prisma

RUN npm install

COPY tsconfig.json ./
COPY .env ./
COPY src ./src

EXPOSE 4000

CMD ["sh", "-c", "npm run db:migrate && npm run build && npm run dev"]
