# Playwright base image includes browser dependencies
FROM mcr.microsoft.com/playwright:v1.58.2-jammy

WORKDIR /app

# Install pnpm
RUN corepack enable

# Copy workspace files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY services/scraper/package.json services/scraper/tsconfig.json services/scraper/ ./services/scraper/
COPY services/scraper/src ./services/scraper/src

# Install only scraper dependencies and build
RUN pnpm install --frozen-lockfile --filter @prospectai/scraper...
RUN pnpm --filter @prospectai/scraper build

ENV NODE_ENV=production
ENV PORT=8788

EXPOSE 8788

CMD ["node", "services/scraper/dist/server.js"]
