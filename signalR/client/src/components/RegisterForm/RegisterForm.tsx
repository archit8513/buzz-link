import React from "react"
import { useForm } from "react-hook-form"
import { DefaultRegisterUser, RegisterUser } from "../../Types/User"
import { yupResolver } from "@hookform/resolvers/yup"
import { RegisterUserSchema } from "../../validation/userValid"
import { Button, TextField } from "@mui/material"
import s from "./RegisterForm.module.scss"
import { API_URL } from "../../constant/genreal"
import { ToasterNotify } from "../Toster"

type Props = {
  setHaveAccount: React.Dispatch<React.SetStateAction<boolean>>
}

export const RegisterForm = ({ setHaveAccount }: Props) => {
  const { register, handleSubmit, formState, reset } = useForm<RegisterUser>({
    defaultValues: DefaultRegisterUser,
    resolver: yupResolver(RegisterUserSchema),
  })

  const { errors } = formState

  const handleRegister = async (data: RegisterUser) => {
    if (data.cPassword === data.password) {
      const payload = {
        username: data.userName,
        password: data.password,
      }
      const res = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const resData = await res.json()
      if (resData) {
        ToasterNotify({
          success: [`Account Created For user ${resData.username}`],
        })
      }

      //
    } else {
      ToasterNotify({
        errors: ["Confirm Password Does not Match"],
      })
    }
    reset(DefaultRegisterUser)
  }

  return (
    <form onSubmit={handleSubmit(handleRegister)} className={s.usernameForm}>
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
      <TextField
        variant="outlined"
        placeholder="Confirm Password"
        label="Confirm Password"
        className={s.input}
        type="password"
        {...register("cPassword")}
        helperText={errors.cPassword?.message}
        error={!!errors.cPassword}
        fullWidth
      />

      <Button
        className={s.primaryButton}
        aria-label="Register"
        title="Register"
        type="submit"
      >
        Register
      </Button>
      <span
        className={s.alreadyAccountText}
        onClick={() => setHaveAccount(true)}
      >
        Already have an account?
      </span>
    </form>
  )
}
