const db = require("../db");
const bcrypt = require("bcrypt");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.register = async (req, res) => {
    const { username, email, password } = req.body ?? {};

    if (
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({ error: "Username, email, and password are required" });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (cleanUsername.length < 3 || cleanUsername.length > 50) {
        return res.status(400).json({ error: "Username must be 3 to 50 characters" });
    }

    if (cleanEmail.length > 100 || !EMAIL_PATTERN.test(cleanEmail)) {
        return res.status(400).json({ error: "Please enter a valid email address" });
    }

    if (password.length < 8 || password.length > 72) {
        return res.status(400).json({ error: "Password must be 8 to 72 characters" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
        [cleanUsername, cleanEmail, hashedPassword],
        (err) => {
            if (err) {
                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({ error: "That username or email is already in use" });
                }
                console.error("Registration failed:", err);
                return res.status(500).json({ error: "Could not create account" });
            }

            res.status(201).json({ message: "User registered" });
        }
    );
};


exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {
            if (err) return res.status(500).json({ error: err.message });

            if (results.length === 0) {
                return res.status(401).json({ error: "Invalid credentials" });
            }

            const user = results[0];

            const match = await bcrypt.compare(password, user.password_hash);

            if (!match) {
                return res.status(401).json({ error: "Invalid credentials" });
            }

            
            req.session.userId = user.id;

            res.json({
                message: "Login successful",
                user: { id: user.id, username: user.username, email: user.email }
            });
        }
    );
};

exports.me = (req, res) => {
    db.query(
        "SELECT id, username, email FROM users WHERE id = ?",
        [req.session.userId],
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });

            if (results.length === 0) {
                return req.session.destroy(() => {
                    res.status(401).json({ error: "Unauthorized" });
                });
            }

            res.json({ user: results[0] });
        }
    );
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.json({ message: "Logged out" });
    });
};