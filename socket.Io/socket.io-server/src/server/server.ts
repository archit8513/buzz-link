import { Socket, Server } from "socket.io"
import { FrontEnd_Origin, PORT } from "../constant/general"

import http from "http"

import { storeChat } from "../dbhandler/DbHandler"
import { getChatId } from "../utils/Chat"
import { formateDateLocal, formateTimeLocal } from "../utils/Date"
const server = http.createServer()

const io = new Server(server, {
  cors: {
    origin: FrontEnd_Origin,
  },
})

io.on("connection", (Socket: Socket) => {
  Socket.on("sendMessage", (data) => {
    const chatMessage = {
      id: "",
      chatId: getChatId(data.senderId, data.receiverId),
      time: formateTimeLocal(new Date()),
      date: formateDateLocal(new Date()),
      message: data.message,
      receiverId: data.receiverId,
      senderId: data.senderId,
    }
    const id = storeChat(chatMessage)

    Socket.to(getChatId(data.senderId, data.receiverId)).emit("getMessages", {
      ...chatMessage,
      id: id,
    })
  })

  Socket.on("joinChat", (data) => {
    Socket.join(data.room)
  })
})

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`)
})
