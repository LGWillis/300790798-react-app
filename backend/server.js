require("dotenv").config();

if (!process.env.SESSION_SECRET) {
    console.error("SESSION_SECRET is not set. Add it to your environment before starting the server.");
    process.exit(1);
}

if (isProduction) {
    app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS) || 1);
}

const express = require("express");
const session = require("express-session");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

require("./db");

const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");

const isProduction = process.env.NODE_ENV === "production";
const PORT = process.env.PORT || 3000;

const app = express();

// Behind a hosting platform's proxy, trust one hop so that secure cookies
// and client IP addresses work correctly
if (isProduction) {
    app.set("trust proxy", 1);
}

app.use(cors({
    origin: (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
        .split(",")
        .map((origin) => origin.trim()),
    credentials: true
}));

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: process.env.COOKIE_SAMESITE || "lax",
        maxAge: 1000 * 60 * 60 * 2 // 2 hours
    }
}));

// Slow down password guessing: only failed logins count toward the limit
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many login attempts. Please try again later." }
});

// Slow down automated account creation
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many sign-up attempts. Please try again later." }
});

app.post("/auth/login", loginLimiter);
app.post("/auth/register", registerLimiter);

app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);

app.get("/", (req, res) => {
    res.json({ message: "API is running" });
});

// TEMPORARY: remove after checking the client IP
app.get("/debug-ip", (req, res) => {
    res.json({ ip: req.ip, forwardedFor: req.headers["x-forwarded-for"] });
});

app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));