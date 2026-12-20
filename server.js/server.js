// ====================================== // WORLD-DOMINION REMASTERED // Main Server // ======================================

const express = require("express"); const http = require("http"); const path = require("path"); const cors = require("cors"); const { Server } = require("socket.io");

const app = express(); const server = http.createServer(app);

const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });

app.use(cors()); app.use(express.json({ limit: "5mb" })); app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => { res.json({ success: true, game: "WORLD-DOMINION", status: "online", version: "1.0.0" }); });

app.get("/", (req, res) => { res.sendFile(path.join(__dirname, "public", "index.html")); });

io.on("connection", (socket) => { console.log("Player connected:", socket.id);

socket.on("disconnect", () => { console.log("Player disconnected:", socket.id); }); 

});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => { console.log(WORLD-DOMINION running on port ${PORT}); });

