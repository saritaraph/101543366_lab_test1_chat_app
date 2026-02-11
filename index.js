const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const authRoutes = require("./routes/AuthRoutes");
const chatRoutes = require("./routes/ChatRoutes");

const GroupMessage = require("./models/GroupMessage");
const PrivateMessage = require("./models/PrivateMessage");

const SERVER_PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true,
  })
);

// Serve static frontend files
app.use(express.static("public"));
app.use("/view", express.static("view"));

// Routes
app.use("/api", authRoutes);
app.use("/api", chatRoutes);

// Mongo Connection
const DB_NAME = "db_comp3133_chat";
const DB_USER_NAME = "sarayohannes94_db_user";
const DB_PASSWORD = "SUKvsGpXoMlzrGNU";
const HOST = "comp3123.ycclgwi.mongodb.net";
const DB_CONNECTION = `mongodb+srv://${DB_USER_NAME}:${DB_PASSWORD}@${HOST}/${DB_NAME}?retryWrites=true&w=majority&appName=comp3133`;

async function connectToMongoDB(connectionString = DB_CONNECTION) {
  await mongoose.connect(connectionString);
}

// Create server + socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// username to socket.id (for private messages)
const onlineUsers = new Map();

// room to Set(usernames)
const roomUsers = new Map();

function emitRoomUsers(room) {
  const users = Array.from(roomUsers.get(room) || []);
  io.to(room).emit("room_users", { room, users });
}

// Socket.io
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.onAny((event, ...args) => {
    console.log("EVENT:", event, args);
  });

  // Join room
  socket.on("join_room", (data) => {
    const room = (data.room || "").toLowerCase().trim();
    const username = (data.username || "").toLowerCase().trim();
    if (!room || !username) return;

    // if user was in a previous room, remove them first
    const prevRoom = socket.data.room;
    if (prevRoom) {
      socket.leave(prevRoom);

      const prevSet = roomUsers.get(prevRoom);
      if (prevSet) {
        prevSet.delete(socket.data.username);
        if (prevSet.size === 0) roomUsers.delete(prevRoom);
      }

      socket.to(prevRoom).emit("system_message", {
        room: prevRoom,
        message: `${socket.data.username} left the room`,
      });

      emitRoomUsers(prevRoom);
    }

    // join new room
    socket.join(room);

    socket.data.username = username;
    socket.data.room = room;

    // track online for private messages
    onlineUsers.set(username, socket.id);

    // track users in room
    if (!roomUsers.has(room)) roomUsers.set(room, new Set());
    roomUsers.get(room).add(username);

    socket.to(room).emit("system_message", {
      room,
      message: `${username} joined the room`,
    });

    // send updated list to everyone in room
    emitRoomUsers(room);
  });

  // Leave room
  socket.on("leave_room", () => {
    const room = socket.data.room;
    const username = socket.data.username;
    if (!room || !username) return;

    socket.leave(room);

    const set = roomUsers.get(room);
    if (set) {
      set.delete(username);
      if (set.size === 0) roomUsers.delete(room);
    }

    socket.to(room).emit("system_message", {
      room,
      message: `${username} left the room`,
    });

    emitRoomUsers(room);

    socket.data.room = null;
  });

  // Typing indicator
  socket.on("typing", () => {
    const room = socket.data.room;
    if (room) {
      socket.to(room).emit("typing", { username: socket.data.username });
    }
  });

  socket.on("stop_typing", () => {
    const room = socket.data.room;
    if (room) {
      socket.to(room).emit("stop_typing", { username: socket.data.username });
    }
  });

  // Group message
  socket.on("send_group_message", async (data) => {
    try {
      const room = socket.data.room;
      const from_user = socket.data.username;
      const message = (data.message || "").trim();

      if (!room || !from_user || !message) return;

      const msgDoc = new GroupMessage({ from_user, room, message });
      await msgDoc.save();

      io.to(room).emit("group_message", {
        from_user,
        room,
        message: msgDoc.message,
        date_sent: msgDoc.date_sent,
      });
    } catch (err) {
      socket.emit("error_message", { message: err.message });
    }
  });

  // Private message
  socket.on("send_private_message", async (data) => {
    try {
      const from_user = socket.data.username;
      const to_user = (data.to_user || "").toLowerCase().trim();
      const message = (data.message || "").trim();

      if (!from_user || !to_user || !message) return;

      const msgDoc = new PrivateMessage({ from_user, to_user, message });
      await msgDoc.save();

      const payload = {
        from_user,
        to_user,
        message: msgDoc.message,
        date_sent: msgDoc.date_sent,
      };

      socket.emit("private_message", payload);

      const receiverSocketId = onlineUsers.get(to_user);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("private_message", payload);
      }
    } catch (err) {
      socket.emit("error_message", { message: err.message });
    }
  });

  socket.on("disconnect", () => {
    const username = socket.data.username;
    const room = socket.data.room;

    if (username) onlineUsers.delete(username);

    if (room && username) {
      const set = roomUsers.get(room);
      if (set) {
        set.delete(username);
        if (set.size === 0) roomUsers.delete(room);
      }
      emitRoomUsers(room);
    }

    console.log("User disconnected:", socket.id);
  });
});

server.listen(SERVER_PORT, () => {
  console.log("Server is running...");
  try {
    connectToMongoDB(DB_CONNECTION);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
  }
});
