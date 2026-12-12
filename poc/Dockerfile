FROM node:24.24.0-bookworm-slim AS dependencies
WORKDIR /workspace
ENV NEXT_TELEMETRY_DISABLED=1 MEDUSA_DISABLE_TELEMETRY=1
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/storefront/package.json apps/storefront/package.json
RUN pnpm install --frozen-lockfile

FROM dependencies AS backend
COPY apps/backend apps/backend
RUN pnpm --filter @arcp/backend build
WORKDIR /workspace/apps/backend
EXPOSE 9000
CMD ["sh", "-c", "pnpm migrate && pnpm seed && cd .medusa/server && NODE_ENV=production exec ../../node_modules/.bin/medusa start"]

FROM dependencies AS storefront
COPY apps/storefront apps/storefront
RUN pnpm --filter @arcp/storefront build
WORKDIR /workspace/apps/storefront
EXPOSE 8000
CMD ["pnpm", "start"]
