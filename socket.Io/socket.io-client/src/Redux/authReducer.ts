import Cookies from "js-cookie"
import { CHAT_CONNECT, COOKIES, LOGIN, LOGOUT } from "../constant/genreal"
export const Login = (username: string, userUuid: string) => {
  return {
    type: LOGIN,
    Payload: {
      username,
      userUuid,
    },
  }
}

export const ChatConnect = (userUuid: string) => {
  return {
    type: CHAT_CONNECT,
    Payload: {
      userUuid,
    },
  }
}

export const Logout = () => {
  return {
    type: LOGOUT,
  }
}
const initialState = {
  isLoggedIn: Cookies.get(COOKIES.userName) ? true : false,
  username: Cookies.get(COOKIES.userName),
  userUuid: Cookies.get(COOKIES.userId),
}

const authReducer = (State = initialState, action: any) => {
  switch (action.type) {
    case LOGIN:
      Cookies.set(COOKIES.userName, action.Payload.username)
      Cookies.set(COOKIES.userId, action.Payload.userUuid)
      return {
        ...State,
        isLoggedIn: true,
        username: action.Payload.username,
        userUuid: action.Payload.userUuid,
      }

    case CHAT_CONNECT:
      Cookies.set(COOKIES.userId, action.Payload.userUuid)
      return { ...State, userUuid: action.Payload.userUuid }
    case LOGOUT:
      Cookies.remove(COOKIES.userName)
      Cookies.remove(COOKIES.userId)
      return {
        ...State,
        isLoggedIn: false,
        username: undefined,
        userUuid: undefined,
      }
    default:
      return State
  }
}

export default authReducer
