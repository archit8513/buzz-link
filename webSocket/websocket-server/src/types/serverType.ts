import { WebSocket } from "ws"
export interface GenericObject {
  [key: string]: any
}

export interface ConnectionsType {
  [key: string]: WebSocket | null
}

export interface MessageType {
  chatId: string
  time: string
  date: string
  id: string
  message: string
  receiverId: string
  senderId: string
}
