# Luke's Cookies

A full-stack web application for browsing and ordering cookies from Luke's Cookies, a small cookie business serving the Rio Grande area. Visitors can browse the lineup and build a cart without an account. To place an order they create an account or log in, and then they can review and cancel their past orders.

**Live site:** https://300790798-react-app.vercel.app/

The original proposal is kept unchanged in [`PROJECT_PLAN.md`](PROJECT_PLAN.md). Differences between the plan and the finished application are listed later here.

## The Problem and the User

Rio Grande residents have no way to view and buy the cookies online. The primary user is someone in the Rio Grande area who wants to shop for cookies from their phone or laptop, choose several varieties, and place an order.

## Features

- Browse the cookie lineup, descriptions, and prices, and open a detail page for each cookie
- Add and remove cookies in a cart that is kept while moving between pages
- Create an account, log in, and log out
- Place an order (login required); the server calculates the total from its own prices
- View past orders and the items in each one
- Cancel a placed order
- Helpful messages for invalid input, failed requests, unknown URLs, and unauthorized access
- Responsive layout for phones, tablets, and desktops

## Technology

### Local Development
* **Runtime & Server:** Node.js (`express`, `express-session`, `cors`, `express-rate-limit`, `dotenv`)
* **Frontend:** React / Vite (`npm run dev` locally)
* **Database:** MySQL (`mysql2`) — local MySQL instance or TiDB Cloud (`DB_SSL=true`)
* **Configuration:** Local `.env` files for environment variables

### Hosting & Production
* **Frontend Hosting:** Vercel (SPA rewrites configured via `vercel.json`)
* **Backend Hosting:** Render (Node.js web service with proxy trust enabled)
* **Cloud Database:** TiDB Cloud (`mysql2` over TLS/SSL with `DB_SSL=true`)
* **Session & Auth:** `express-session` with cross-site cookie settings (`SameSite=None`, `Secure`) and `FRONTEND_ORIGIN` CORS allowlist

## Evaluating the Application

No test account is needed. Anyone can create one, and no email is verified or sent.

1. Open the site, browse the **Cookie Menu**, and add a few cookies.
2. Open **My Order** and click **Proceed to Checkout**. Because you are logged out, you are redirected to the login page.
3. Choose **Create an account**, sign up, and you are logged in automatically and returned to checkout with your cart intact.
4. Click **Place Order** and note the confirmation. Open **My Orders** to see it, and try **Cancel Order** on its details page.
5. To see authorization at work, sign up a second account in a private browser window, then open the first account's order URL (for example `/my-orders/12`). The second account sees an **Access Denied** page.
6. Log out and open `/checkout` directly. You are sent to the login page.


## Running Locally

Requirements: Node.js and MySQL.

### 1. Database

Create an empty database and load the schema. The script creates the tables and seeds the five cookies.

```bash
mysql -u root -p -e "CREATE DATABASE lukes_cookies"
mysql -u root -p lukes_cookies < backend/schema.sql
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run dev
```

The API runs at `http://localhost:3000`. Use `npm start` to run without auto-restart.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The site runs at `http://localhost:5173`. Use `npm run build` to create a production build in `frontend/dist`.

### Configuration

Backend (`backend/.env`):

| Variable          | Required | Purpose |
|-------------------|----------|---------|
| `SESSION_SECRET`  | Yes      | Secret used to sign session cookies. Use a long random value |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Yes | Database credentials |
| `DB_HOST`, `DB_PORT` | No    | Database location (defaults `127.0.0.1` and `3306`) |
| `DB_SSL`          | No       | Set to `true` for databases that require an encrypted connection |
| `FRONTEND_ORIGIN` | No       | Allowed frontend origin(s), comma-separated (default `http://localhost:5173`) |
| `NODE_ENV`        | No       | `production` turns on secure cookies and proxy trust |
| `COOKIE_SAMESITE` | No       | `lax` (default), or `none` if the frontend and backend are on different sites |
| `PORT`            | No       | Server port (default `3000`) |

Frontend (`frontend/.env`):

| Variable       | Purpose |
|----------------|---------|
| `VITE_API_URL` | Base URL of the API (for example `http://localhost:3000`) |

## Routes (Frontend)

| URL              | View            | Access        | Purpose |
|------------------|-----------------|---------------|---------|
| `/`              | Home            | Public        | About Luke and the current cookie lineup |
| `/cookies`       | Cookie Menu     | Public        | Flavors, descriptions, prices, and cart controls |
| `/cookies/:id`   | Cookie Details  | Public        | One cookie, with quantity controls |
| `/order`         | My Order (cart) | Public        | Cart contents, total count, and total price |
| `/register`      | Sign Up         | Public        | Create an account |
| `/login`         | Log In          | Public        | Log in |
| `/checkout`      | Checkout        | **Logged in** | Review the cart and place the order |
| `/my-orders`     | My Orders       | **Logged in** | The current user's past orders |
| `/my-orders/:id` | Order Details   | **Logged in** | One past order, with a cancel action |
| `*`              | Not Found       | Public        | Message and links for any unmatched URL |

The three logged-in routes share one `RequireAuth` layout route. A logged-out visitor is redirected to `/login` and returned to the page they wanted after logging in. An unknown cookie or order id shows a not-found message, and another user's order shows an access-denied page.

## API Endpoints

Base URL: `http://localhost:3000`. Requests and responses are JSON, and errors look like `{ "error": "message" }`. Unknown paths return `404 { "error": "Not found" }`.

| Method  | Path                | Access               | Success | Errors |
|---------|---------------------|----------------------|---------|--------|
| `POST`  | `/auth/register`    | Public               | `201`   | `400` invalid input, `409` username or email in use, `429` too many attempts |
| `POST`  | `/auth/login`       | Public               | `200` with user and session cookie | `400` missing fields, `401` invalid credentials, `429` too many failed attempts |
| `POST`  | `/auth/logout`      | Public               | `200`   | none |
| `GET`   | `/auth/me`          | **Protected**        | `200` with the current user | `401` |
| `POST`  | `/orders`           | **Protected**        | `201` with the saved order | `400` invalid items, `401` |
| `GET`   | `/orders`           | **Protected**        | `200` with the user's orders | `401` |
| `GET`   | `/orders/:id`       | **Protected, owner** | `200` with the order and its items | `401`, `403` not your order, `404` |
| `PATCH` | `/orders/:id`       | **Protected, owner** | `200` after cancelling | `400`, `401`, `403`, `404`, `409` already cancelled |
| `GET`   | `/`                 | Public               | `200` status message | none |

### Login

`POST /auth/login` with `{ "email": "...", "password": "..." }`.

| Case                            | Status | Body |
|---------------------------------|--------|------|
| Valid credentials               | `200`  | `{ "message": "Login successful", "user": { "id", "username", "email" } }` plus a session cookie |
| Wrong password or unknown email | `401`  | `{ "error": "Invalid credentials" }` |
| Missing email or password       | `400`  | `{ "error": "Email and password are required" }` |

### Placing an order

`POST /orders` accepts only `{ "items": [{ "cookieId": 1, "quantity": 2 }] }`. Quantities must be whole numbers from 1 to 12, and each cookie may appear once. The server looks up prices itself, calculates the total, and records the order for the logged-in user. A price sent by the client is ignored.

## Authentication and Security

### How authentication works

1. The login form sends the email and password to `POST /auth/login`.
2. The server checks the password against a bcrypt hash. On success it stores the user's id in a server-side session and responds with a `connect.sid` session cookie.
3. The cookie is `HttpOnly`, so JavaScript on the page cannot read it, and it expires after two hours. In production it is also marked `Secure`. The browser sends it automatically with later requests because every `fetch` in `frontend/src/api.js` uses `credentials: 'include'`.
4. The backend's `requireAuth` middleware rejects protected requests that have no valid session with `401`. Order routes also check ownership and return `403` when the order belongs to someone else.
5. The backend allows CORS only for the configured frontend origin, with credentials enabled.

The frontend never stores a password or token. It keeps only a non-sensitive `currentUser` object (id, username, email) in React state, restores it on page load with `GET /auth/me`, and saves nothing to `localStorage`.

### Protections in the backend

- Passwords are stored only as bcrypt hashes, and registration enforces a password length of 8 to 72 characters, a valid email, and unique usernames and emails (also enforced by database constraints).
- Login and sign-up are rate limited per client address to slow password guessing and automated account creation.
- Order totals are calculated on the server from its own prices, and the user comes from the session, never from the request body.
- Unexpected errors are logged on the server and returned to the browser as a generic message.

### The frontend is not the security boundary

Redirecting a logged-out visitor away from `/checkout` improves the interface, but anyone can alter frontend code or send requests directly. Every protected rule is enforced again by the backend.

### What must never be committed

- Database passwords or connection details
- `SESSION_SECRET` or any other server secret
- Real `.env` files (only `.env.example` files with placeholder values are committed)
- Private API keys or tokens
- Real user passwords, including test account passwords
- Session cookie values, or screenshots that show them

Environment variables in a Vite app are compiled into the JavaScript every visitor downloads, so the frontend `.env` holds only `VITE_API_URL`, which is public. All secrets stay in the backend's environment.

## Changes from the Project Plan

`PROJECT_PLAN.md` is unchanged. Compared with it, the finished application:

- **Includes orders and order history,** which the plan's user flow describes but its MVP section left for later. The plan's route list names only `/my-orders/:id`, and the app adds a `/my-orders` list so users can reach their orders.
- **Adds cancelling an order** (an `orders.status` column and `PATCH /orders/:id`), so the application supports updating data and not only creating and reading it.
- **Adds an Access Denied page** and a not-found message for unknown order ids.
- **Adds rate limiting** on login and sign-up, since the deployed site accepts open registration.
- **Implemented account registration** as the plan's milestone describes.
- **Does not include the plan's stretch goals:** payment entry and customer cookie recommendations.
- **Removed the unused recipe code** carried over from an earlier project, to match the plan's data model.

## Known Limitations

- Sessions are stored in the server's memory, so restarting the backend logs everyone out. The interface handles this by redirecting to login and keeping the cart.
- The cart lives in browser memory and is cleared by a page refresh.
- Cookie names and prices appear in both `frontend/src/cookies.js` and the `cookies` table. The server is the authority on prices, and the order confirmation shows the server's totals.
- There is no payment processing, email verification, or password reset.

## Testing

The test plan and results are in [`TESTING.md`](TESTING.md).