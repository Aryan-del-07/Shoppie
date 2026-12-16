# Stage 1: install dependencies and build the React application
FROM node:22-bookworm-slim AS base

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN cd frontend && npm ci --legacy-peer-deps

COPY frontend ./frontend
RUN cd frontend && npm run build

COPY Backend/package.json Backend/package-lock.json ./Backend/
RUN cd Backend && npm ci --omit=dev

COPY Backend ./Backend

# Stage 2: minimal production runtime
FROM gcr.io/distroless/nodejs22-debian12:nonroot AS runtime

WORKDIR /app

COPY --from=base --chown=nonroot:nonroot /app/Backend ./Backend
COPY --from=base --chown=nonroot:nonroot /app/frontend/build ./frontend/build

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

WORKDIR /app/Backend
USER nonroot

CMD ["server.js"]