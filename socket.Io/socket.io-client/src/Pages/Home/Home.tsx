import { yupResolver } from "@hookform/resolvers/yup"
import { Button, TextField } from "@mui/material"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Login } from "../../Redux/authReducer"
import { DefaultUser, RootState, User } from "../../Types/User"
import { RegisterForm } from "../../components/RegisterForm"
import { ToasterNotify } from "../../components/Toster"
import { ROUTES } from "../../constant/Routes"
import { API_URL } from "../../constant/genreal"
import { UserJoinSchema } from "../../validation/userValid"
import s from "./Home.module.scss"

export const Home = () => {
  const navigate = useNavigate()
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
  const [haveAccount, setHaveAccount] = useState<boolean>(true)
  const { register, handleSubmit, formState, reset } = useForm<User>({
    defaultValues: DefaultUser,
    resolver: yupResolver(UserJoinSchema),
  })

  const { errors } = formState
  const Dispatch = useDispatch()

  useEffect(() => {
    if (isLoggedIn) {
      navigate(ROUTES.CHATS)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn])

  const handleJoin = async (data: User) => {
    const res = await fetch(
      `${API_URL}/users?username=${data.userName}&password=${data.password}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }
    )
    const resData = await res.json()
    if (resData.length > 0) {
      ToasterNotify({
        success: [`Login SuccessFull`],
      })

      Dispatch(Login(data.userName, resData[0].id))
      navigate(ROUTES.CHATS)
    } else {
      ToasterNotify({
        errors: [`Wrong Credentials`],
      })
    }
    reset(DefaultUser)
  }

  return (
    <div className={s.homeContainer}>
      {haveAccount ? (
        <form onSubmit={handleSubmit(handleJoin)} className={s.usernameForm}>
          <TextField
            variant="outlined"
            placeholder="Username"
            label="Username"
            className={s.input}
            {...register("userName")}
            helperText={errors.userName?.message}
            error={!!errors.userName}
            fullWidth
          />
          <TextField
            variant="outlined"
            placeholder="Password"
            label="Password"
            className={s.input}
            type="password"
            {...register("password")}
            helperText={errors.password?.message}
            error={!!errors.password}
            fullWidth
          />

          <Button
            className={s.primaryButton}
            aria-label="Join"
            title="Join"
            type="submit"
          >
            Join
          </Button>
          <span
            className={s.createAccountText}
            onClick={() => setHaveAccount(false)}
          >
            Create Account?
          </span>
        </form>
      ) : (
        <RegisterForm setHaveAccount={setHaveAccount} />
      )}
    </div>
  )
}
