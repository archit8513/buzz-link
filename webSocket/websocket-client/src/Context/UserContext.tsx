import { createContext, useEffect, useState } from "react"
import { Outlet } from "react-router-dom"
import { User, UserContextType } from "../Types/User"
// import Cookies from
import Cookies from "js-cookie"
import { COOKIES } from "../constant/genreal"

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
})

export const UserContextProvider = () => {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const cookieUserName = Cookies.get(COOKIES.userName)
    debugger
    if (cookieUserName) {
      setUser({ userName: cookieUserName, password: cookieUserName })
    }
  }, [])

  return (
    <UserContext.Provider
      value={{
        user: user,
        setUser: setUser,
      }}
    >
      <Outlet />
    </UserContext.Provider>
  )
}
