import { Send } from "@mui/icons-material"
import { Alert, Button, TextField } from "@mui/material"
import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import useWebSocket, { ReadyState } from "react-use-websocket"
import image from "../../Assets/images/logo512.png"
import { ChatUser, RootState } from "../../Types/User"
import { MessageType, sendMessageType } from "../../Types/chat"
import { Loading } from "../../components/Loading"
import { ToasterNotify } from "../../components/Toster"
import { API_URL, WS_URL } from "../../constant/genreal"
import { getChatId } from "../../utils/Chat"
import { formateDateLocal, formateTimeLocal } from "../../utils/Date"
import s from "./Chats.module.scss"
import {
  checkNotificationPermission,
  showNotification,
} from "../../utils/ChatNotification"

export const Chats = () => {
  const username = useSelector((state: RootState) => state.auth.username)
  const userUuid = useSelector((state: RootState) => state.auth.userUuid)

  const [availableUsers, setAvailableUsers] = useState<ChatUser[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null)
  const [message, setMessage] = useState<string>("")
  const [receivedMessages, setReceivedMessages] = useState<MessageType[]>([])

  const { sendJsonMessage, lastJsonMessage, readyState } =
    useWebSocket<MessageType>(WS_URL, {
      share: true,
      queryParams: {
        username: username,
        userUuid: userUuid,
      },
    })

  useEffect(() => {
    if (lastJsonMessage) {
      setReceivedMessages((prev) => [
        ...prev,
        {
          chatId: lastJsonMessage.chatId,
          time: lastJsonMessage.time,
          date: lastJsonMessage.date,
          id: lastJsonMessage.id,
          message: lastJsonMessage.message,
          receiverId: lastJsonMessage.receiverId,
          senderId: lastJsonMessage.senderId,
        },
      ])
      showNotification(
        availableUsers.find((item) => item.uuid === lastJsonMessage.senderId)
          ?.username ?? "",
        lastJsonMessage.message
      )
    }
  }, [lastJsonMessage])

  useEffect(() => {
    if (readyState === ReadyState.CLOSED) {
      setSelectedUser(null)
      ToasterNotify({
        errors: ["Connection closed please try again."],
      })
    }

    setIsLoading(!(readyState === ReadyState.OPEN))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readyState])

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
      const sendMessage: sendMessageType = {
        receiverUuid: selectedUser.uuid,
        message: message,
      }

      sendJsonMessage(sendMessage)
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
