const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { initializeSocket } = require("./socket/socketServer");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const ServerURL = process.env.BACKEND_URL || `http://localhost:${PORT}`;

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO with Redis adapter
initializeSocket(httpServer);

BigInt.prototype.toJSON = function () {
  return this.toString();
};

// Allow all origins
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

// Routes
const routes = require("./routes");
app.use("/api", routes);

app.get("/", (req, res) => {
    res.send("Hello, World! Your Node.js + Express server is running 🚀");
});

httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running at ${ServerURL}`);
    console.log(`🔌 Socket.IO server ready`);
});
