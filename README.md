# 🌾 Agri Genius — MERN Stack Farming Platform

A full-stack web application that helps farmers get data-driven crop
recommendations, sell produce directly through a marketplace, discuss
farming topics in a community forum, get AI-driven weather- and soil-aware
farming advice, and check local weather — built with **MongoDB,
Express.js, React, and Node.js (MERN)**.

> **Note on origin:** This project began as a single-stack Next.js
> prototype ([Balu-510/AgriGenius](https://github.com/Balu-510/AgriGenius))
> that validated the core "location + soil + question → weather-aware farm
> advice" product loop with no backend/database. This repo is **Phase 2**
> of that prototype's own roadmap: it re-implements the chat advisor as a
> real MERN stack app with persistence (MongoDB-backed conversation
> history) and JWT authentication, alongside additional modules (crop
> recommendation, marketplace, community forum).

## Live Demo / Screenshots
_Add your deployed link and screenshots here once deployed (see Deployment section)._

## Features

| Module | Description |
|---|---|
| **Authentication** | JWT-based register/login, protected routes, role-based access (farmer / buyer / admin) |
| **AI Advisor (flagship)** | Chat-style interface: submit location (lat/lon) + soil profile + a question, get structured advice (weather summary, risk analysis, recommended action, organic advice, pest control, water requirement, yield tips, government schemes) with a confidence score; conversation history persisted per user in MongoDB. Uses Gemini if `GEMINI_API_KEY` is set, otherwise a transparent rule-based mock advisor — works with zero config |
| **Crop Recommendation** | Submit soil (N-P-K, pH) and climate (temperature, humidity, rainfall) data, get a recommended crop with a confidence score; recommendation history is saved per user |
| **Marketplace** | Farmers list produce for sale (CRUD); buyers search/filter by keyword and category, with pagination |
| **Community Forum** | Create posts, like/unlike, comment; posts embed comments as subdocuments |
| **Weather** | Two sources: Open-Meteo (free, no key — powers the AI Advisor's current + 7-day forecast) and an optional OpenWeatherMap proxy for the Dashboard widget (key stays server-side) |
| **Profile** | View and update account details |

## Tech Stack

- **Frontend:** React 18, React Router v6, Context API + `useReducer` for state, Axios (with interceptors), Vite
- **Backend:** Node.js, Express.js, Mongoose (MongoDB ODM), JWT, bcryptjs
- **Database:** MongoDB (Atlas or local)
- **Tooling:** dotenv, morgan (logging), cors, express-async-handler, nodemon

## Project Structure

```
agri-genius/
├── backend/
│   ├── config/
│   │   └── db.js                 # Mongoose connection
│   ├── models/
│   │   ├── User.js                # schema + password hashing hook
│   │   ├── Crop.js                # recommendation history
│   │   ├── Product.js             # marketplace listings
│   │   ├── Post.js                # community posts + embedded comments
│   │   └── Conversation.js        # AI advisor chat history (embedded messages)
│   ├── controllers/                # business logic, one file per resource
│   ├── routes/                     # thin route definitions -> controllers
│   ├── middleware/
│   │   ├── authMiddleware.js       # protect (JWT verify) + authorize (RBAC)
│   │   └── errorMiddleware.js      # notFound + centralized errorHandler
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── weatherService.js       # Open-Meteo integration (no API key needed)
│   │   ├── aiAdvisorService.js     # Gemini integration + rule-based mock fallback
│   │   └── seeder.js               # sample data import/destroy script
│   ├── server.js                   # app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/             # Navbar, ProductCard, PostCard, PrivateRoute, Loader,
│   │   │                           # ChatWindow, MessageBubble, ConfidenceRing, WeatherRail,
│   │   │                           # LocationSoilForm (ported from the original prototype)
│   │   ├── context/AuthContext.jsx # global auth state (Context + useReducer)
│   │   ├── pages/                  # one component per route
│   │   ├── services/api.js         # single Axios instance + interceptors
│   │   ├── App.jsx                 # route definitions
│   │   ├── main.jsx                # React root, wraps app in providers
│   │   └── index.css
│   ├── vite.config.js               # dev proxy -> backend
│   └── package.json
└── README.md
```

## Total File Count
- **Backend:** 27 files (5 models, 6 controllers, 6 routes, 2 middleware, 4 utils, server.js, package.json)
- **Frontend:** 23 files (10 components, 9 pages, 1 context, 1 service, App.jsx, main.jsx, index.css)

## Getting Started

### Prerequisites
- Node.js v18+
- A MongoDB connection string (free tier on [MongoDB Atlas](https://www.mongodb.com/atlas) works fine)

### 1. Clone and install
```bash
git clone https://github.com/<your-username>/agri-genius.git
cd agri-genius

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables
Copy `backend/.env.example` to `backend/.env` and fill in your values:
```bash
cp backend/.env.example backend/.env
```

### 3. (Optional) Seed sample data
```bash
cd backend
npm run data:import
```

### 4. Run in development
Open two terminals:
```bash
# Terminal 1 - backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 - frontend (http://localhost:5173)
cd frontend
npm run dev
```

The Vite dev server proxies `/api/*` requests to the backend (see `vite.config.js`), so the frontend just calls relative paths like `/api/auth/login`.

### 5. Build for production
```bash
cd frontend
npm run build      # outputs to frontend/dist

cd ../backend
NODE_ENV=production npm start
```
When `NODE_ENV=production`, Express serves the built React app directly from `frontend/dist`, so you only need to deploy one server.

## API Reference (summary)

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/profile` | Private | Get own profile |
| PUT | `/api/auth/profile` | Private | Update own profile |
| POST | `/api/crops/recommend` | Private | Get crop recommendation |
| GET | `/api/crops/history` | Private | Get own recommendation history |
| GET | `/api/products` | Public | List products (search/filter/paginate) |
| POST | `/api/products` | Private | Create listing |
| GET/PUT/DELETE | `/api/products/:id` | Public/Private | Get/update/delete listing (owner only) |
| GET | `/api/posts` | Public | List community posts |
| POST | `/api/posts` | Private | Create post |
| PUT | `/api/posts/:id/like` | Private | Toggle like |
| POST | `/api/posts/:id/comments` | Private | Add comment |
| DELETE | `/api/posts/:id` | Private | Delete own post |
| GET | `/api/weather?city=` | Private | Get current weather (OpenWeatherMap, dashboard widget) |
| POST | `/api/chat` | Private | Ask the AI Advisor a question (weather-aware, soil-aware); persists to a conversation |
| GET | `/api/chat/conversations` | Private | List own conversation history |
| GET | `/api/chat/conversations/:id` | Private | Get full message history for one conversation |

## Deployment Notes
- **Backend:** Render, Railway, or an EC2/VM. Set env vars from `.env.example`.
- **Frontend:** Can be built and served by the same Express server (see step 5), or deployed separately to Vercel/Netlify with `VITE_API_URL` pointing at your backend.
- **Database:** MongoDB Atlas free tier (M0) is sufficient for a demo/portfolio project.

## License
MIT — free to use for learning and portfolio purposes.
