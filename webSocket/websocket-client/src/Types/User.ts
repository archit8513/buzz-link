import authReducer from "../Redux/authReducer"

export interface User {
  userName: string
  password: string
}

export interface RegisterUser {
  userName: string
  password: string
  cPassword: string
}

export const DefaultRegisterUser: RegisterUser = {
  userName: "",
  password: "",
  cPassword: "",
}

export interface UserContextType {
  user: User | null
  setUser: React.Dispatch<React.SetStateAction<User | null>>
}

export const DefaultUser: User = {
  userName: "",
  password: "",
}

export interface ChatUser {
  uuid: string
  username: string
}
export const DefaultChatUser: ChatUser = {
  uuid: "",
  username: "",
}

export type RootState = {
  auth: ReturnType<typeof authReducer>
}
