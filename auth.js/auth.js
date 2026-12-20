const express = require("express"); const bcrypt = require("bcryptjs"); const { pool } = require("./db");

const router = express.Router();

// REGISTER router.post("/register", async (req, res) => { try { const { username, email, password } = req.body;

if (!username || !email || !password) { return res.status(400).json({ success: false, message: "All fields are required." }); } if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) { return res.status(400).json({ success: false, message: "Invalid username." }); } if (password.length < 8) { return res.status(400).json({ success: false, message: "Password must be at least 8 characters." }); } const existing = await pool.query( "SELECT id FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2)", [username, email] ); if (existing.rows.length > 0) { return res.status(409).json({ success: false, message: "Username or email already exists." }); } const passwordHash = await bcrypt.hash(password, 12); const result = await pool.query( `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, sus, created_at`, [username, email.toLowerCase(), passwordHash] ); req.session.userId = result.rows[0].id; res.status(201).json({ success: true, message: "Account created successfully.", user: result.rows[0] }); } catch (error) { console.error("[REGISTER]", error); res.status(500).json({ success: false, message: "Registration failed." }); } 

});

// LOGIN router.post("/login", async (req, res) => { try { const { username, password } = req.body;

if (!username || !password) { return res.status(400).json({ success: false, message: "Username and password are required." }); } const result = await pool.query( `SELECT id, username, email, password_hash, sus FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)`, [username] ); if (result.rows.length === 0) { return res.status(401).json({ success: false, message: "Invalid login details." }); } const user = result.rows[0]; const valid = await bcrypt.compare(password, user.password_hash); if (!valid) { return res.status(401).json({ success: false, message: "Invalid login details." }); } req.session.userId = user.id; res.json({ success: true, message: "Login successful.", user: { id: user.id, username: user.username, email: user.email, sus: user.sus } }); } catch (error) { console.error("[LOGIN]", error); res.status(500).json({ success: false, message: "Login failed." }); } 

});

// CURRENT USER router.get("/me", async (req, res) => { try { if (!req.session.userId) { return res.status(401).json({ success: false, message: "Not logged in." }); }

const result = await pool.query( `SELECT id, username, email, sus, created_at FROM users WHERE id = $1`, [req.session.userId] ); if (!result.rows.length) { return res.status(401).json({ success: false, message: "Account not found." }); } res.json({ success: true, user: result.rows[0] }); } catch (error) { res.status(500).json({ success: false, message: "Could not load account." }); } 

});

// LOGOUT router.post("/logout", (req, res) => { req.session.destroy(() => { res.json({ success: true, message: "Logged out." }); }); });

module.exports = router;

