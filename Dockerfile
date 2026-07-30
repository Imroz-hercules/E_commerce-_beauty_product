# BeautyStore — single-port image (Vite UI + FastAPI)
# Build: docker build -t beautystore .
# Run:   docker run -p 8000:8000 --env-file backend/.env beautystore

# ---- Frontend (Vite) ----
FROM node:20-alpine AS frontend
WORKDIR /web

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json ./
COPY public ./public
COPY src ./src

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_APP_NAME=BeautyStore
ARG VITE_ENV=production
ARG VITE_RAZORPAY_KEY_ID=
ARG VITE_SHOWCASE_MODE=true

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_APP_NAME=$VITE_APP_NAME \
    VITE_ENV=$VITE_ENV \
    VITE_RAZORPAY_KEY_ID=$VITE_RAZORPAY_KEY_ID \
    VITE_SHOWCASE_MODE=$VITE_SHOWCASE_MODE

RUN npm run build

# ---- Backend (FastAPI) ----
FROM python:3.13-slim AS runtime
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FRONTEND_DIRECTORY=frontend_dist \
    PORT=8000

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./
COPY --from=frontend /web/dist ./frontend_dist

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD curl -fsS "http://127.0.0.1:${PORT}/health" || exit 1

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
