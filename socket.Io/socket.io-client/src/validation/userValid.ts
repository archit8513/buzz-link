import * as yup from "yup"
export const UserJoinSchema = yup.object({
  userName: yup
    .string()
    .min(3)
    .matches(/^\S*$/, "Username should not contain spaces")
    .required("Username is Required"),
  password: yup.string().min(4).required("Password is Required"),
})

export const RegisterUserSchema = yup.object({
  userName: yup
    .string()
    .min(3)
    .matches(/^\S*$/, "Username should not contain spaces")
    .required("Username is Required"),
  password: yup.string().min(4).required("Password is Required"),
  cPassword: yup.string().min(4).required("Password is Required"),
})
