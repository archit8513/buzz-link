"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const url_1 = __importDefault(require("url"));
const ws_1 = require("ws");
const general_1 = require("../constant/general");
const DbHandler_1 = require("../dbhandler/DbHandler");
const Chat_1 = require("../utils/Chat");
const Date_1 = require("../utils/Date");
const connections = {};
const user = {};
const server = http_1.default.createServer();
const wsServer = new ws_1.WebSocketServer({
    server,
});
const handleMessage = async (message, connectionUuid) => {
    const messageData = await JSON.parse(message.toString());
    const chatMessage = {
        chatId: (0, Chat_1.getChatId)(connectionUuid, messageData.receiverUuid),
        time: (0, Date_1.formateTimeLocal)(new Date()),
        date: (0, Date_1.formateDateLocal)(new Date()),
        id: "",
        message: messageData.message,
        receiverId: messageData.receiverUuid,
        senderId: connectionUuid,
    };
    await (0, DbHandler_1.storeChat)(chatMessage);
    connections[messageData.receiverUuid]?.send(JSON.stringify(chatMessage));
};
const handleClose = (connectionUuid) => {
    console.log("remove ", connectionUuid);
    delete connections[connectionUuid];
    delete user[connectionUuid];
};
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
const onConnection = (connection, request) => {
    if (request.url) {
        const { username, userUuid } = url_1.default.parse(request.url, true).query;
        const connectionUuid = userUuid;
        if (username && connectionUuid) {
            connections[connectionUuid] = connection;
            user[connectionUuid] = {
                username: username,
            };
            connection.on("message", (message) => handleMessage(message, connectionUuid));
            connection.on("close", () => handleClose(connectionUuid));
        }
    }
};
wsServer.on("connection", onConnection);
server.listen(general_1.PORT, () => {
    console.log(`Server is listening on port ${general_1.PORT}`);
});
