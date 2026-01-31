import { HubConnection, HubConnectionBuilder } from "@microsoft/signalr"
import { Send } from "@mui/icons-material"
import { Alert, Button, TextField } from "@mui/material"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import image from "../../Assets/images/logo512.png"
import { Logout } from "../../Redux/authReducer"
import { ChatUser, RootState } from "../../Types/User"
import { MessageType, SendSocketIoMessageType } from "../../Types/chat"
import { Loading } from "../../components/Loading"
import { ToasterNotify } from "../../components/Toster"
import { ROUTES } from "../../constant/Routes"
import { API_URL, HUB_URL } from "../../constant/genreal"
import { getChatId } from "../../utils/Chat"
import {
  checkNotificationPermission,
  showNotification,
} from "../../utils/ChatNotification"
import s from "./Chats.module.scss"

export const Chats = () => {
  const userUuid = useSelector((state: RootState) => state.auth.userUuid)
  const navigate = useNavigate()
  const Dispatch = useDispatch()
  const [availableUsers, setAvailableUsers] = useState<ChatUser[]>([])

  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null)
  const [message, setMessage] = useState<string>("")
  const [receivedMessages, setReceivedMessages] = useState<MessageType[]>([])

  const [connection, setConnection] = useState<HubConnection | null>(null)

  useEffect(() => {
    const newConnection = new HubConnectionBuilder()
      .withUrl(`${HUB_URL}?userId=${userUuid}`)
      .withAutomaticReconnect()
      .build()

    setConnection(newConnection)
    return () => {
      newConnection.stop()
    }
  }, [userUuid])

  useEffect(() => {
    if (connection) {
      connection.start().catch((error) => {
        console.error("Error While Connecting Hub :", error)
        Dispatch(Logout())
        ToasterNotify({
          errors: ["Server not Working Try Again sometime Later"],
        })
        navigate(ROUTES.HOME)
      })
      const handleReceiveMessage = (data: MessageType) => {
        setReceivedMessages((prev) => [...prev, data])
        userUuid !== data.senderId &&
          showNotification(data.senderId, data.message)
      }
      connection.on("ReceiveMessage", handleReceiveMessage)
    }

    return () => {
      connection?.off("ReceiveMessage")
      connection?.stop()
    }
  }, [connection])

  useEffect(() => {
    checkNotificationPermission()
    fetchChatUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    selectedUser && fetchChats()
    if (connection && selectedUser) {
      connection.invoke("AddToGroup", userUuid, selectedUser.uuid)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser, connection])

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

  const sendMessage = async (selectedUser: ChatUser | null) => {
    if (selectedUser && message) {
      const sendMessage: SendSocketIoMessageType = {
        senderId: userUuid,
        receiverId: selectedUser.uuid,
        message: message,
      }
      if (connection) {
        connection.invoke("sendMessage", message, userUuid, selectedUser.uuid)
      }

      setMessage("")
    }
  }

  return (
    <>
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
                  onChange={(e) =>
                    setMessage(e.target.value.substring(0, 8000))
                  }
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
