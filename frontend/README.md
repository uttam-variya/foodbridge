# NovaAdmin — Modern React Admin Template

A clean, modern **admin dashboard template** built with **React + Vite + Tailwind CSS**. Designed with a polished UI — gradient accents, smooth micro-interactions, responsive layout, and reusable components.

## ✨ Features

| Page | Highlights |
| --- | --- |
| **Dashboard** | Stat cards with sparklines, revenue area chart, traffic donut, weekly sales bars, top products, recent orders, activity feed |
| **Data Table** | Client-side search, sortable columns, status filters, row selection, pagination, empty state |
| **Forms** | Live validation, toggle switches, radio cards, file-upload dropzone, success/error toasts, live preview |
| **Login** | Split-screen modern auth page with social login and validation |
| **Settings** | Tabbed interface — profile, notifications, security (incl. danger zone) |
| **404** | Branded not-found page |

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (opens http://localhost:3000)
npm run dev

# 3. Production build
npm run build

# 4. Preview the production build
npm run preview
```

> ⚠️ Requires **Node.js 18+**.

## 🗂 Project Structure

```
frontend/
├── index.html                  # Entry HTML (Inter font, favicon)
├── package.json
├── vite.config.js
├── tailwind.config.js          # Theme: fonts, shadows, animations
├── postcss.config.js
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Router & route definitions
    ├── index.css               # Tailwind layers + global styles
    ├── data/
    │   └── mockData.js         # All mock data + helpers (swap with API later)
    ├── components/
    │   ├── layout/             # Sidebar, Header, Layout
    │   ├── ui/                 # Card, StatCard, Avatar, Toggle, StatusBadge…
    │   └── charts/             # ChartTooltip (recharts)
    └── pages/                  # Dashboard, Tables, Forms, Login, Settings, NotFound
```

## 🧩 Tech Stack

- [React 18](https://react.dev) + [Vite 5](https://vitejs.dev)
- [Tailwind CSS 3](https://tailwindcss.com)
- [React Router 6](https://reactrouter.com)
- [Recharts](https://recharts.org) — charts
- [lucide-react](https://lucide.dev) — icons

## 🎨 Customizing

- **Theme** — edit `tailwind.config.js` (colors, fonts, shadows, animations).
- **Data** — replace everything in `src/data/mockData.js` with your real API calls.
- **Pages** — add new routes in `src/App.jsx` and new nav items in `src/components/layout/Sidebar.jsx`.
