# BeautyStore Frontend

Production-ready React foundation for a Beauty Products E-Commerce platform (Phase 1).

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS + CSS Variables
- React Router DOM
- Zustand + TanStack Query
- React Hook Form + Zod
- Axios + Lucide React + Framer Motion
- ESLint + Prettier

## Getting started

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |

## Environment

Copy `.env.example` to `.env` and adjust values as needed.

```bash
cp .env.example .env
```

## Deploy (Render — one service)

Frontend + API run on a **single port** via Docker. See [DEPLOY.md](./DEPLOY.md).

```bash
# Local image smoke-test
docker build -t beautystore --build-arg VITE_RAZORPAY_KEY_ID=your_key .
```
