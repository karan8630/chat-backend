const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const Message = require("./models/Message");
const messageRoutes = require("./routes/messageRoutes");
const jwt = require("jsonwebtoken");

connectDB();
const onlineUsers = {};
const app = express();
const server = http.createServer(app);
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.get("/", (req, res) => {
  res.send("Server is running on port 5000 djh");
});
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});
io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error("Authentication error"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.user = decoded;

    next();
  } catch (err) {
    next(new Error("Invalid token"));
  }
});
io.on("connection", (socket) => {
  console.log("New client connected:", socket.user.id);
  socket.on("register_user", (userId) => {
    onlineUsers[userId] = socket.id;
    console.log("Online users:", onlineUsers);
  });
  socket.on("send_message", async (data) => {
    const { senderId, receiverId, message } = data;
    console.log("Message from:", senderId);
    console.log("Message to:", receiverId);

    try {
      // save message to database
      const newMessage = await Message.create({
        senderId,
        receiverId,
        message,
      });

      const receiverSocket = onlineUsers[receiverId];
      console.log("Receiver socket:", receiverSocket);

      if (receiverSocket) {
        io.to(receiverSocket).emit("receive_message", newMessage);
      }
    } catch (error) {
      console.log("Message saving error:", error);
    }
  });
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    for (const userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
        break;
      }
    }
    console.log("Online users after disconnect:", onlineUsers);
  });
});
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
