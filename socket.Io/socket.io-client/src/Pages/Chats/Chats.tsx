import { Send } from "@mui/icons-material"
import { Alert, Button, TextField } from "@mui/material"
import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
// import useWebSocket, { ReadyState } from "react-use-websocket"
import io from "socket.io-client"
import image from "../../Assets/images/logo512.png"
import { ChatUser, RootState } from "../../Types/User"
import { MessageType, SendSocketIoMessageType } from "../../Types/chat"
import { Loading } from "../../components/Loading"
import { ToasterNotify } from "../../components/Toster"
import { API_URL } from "../../constant/genreal"
import { getChatId } from "../../utils/Chat"
import { formateDateLocal, formateTimeLocal } from "../../utils/Date"
import s from "./Chats.module.scss"
import {
  checkNotificationPermission,
  showNotification,
} from "../../utils/ChatNotification"

const socket = io("http://localhost:8000")

export const Chats = () => {
  const userUuid = useSelector((state: RootState) => state.auth.userUuid)

  const [availableUsers, setAvailableUsers] = useState<ChatUser[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null)
  const [message, setMessage] = useState<string>("")
  const [receivedMessages, setReceivedMessages] = useState<MessageType[]>([])

  useEffect(() => {
    const handleGetMessage = (data: MessageType) => {
      setReceivedMessages((prev) => [
        ...prev,
        {
          chatId: data.chatId,
          time: data.time,
          date: data.date,
          id: data.id,
          message: data.message,
          receiverId: data.receiverId,
          senderId: data.senderId,
        },
      ])

      showNotification(
        availableUsers.find((item) => item.uuid === data.senderId)?.username ??
          "",
        data.message
      )
    }
    socket.on("getMessages", handleGetMessage)
    return () => {
      socket.off("getMessages", handleGetMessage)
    }
  }, [socket, availableUsers])

  useEffect(() => {
    selectedUser &&
      socket.emit("joinChat", {
        room: getChatId(userUuid, selectedUser?.uuid ?? ""),
      })
  }, [selectedUser])

  useEffect(() => {
    checkNotificationPermission()
    fetchChatUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    selectedUser && fetchChats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser])

  const fetchChatUsers = async () => {
    const res = await fetch(`${API_URL}/users`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
    const resData = await res.json()
    if (resData.length > 0 || resData) {
      setAvailableUsers(
        resData.map((item: { id: string; username: string }) => ({
          uuid: item.id,
          username: item.username,
        }))
      )
    } else {
      ToasterNotify({
        errors: [`Something went Wrong.`],
      })
    }
  }

  const fetchChats = async () => {
    if (selectedUser) {
      const res = await fetch(
        `${API_URL}/chats?chatId=${getChatId(selectedUser.uuid, userUuid)}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      )
      const resData = await res.json()
      if (resData.length > 0 || resData) {
        setReceivedMessages(
          resData.map((item: MessageType) => ({
            chatId: item.chatId,
            time: item.time,
            date: item.date,
            id: item.id,
            message: item.message,
            receiverId: item.receiverId,
            senderId: item.senderId,
          }))
        )
      } else {
        ToasterNotify({
          errors: [`Something went Wrong.`],
        })
      }
    }
  }

  const sendMessage = (selectedUser: ChatUser | null) => {
    if (selectedUser && message) {
      const sendMessage: SendSocketIoMessageType = {
        senderId: userUuid,
        receiverId: selectedUser.uuid,
        message: message,
      }
      socket.emit("sendMessage", sendMessage)

      setReceivedMessages((prev) => [
        ...prev,
        {
          chatId: getChatId(userUuid, selectedUser.uuid),
          time: formateTimeLocal(new Date()),
          date: formateDateLocal(new Date()),
          id: "",
          message: message,
          receiverId: selectedUser.uuid,
          senderId: userUuid,
        },
      ])

      setMessage("")
    }
  }

  return (
    <>
      {isLoading && <Loading />}
      <div className={s.container}>
        <div className={s.availableUsers}>
          {availableUsers
            .filter((item) => !(item.uuid === userUuid))
            .map((item) => (
              <div
                key={item.uuid}
                className={`${s.userDiv} ${
                  selectedUser?.uuid === item.uuid ? s.selectedUser : ""
                }`}
                onClick={() => {
                  setSelectedUser({
                    uuid: item.uuid,
                    username: item.username,
                  })
                }}
              >
                <img src={image} />
                <span>{item.username}</span>
              </div>
            ))}
          {availableUsers.filter((item) => !(item.uuid === userUuid)).length ===
            0 && (
            <Alert severity="info" className={s.alertBox}>
              <span>Currently No User Available</span>
            </Alert>
          )}
        </div>
        <div className={s.chatContainer}>
          {selectedUser ? (
            <>
              <div className={s.sendMessageContainer}>
                <TextField
                  variant="outlined"
                  className={s.input}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  fullWidth
                />
                <Button
                  onClick={() => sendMessage(selectedUser)}
                  className={s.primaryButton}
                  aria-label="send Message"
                  title="send Message"
                >
                  <Send />
                </Button>
              </div>

              <ul>
                {receivedMessages
                  .filter(
                    (item) =>
                      item.chatId ===
                      getChatId(userUuid, selectedUser.uuid ?? "")
                  )
                  .map((msg, index) => (
                    <li key={`${msg.id}-${index}`}>
                      <div
                        className={`${s.chatItem} ${
                          msg.senderId === userUuid
                            ? s.senderMsg
                            : s.receiverMsg
                        }`}
                      >
                        <span> {msg.message}</span>
                        <span className={s.chatTime}> {msg.time}</span>
                      </div>
                    </li>
                  ))}
                <li></li>
              </ul>
            </>
          ) : (
            <Alert severity="info" className={s.alertBox}>
              <span>Please Select User</span>
            </Alert>
          )}
        </div>
      </div>
    </>
  )
}
