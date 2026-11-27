# --- Stage 1: compila la libreria da GitHub ---
FROM node:20-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /pa
RUN git clone --depth 1 https://github.com/DTrombett/portaleargo-api.git . \
    && npm install --legacy-peer-deps \
    && npm prune --omit=dev --legacy-peer-deps

# --- Stage 2: immagine finale leggera ---
FROM node:20-slim
WORKDIR /app
COPY package.json ./
COPY --from=build /pa /app/node_modules/portaleargo-api
COPY test.js ./
CMD ["node", "test.js"]
