"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const general_1 = require("../constant/general");
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const DbHandler_1 = require("../dbhandler/DbHandler");
const Chat_1 = require("../utils/Chat");
const Date_1 = require("../utils/Date");
const server = http_1.default.createServer();
const io = new socket_io_1.Server(server, {
    cors: {
        origin: general_1.FrontEnd_Origin,
    },
});
io.on("connection", (Socket) => {
    Socket.on("sendMessage", (data) => {
        const chatMessage = {
            id: "",
            chatId: (0, Chat_1.getChatId)(data.senderId, data.receiverId),
            time: (0, Date_1.formateTimeLocal)(new Date()),
            date: (0, Date_1.formateDateLocal)(new Date()),
            message: data.message,
            receiverId: data.receiverId,
            senderId: data.senderId,
        };
        const id = (0, DbHandler_1.storeChat)(chatMessage);
        Socket.to((0, Chat_1.getChatId)(data.senderId, data.receiverId)).emit("getMessages", {
            ...chatMessage,
            id: id,
        });
    });
    Socket.on("joinChat", (data) => {
        Socket.join(data.room);
    });
});
server.listen(general_1.PORT, () => {
    console.log(`Server is listening on port ${general_1.PORT}`);
});
