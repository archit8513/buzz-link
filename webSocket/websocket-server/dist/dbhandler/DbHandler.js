"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storeChat = void 0;
const general_1 = require("../constant/general");
const storeChat = async (payload) => {
    delete payload.id;
    const res = await fetch(`${general_1.API_URL}/chats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const resData = await res.json();
    if (resData.length > 0) {
        return resData.id;
    }
    else {
        return;
    }
};
exports.storeChat = storeChat;
