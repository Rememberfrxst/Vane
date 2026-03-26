FROM node:24.5.0-slim AS builder

RUN apt-get update && apt-get install -y \
    python3 python3-pip sqlite3 \
    build-essential libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /home/vane

# Install pnpm
RUN npm install -g pnpm

# Copy lockfiles first for better Docker layer caching
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Rebuild better-sqlite3 for Linux (it's a native module compiled for Windows on host)
RUN pnpm rebuild better-sqlite3

COPY tsconfig.json next.config.mjs next-env.d.ts postcss.config.js drizzle.config.ts tailwind.config.ts ./
COPY src ./src
COPY public ./public
COPY drizzle ./drizzle

RUN mkdir -p /home/vane/data
RUN pnpm build

FROM node:24.5.0-slim

# Install runtime sqlite3 library (needed by better-sqlite3 native binding at runtime)
RUN apt-get update && apt-get install -y libsqlite3-0 && rm -rf /var/lib/apt/lists/*

WORKDIR /home/vane

COPY --from=builder /home/vane/public ./public
COPY --from=builder /home/vane/.next/standalone ./
COPY --from=builder /home/vane/.next/static ./.next/static
COPY --from=builder /home/vane/data ./data
COPY drizzle ./drizzle

# Copy the compiled better-sqlite3 native binding from the builder
COPY --from=builder /home/vane/node_modules/.pnpm/better-sqlite3@11.10.0/node_modules/better-sqlite3/build ./node_modules/.pnpm/better-sqlite3@11.10.0/node_modules/better-sqlite3/build

RUN mkdir /home/vane/uploads

EXPOSE 3000

ENV SEARXNG_API_URL=http://searxng:8080

CMD ["node", "server.js"]
