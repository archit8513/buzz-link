"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChatId = void 0;
const getChatId = (senderId, receiverId) => {
    let chatId = `${receiverId}_${senderId}`;
    if (senderId > receiverId) {
        chatId = `${senderId}_${receiverId}`;
    }
    return chatId;
};
exports.getChatId = getChatId;
