const express = require("express"); const http = require("http"); const path = require("path"); const cors = require("cors"); const session = require("express-session"); const PgSession = require("connect-pg-simple")(session); const { Server } = require("socket.io"); const { pool, initDatabase } = require("./db"); const authRoutes = require("./auth");

const app = express(); const server = http.createServer(app);

const io = new Server(server);

app.set("trust proxy", 1);

app.use(cors({ origin: process.env.CLIENT_URL || true, credentials: true }));

app.use(express.json({ limit: "5mb" })); app.use(express.urlencoded({ extended: true }));

app.use(session({ store: new PgSession({ pool, tableName: "user_sessions", createTableIfMissing: true }), name: "wd_session", secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 } }));

app.use("/api/auth", authRoutes);

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => { res.json({ success: true, game: "WORLD-DOMINION", status: "online", version: "1.0.0" }); });

app.get("/", (req, res) => { res.sendFile(path.join(__dirname, "public", "index.html")); });

io.on("connection", (socket) => { console.log("[SOCKET] Player connected:", socket.id);

socket.on("disconnect", () => { console.log("[SOCKET] Player disconnected:", socket.id); }); 

});

const PORT = process.env.PORT || 3000;

async function startServer() { try { if (!process.env.SESSION_SECRET) { throw new Error("SESSION_SECRET is missing"); }

await initDatabase(); server.listen(PORT, "0.0.0.0", () => { console.log(`[WORLD-DOMINION] Running on port ${PORT}`); }); } catch (error) { console.error("[SERVER START ERROR]", error); process.exit(1); } 

}

startServer();

