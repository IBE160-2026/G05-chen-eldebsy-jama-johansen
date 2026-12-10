# Én container for hele appen (AD-1, AD-13). Sensor kjører: docker compose up --build
FROM node:22.24.0-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

# Volumet cv-data monteres på /app/data. Mappa må eies av node, ellers kan ikke appen skrive databasen.
RUN mkdir -p /app/data && chown node:node /app/data

# HOST=0.0.0.0 inne i containeren. Porten bindes til 127.0.0.1 i docker-compose.yml (AD-13).
ENV NODE_ENV=production DATA_DIR=/app/data HOST=0.0.0.0 PORT=3000

USER node
EXPOSE 3000
CMD ["node", "server.js"]
