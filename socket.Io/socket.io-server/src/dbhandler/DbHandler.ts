import { API_URL } from "../constant/general"
import { MessageType } from "../types/serverType"

export const storeChat = async (payload: MessageType) => {
  delete (payload as any).id
  const res = await fetch(`${API_URL}/chats`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  const resData = await res.json()
  if (resData.length > 0) {
    return resData.id
  } else {
    return
  }
}
