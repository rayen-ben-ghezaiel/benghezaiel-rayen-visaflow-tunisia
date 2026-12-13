# VisaFlow API - Node.js 22 (Debian slim).
# openssl is required by the Prisma query engine.
FROM node:22-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies first to benefit from Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Generate the Prisma client, then compile TypeScript
COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Folder for uploaded applicant documents (mounted as a volume by docker-compose)
RUN mkdir -p /app/uploads

ENV NODE_ENV=production
EXPOSE 5000

# Applies the schema, seeds demo data (idempotent), then starts the API
CMD ["npm", "run", "start:docker"]
