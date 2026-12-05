
import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
    "http://localhost:3000",
    process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
   origin: (origin, callback) => {
    if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/ai-chatbot-[a-z0-9-]*pmsm901-6987\.vercel\.app$/.test(origin)
    ) {
        callback(null, true);
    } else {
        callback(new Error("Not allowed by CORS"));
    }
},
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

const io = new Server(server, {
    cors: corsOptions
});

app.set("io", io);

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join-conversation", (conversationId) => {
        socket.join(conversationId);
        console.log("Joined conversation:", conversationId);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is Running Successfully!");
});

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/conversations", conversationRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO server initialized successfully");
        });

    } catch (error) {
        console.log("Server startup error:", error.message);
        process.exit(1);
    }
};

startServer();
