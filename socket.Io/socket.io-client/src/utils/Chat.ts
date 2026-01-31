export const getChatId = (senderId: string, receiverId: string) => {
  let chatId = `${receiverId}_${senderId}`
  if (senderId > receiverId) {
    chatId = `${senderId}_${receiverId}`
  }

  return chatId
}
