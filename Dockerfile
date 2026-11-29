# syntax=docker/dockerfile:1
# Container image of the complete site (ADR-0013): the Node build target
# served by src/server/main.ts. Build context is the repository root:
#   docker build --secret id=github_token,env=GITHUB_TOKEN -t jsisques-net .
# Runtime configuration comes from environment variables only (docs/container.md).

FROM node:26.12.1-bookworm-slim AS base
RUN npm install --global pnpm@12.23.0
WORKDIR /app

FROM base AS build
# husky installs git hooks; there is no repository in the image.
ENV HUSKY=0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
# ADR-0029: the build prints the CV PDFs with Chromium.
RUN pnpm exec playwright install --with-deps chromium
COPY . .
# ADR-0036: GitHub data is fetched at build time and frozen in the image. The
# token is a build secret, never an image layer. GITHUB_DATA_FIXTURE is the
# test seam for the CI container job only.
ARG GITHUB_DATA_FIXTURE=""
RUN --mount=type=secret,id=github_token,env=GITHUB_TOKEN \
    BUILD_TARGET=node pnpm build

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod --ignore-scripts

FROM node:26.12.1-bookworm-slim AS runtime
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8080
WORKDIR /app
COPY package.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# The server entry and the modules it loads with Node's type stripping.
COPY src/server/main.ts src/server/listener.ts src/server/site-key.ts ./src/server/
COPY src/security/headers.ts ./src/security/
COPY src/contact/site-key.ts ./src/contact/
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/es/`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "src/server/main.ts"]
