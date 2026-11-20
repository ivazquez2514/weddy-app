FROM node:24-bookworm-slim
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @weddy/contracts build
WORKDIR /app/apps/api
EXPOSE 4001
CMD ["pnpm", "exec", "tsx", "src/index.ts"]