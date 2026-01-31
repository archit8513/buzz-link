export interface MessageType {
  chatId: string
  time: string
  date: string
  id: string
  message: string
  receiverId: string
  senderId: string
}

export interface sendMessageType {
  receiverUuid: string
  message: string
}

export interface SendSocketIoMessageType {
  receiverId: string
  message: string
  senderId: string
}
