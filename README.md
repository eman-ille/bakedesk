# BakeDesk

**A web app that helps home and small bakeries run their day.** Cake orders arrive on WhatsApp, an AI drafts each order, the owner approves it, and BakeDesk turns approved orders into a baking plan, payment reminders and answers to everyday questions.



---

## Contents

1. [What problem does it solve?](#what-problem-does-it-solve)
2. [Features](#features)
3. [How it works](#how-it-works)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Run it on your own computer](#run-it-on-your-own-computer)
7. [Settings (environment variables)](#settings-environment-variables)
8. [Run the tests](#run-the-tests)
9. [API overview](#api-overview)
10. [WhatsApp bot and Docker (optional)](#whatsapp-bot-and-docker-optional)
11. [Deploying online (optional)](#deploying-online-optional)
12. [Project status](#project-status)
13. [Security notes](#security-notes)
14. [Troubleshooting](#troubleshooting)

---

## What problem does it solve?

A small bakery usually takes orders in WhatsApp chats. Messages like *"1.5 kg chocolate cake for Friday 5pm, write Happy Birthday Sara"* get lost, payments are forgotten, and the owner has no clear view of what to bake tomorrow or what to buy.

BakeDesk keeps the owner in control while removing the busywork:

- Orders are **drafted automatically** from the chat, but nothing is confirmed until the owner approves it.
- The **baking plan** for tomorrow is calculated from real orders, recipes and stock.
- **Payment reminders** are prepared by rules, so the AI can never invent an amount.
- The owner can **ask questions in plain English** ("What do I bake tomorrow?", "Who has not paid?").

## Features

| Area | What you can do |
|---|---|
| **Login** | Secure login with JWT tokens. Choose the **Owner** or **Baker** tab. The server checks the account's real role. |
| **Dashboard** | Today's orders, approvals waiting, unpaid balances, sales by cake, tomorrow's baking with a capacity meter, and low stock. |
| **Approvals** | Review AI-drafted orders. Approve or reject each one. Missing details (address, weight, time) are flagged. |
| **Orders** | Filter by status, follow an order from draft to completed, record payments, edit the delivery time and address. |
| **Baking plan** | Tomorrow's orders, total kilograms against daily capacity, and a shopping list showing exactly which ingredients are short. |
| **Menu and stock** | Add cakes, set prices per kilogram, update ingredient stock. Low stock is highlighted. |
| **Messages** | Payment reminders (50% advance, and the balance when the cake is ready) wait here for the owner to **Send** (on WhatsApp) or **Skip**. The owner can also write their own message to a customer. |
| **WhatsApp bot** | Reads orders in English, Urdu or Roman Urdu, drafts them, sends the menu, asks for missing details and confirms approved orders. |
| **Staff** | The owner adds baker accounts, changes a baker's password or removes a baker. |
| **Assistant** | Chat with your own bakery data. Answers come only from real orders, stock and payments. |

**Order life cycle:** `draft` → `confirmed` → `advance_received` → `ready` → `balance_due` → `completed` (or `cancelled`). Only the owner can confirm or cancel.

**Roles.** The owner can do everything. A baker can see orders, the baking plan, the menu and stock, create orders and mark them ready or completed. A baker cannot approve or cancel orders, record payments, change the menu or stock, send reminders, use the Assistant or manage staff. Bakers only see the pages they can use.

## How it works

BakeDesk is a classic **three-tier** web app. The frontend, the backend and the database are separate, so each can be hosted on its own server.

```mermaid
flowchart LR
  C[Customer on WhatsApp] <--> W[WAHA]
  W -->|incoming messages| API
  API -->|bot replies and reminders| W
  W --- CW[Chatwoot inbox]
  subgraph App
    FE[React website<br/>Vercel] -->|HTTPS + JWT| API[Node / Express API<br/>Render]
    API --> DB[(MongoDB Atlas)]
  end
  API -->|real facts only| G[Google Gemini]
  O[Bakery owner] --> FE
```

Two design decisions worth knowing:

1. **Code decides, AI words.** Who gets a reminder and for how much is calculated by plain, tested code. The Assistant first collects the facts from the database and the AI only phrases the answer from those facts. If the AI is down, the Assistant still answers with simple rules.
2. **Privacy.** The Assistant never sends phone numbers or addresses to the AI. To draft an order, the text of the incoming WhatsApp message (which can contain an address) is sent to Gemini.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, Axios, plain CSS |
| Backend | Node.js, Express 5, Mongoose 9, Zod (validation), JSON Web Tokens, Helmet, CORS, rate limiting |
| Database | MongoDB Atlas |
| AI | Google Gemini (Assistant and WhatsApp order reading) |
| Messaging stack (optional) | Docker Compose with WAHA and Chatwoot |
| Hosting | Runs locally. Each tier can also be hosted separately (Vercel, Render, Atlas). |

## Project structure

```
bakedesk/
├── client/                 React website
│   ├── src/
│   │   ├── api.js          The only file that talks to the backend
│   │   ├── auth.js         Reads the logged-in role (owner or baker)
│   │   ├── mockData.js     Sample data for demo mode
│   │   ├── App.jsx         Routes
│   │   └── pages/          Login, Dashboard, Approvals, Orders, Plan,
│   │                       Menu, Messages, Staff, Assistant, Layout
│   ├── .env.example
│   └── vercel.json
├── server/                 Express API
│   ├── models/             Mongoose models (User, Order, MenuItem, ...)
│   ├── routes/             One file per feature
│   ├── middleware/         auth.js (login + owner only), service.js (n8n key)
│   ├── utils/              Price calculator, reminder rules, assistant helpers (with tests)
│   ├── seed.js             Fills the database with demo data
│   └── .env.example
├── infra/
│   └── docker-compose.yml  Chatwoot, WAHA and n8n
└── docs/
    └── test-messages.csv   20 sample WhatsApp messages for testing the AI
```

---

## Run it on your own computer

You will run **two** programs at the same time: the server (backend) and the client (website). Open two terminal windows.

### 1. What you need

| Tool | Version | Check with |
|---|---|---|
| [Node.js](https://nodejs.org) | 20.19 or newer (22 recommended) | `node -v` |
| [Git](https://git-scm.com) | any recent | `git --version` |
| A free [MongoDB Atlas](https://www.mongodb.com/atlas) account | - | - |
| *(optional)* A free [Google AI Studio](https://aistudio.google.com) key | - | for AI answers in the Assistant |

### 2. Get the code

```bash
git clone https://github.com/eman-ille/bakedesk.git
cd bakedesk
```

### 3. Create a free database

1. In MongoDB Atlas, create a free **M0 cluster**.
2. Under **Database Access**, create a user with a password.
3. Under **Network Access**, add your IP address. For a quick local test, `0.0.0.0/0` allows any address, but do not leave that open for a real bakery.
4. Click **Connect → Drivers** and copy the connection string. It looks like `mongodb+srv://USER:PASSWORD@cluster...mongodb.net/bakedesk`.

### 4. Start the server

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill it in (see [Settings](#settings-environment-variables)):

```bash
# Mac / Linux
cp .env.example .env
# Windows (PowerShell)
copy .env.example .env
```

Fill in at least `MONGODB_URI`, `JWT_SECRET` and `CLIENT_URL=http://localhost:5173`. Then load the demo data and start the server:

```bash
node seed.js          # adds 3 cakes, 6 ingredients, recipes and an owner account
npm run dev           # starts the API on http://localhost:5000
```

You should see `DB connected` and `API running`. Check it by opening <http://localhost:5000/api/health>. It should show `{"status":"ok"}`.

### 5. Start the website

In a **second** terminal:

```bash
cd client
npm install
```

Copy `.env.example` to `.env` the same way. Its default values are right for local use:

```
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false
```

```bash
npm run dev           # opens on http://localhost:5173
```

### 6. Log in

Open <http://localhost:5173>. `node seed.js` creates a demo owner account:

| Email | Password |
|---|---|
| `owner@bakedesk.local` | `ChangeThisPassword123!` |

This is a public demo password written in `seed.js`. Change it for anything that is not a local test.

On the login page, choose the **Owner** tab for this account.

#### Add a baker and log in as one

1. Log in on the **Owner** tab and open **Staff**.
2. Under **Add a baker**, enter a name, a lowercase email and a password of at least 8 characters.
3. Log out. On the login page choose the **Baker** tab and log in with those details.

The baker sees only Dashboard, Orders, Baking plan and Menu and stock.

### 7. Try the main flow

1. **Create a draft order.** In real use, the WhatsApp bot does this. For a quick test, send one yourself: log in to get a token, then `POST /api/orders` with a customer, items and an address (see the [API overview](#api-overview)). Orders already in your database appear automatically.
2. Open **Approvals** and approve the draft. It becomes *confirmed*.
3. Open **Messages** and click **Check for reminders**. An advance-payment reminder (50% of the total) appears. **Send** or **Skip** it.
4. Open **Baking plan** to see tomorrow's orders, the kilograms against capacity and any ingredients that are short.
5. Open **Assistant** and ask *"Who has not paid?"*
6. Open **Staff**, add a baker, then log in on the **Baker** tab to see the limited view.

### Demo mode (no server needed)

To explore the screens with sample data only, set `VITE_USE_MOCK=true` in `client/.env` and restart the client. Nothing is saved in this mode.

> **Windows tip:** if PowerShell says *"running scripts is disabled"*, use `npm.cmd` instead of `npm` (for example `npm.cmd install`). If it asks *"Terminate batch job (Y/N)?"* after Ctrl+C, type `Y`.

---

## Settings (environment variables)

Settings live in `.env` files. **They are never committed to Git.** Each folder has an `.env.example` listing the names without secrets.

### `server/.env`

| Name | Required | What it is |
|---|---|---|
| `MONGODB_URI` | yes | Atlas connection string |
| `JWT_SECRET` | yes | Long random text used to sign login tokens |
| `CLIENT_URL` | yes | Address of the website, no slash at the end (`http://localhost:5173` locally) |
| `PORT` | no | Defaults to `5000` |
| `SERVICE_API_KEY` | for WhatsApp | Secret for the incoming-message webhook and the `x-service-key` header. Put the same value in `infra/.env` |
| `WAHA_URL` | no | Defaults to `http://localhost:3001` |
| `WAHA_API_KEY` | for WhatsApp | The key WAHA expects |
| `WAHA_SESSION` | no | Defaults to `default` |
| `BOT_ENABLED` | no | `true` lets the bot reply to customers by itself |
| `MAX_KG_PER_DAY` | no | Daily baking capacity in kg. Defaults to `20` |
| `GEMINI_API_KEY` | for WhatsApp orders | Without it the Assistant answers with simple rules and messages are not turned into orders |
| `GEMINI_MODEL` | no | Set only if Google renames the model |

Make a strong secret with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### `client/.env`

| Name | What it is |
|---|---|
| `VITE_API_URL` | Address of the API, ending in `/api` |
| `VITE_USE_MOCK` | `true` = sample data, `false` = real backend |

Vite reads `.env` only at start, so **restart the client** after changing it.

---

## Run the tests

```bash
cd server
node --test utils/price.test.js utils/reminders.test.js utils/assistant.test.js
```

The tests cover the price calculator, the payment reminder rules and the Assistant's fallback answers.

## API overview

All routes start with `/api`. Everything except `login` and `health` needs `Authorization: Bearer <token>`.

| Method and path | Who | Purpose |
|---|---|---|
| `GET /health` | anyone | Is the server up? |
| `POST /auth/login` | anyone | Returns a token |
| `POST /auth/register` | owner | Add a user (the Staff page uses it to create bakers) |
| `GET /users` | owner | List staff |
| `PATCH /users/:id/password` | owner | Reset a baker's password |
| `DELETE /users/:id` | owner | Remove a baker |
| `GET /me` | logged in | Who am I? |
| `GET /menu`, `/ingredients`, `/recipes` | logged in | Read cakes, ingredients and recipes |
| `POST, PUT, DELETE` on `/menu`, `/ingredients`, `/recipes` | owner | Change cakes, prices, stock and recipes |
| `POST /orders` | logged in | Create an order (needs an address of 3+ characters) |
| `GET /orders?status=&from=&to=` | logged in | List orders |
| `PATCH /orders/:id` | owner | Edit delivery time and address |
| `PATCH /orders/:id/status` | logged in (owner for confirm and cancel) | Move an order forward |
| `POST /orders/:id/payments` | owner | Record a payment |
| `GET /capacity?date=` | logged in or service key | Kilograms booked for a day |
| `GET /planning/tomorrow` | logged in or service key | Orders, capacity and shopping list for tomorrow |
| `GET /reminders/due` | logged in or service key | Which orders need a reminder |
| `GET /messages` | logged in | Reminders waiting for the owner |
| `POST /messages/generate` | logged in or service key | Create reminders for orders that need one |
| `POST /messages/:id/send`, `/skip` | owner | Send or skip a reminder |
| `POST /messages/custom` | owner | Send your own WhatsApp message |
| `POST /whatsapp/webhook?key=` | WAHA | Receives incoming messages |
| `POST /assistant` | owner | Ask the Assistant a question |

Example login with PowerShell:

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login `
  -ContentType "application/json" `
  -Body '{"email":"owner@bakedesk.local","password":"ChangeThisPassword123!"}'
$headers = @{ Authorization = "Bearer $($login.token)" }
Invoke-RestMethod -Uri http://localhost:5000/api/menu -Headers $headers
```

---

## WhatsApp bot and Docker (optional)

The website and API work without this part.

| Service | Address | Role |
|---|---|---|
| WAHA | <http://localhost:3001> | Holds the WhatsApp connection. BakeDesk sends and receives through it |
| Chatwoot | <http://localhost:3000> | Inbox for reading and answering chats by hand |

The Compose file also starts n8n, which BakeDesk does not use.

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop) and create `infra/.env` with `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, the Chatwoot settings, `WAHA_API_KEY` and `SERVICE_API_KEY`.
2. Run `docker compose up -d` inside `infra`.
3. Open WAHA and scan the QR code with the bakery's phone.
4. In `server/.env` set the WhatsApp settings listed above, then start the server on port 5000.

**How the bot works:** Gemini reads the message and picks out the cake, weight, time and address. Fixed rules write the reply, and code calculates the price. Orders stay drafts until the owner approves them.

**Use a spare SIM, never your personal WhatsApp number.** WAHA is an unofficial connector, and WhatsApp can ban numbers that use it.

`docs/test-messages.csv` holds 20 sample customer messages for testing.

## Deploying online (optional)

BakeDesk is demonstrated running on a local computer, and that is the supported way to run it (see [Run it on your own computer](#run-it-on-your-own-computer)). The steps below are for anyone who wants to host it.

Because the three tiers are separate, each goes to its own free host.

1. **Database:** MongoDB Atlas (already used above). Allow the host's IP addresses in Network Access.
2. **Backend on [Render](https://render.com):** New Web Service from this repo. Root directory `server`, build command `npm install`, start command `npm start`. Add all the server settings under *Environment*. Set `CLIENT_URL` to your Vercel address.
3. **Frontend on [Vercel](https://vercel.com):** Import this repo. Root directory `client`. Add `VITE_API_URL=https://YOUR-RENDER-ADDRESS/api` and `VITE_USE_MOCK=false`. `client/vercel.json` already makes page refreshes work.
4. Run `node seed.js` once against the live database, then log in.

Render's free tier sleeps when idle, so the first request after a break can take about a minute.

A hosted API cannot reach WAHA on your own computer. For WhatsApp to work online, host WAHA on a server too and set `WAHA_URL`. Otherwise keep `BOT_ENABLED=false`.

## Project status

**Working**

- Login, roles, and every screen connected to the real backend
- Orders with status rules and a tested price calculator
- Baking plan with capacity and shopping list
- Menu and stock management
- Approvals, payments, and payment reminders (with tests)
- WhatsApp order drafting, bot replies and sending reminders
- Owner Assistant with Gemini and a no-AI fallback

**In progress**

- Scoring the AI against the 20 test messages

## Security notes

- `.env` files hold secrets and are in `.gitignore`. **Never commit them**, and never paste keys into chats or screenshots.
- This repository is public. If a key is ever exposed, treat it as stolen: create a new one and delete the old one.
- Change `JWT_SECRET` and the demo owner password before anyone else uses a deployed copy.
- Rate limiting slows down password guessing (50 login attempts per 15 minutes) and request floods.
- Only the owner can confirm, cancel, take payments, send reminders, use the Assistant or manage staff.
- The Owner and Baker tabs on the login page are a convenience. The server decides each account's role and checks it on every request.
- Incoming WhatsApp message text is sent to Gemini to draft orders.

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| `npm` blocked in PowerShell | Use `npm.cmd`, or run the terminal as `cmd`. |
| Server says `uri ... undefined` | `server/.env` is missing or in the wrong folder. It must sit next to `server.js`. |
| `IP isn't whitelisted` | Add your IP (or `0.0.0.0/0` for testing) in Atlas **Network Access**. |
| Login says **"This is a baker account"** (or owner) | You picked the wrong tab. Choose the tab that matches the account. |
| Page says **Login failed** | Server is not running, or the password is wrong. Open the browser's Network tab (F12) and read the response. A 500 usually means `JWT_SECRET` is missing. |
| Browser shows a CORS error | `CLIENT_URL` in `server/.env` must match the website address exactly, with no trailing slash. |
| Website shows sample data | `client/.env` has `VITE_USE_MOCK=true`, or you did not restart the client after editing it. |
| Assistant answers look plain ("Unpaid orders: - ...") | No `GEMINI_API_KEY`, or Gemini was busy (503) or slow. The fallback answers are still correct. |
| `.env` changes not picked up | Stop and restart the server or client. |
| `git push` rejected | Run `git pull` first, then push again. |

---

## Team

| Name | Role |
|---|---|
| **Minahil Shahid** | Frontend (React), reminders, Messages and Assistant features, test messages, documentation |
| **Eman Fatima** | Backend (Express, MongoDB), authentication, orders and planning, Docker, n8n and AI integration |
