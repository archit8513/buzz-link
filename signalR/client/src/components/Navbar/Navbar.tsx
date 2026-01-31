import { AccountCircle, Logout } from "@mui/icons-material"
import { IconButton } from "@mui/material"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Logout as LogoutFun } from "../../Redux/authReducer"
import { RootState } from "../../Types/User"
import { ROUTES } from "../../constant/Routes"
import s from "./Navbar.module.scss"
export const Navbar = () => {
  const username = useSelector((state: RootState) => state.auth.username)
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
  const navigate = useNavigate()
  const Dispatch = useDispatch()

  return (
    <div className={s.navbar}>
      <div className={s.logo}>
        <span>BuzzLink</span>
      </div>
      {isLoggedIn && (
        <div className={s.userDetail}>
          <span>{username}</span>
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            color="inherit"
          >
            <AccountCircle />
          </IconButton>
          <IconButton
            size="large"
            aria-label="LogOut"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            color="inherit"
            onClick={() => {
              Dispatch(LogoutFun())
              navigate(ROUTES.HOME)
            }}
          >
            <Logout />
          </IconButton>
        </div>
      )}
    </div>
  )
}
