FROM node:22-slim AS base

WORKDIR /app

# Install OpenSSL (required by Prisma)
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Copy root workspace manifests
COPY package.json package-lock.json turbo.json ./

# Copy packages
COPY packages/ ./packages/

# Copy target application
COPY apps/http-backend/ ./apps/http-backend/

# Install dependencies across monorepo
RUN npm install

# Generate Prisma client
RUN npm run db:generate

WORKDIR /app/apps/http-backend

EXPOSE 3001

CMD ["npm", "run", "start"]
