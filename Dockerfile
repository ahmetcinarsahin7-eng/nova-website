FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG SITE_URL=https://novaclient.example
RUN SITE_URL=$SITE_URL npm run build && npm test

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080 RELEASES_DIR=/data/releases
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
COPY server ./server
COPY src/shared ./src/shared
VOLUME /data
EXPOSE 8080
USER node
CMD ["node", "--import", "tsx", "server/index.ts"]
