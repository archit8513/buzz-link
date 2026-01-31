import { useSelector } from "react-redux"
import { Navigate, Outlet } from "react-router-dom"
import { RootState } from "../Types/User"

export const LoginValidation = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
  if (!isLoggedIn) return <Navigate to={"/"} />

  return <Outlet />
}
