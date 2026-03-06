const { io } = require("socket.io-client")

const socket = io("http://localhost:5000")
socket.on("connect", () => {
  console.log("Connected to server:", socket.id)
  socket.emit("register_user", "user123")
  setTimeout(() => {
    socket.emit("send_message", {
      senderId: "user123",
      receiverId: "user456",
      message: "Hello yooooooooo!"
    })
  }, 2000)
  socket.on("receive_message", (data) => {
    console.log("Received message:", data)
  })
})