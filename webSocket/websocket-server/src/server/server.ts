import http, { IncomingMessage } from "http"
import url from "url"
import { RawData, WebSocket, WebSocketServer } from "ws"
import { PORT } from "../constant/general"
import { storeChat } from "../dbhandler/DbHandler"
import {
  ConnectionsType,
  GenericObject,
  MessageType,
} from "../types/serverType"
import { getChatId } from "../utils/Chat"
import { formateDateLocal, formateTimeLocal } from "../utils/Date"

const connections: ConnectionsType = {}
const user: GenericObject = {}

const server = http.createServer()
const wsServer = new WebSocketServer({
  server,
})

const handleMessage = async (message: RawData, connectionUuid: string) => {
  let messageData
  try {
    messageData = await JSON.parse(message.toString())
    if (!messageData.message || !messageData.receiverUuid) {
      console.error("Invalid message data:", messageData)
      return
    }
  } catch (error) {
    console.error("Failed To Parse Message: ", error)
  }

  const chatMessage: MessageType = {
    chatId: getChatId(connectionUuid, messageData.receiverUuid),
    time: formateTimeLocal(new Date()),
    date: formateDateLocal(new Date()),
    id: "",
    message: messageData.message,
    receiverId: messageData.receiverUuid,
    senderId: connectionUuid,
  }
  try {
    await storeChat(chatMessage)
    connections[messageData.receiverUuid]?.send(JSON.stringify(chatMessage))
  } catch (error) {
    console.error("Error While Storing And Sending Messages :", error)
  }
}

const handleClose = (connectionUuid: string) => {
  delete connections[connectionUuid]
  delete user[connectionUuid]
}

// const broadcastAvailableUser = () => {
//   Object.keys(connections).map((connUuid) => {
//     const serverBroadcast: MessageType = {
//       senderId: "server",
//       receiverId: connUuid,
//       messageData: {
//         dateTime: formateDateTime(new Date()),
//         messageText: "",
//       },
//       isUsersDetails: true,
//       users: {
//         you: {
//           uuid: connUuid,
//           username: user[connUuid].username,
//         },
//         availableUsers: Object.keys(user).map((key) => ({
//           uuid: key,
//           username: user[key].username,
//         })),
//       },
//     }
//     connections[connUuid]?.send(JSON.stringify(serverBroadcast))
//   })
// }

const onConnection = (connection: WebSocket, request: IncomingMessage) => {
  if (request.url) {
    const { username, userUuid } = url.parse(request.url, true).query

    const connectionUuid: string = userUuid as string

    if (username && connectionUuid) {
      connections[connectionUuid] = connection

      user[connectionUuid] = {
        username: username,
      }

      connection.on("message", (message) =>
        handleMessage(message, connectionUuid)
      )
      connection.on("close", () => handleClose(connectionUuid))
    } else {
      connection.close()
    }
  }
}

wsServer.on("connection", onConnection)

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`)
})
