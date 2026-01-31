import { BrowserRouter, Route, Routes } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import "./App.css"
import { Chats } from "./Pages/Chats"
// import { Chats } from "./Pages/SocketIoChats"
import { Home } from "./Pages/Home"
import { Layout } from "./components/Layout"
import { LoginValidation } from "./components/LoginValidation"
import { ROUTES } from "./constant/Routes"

function App() {
  return (
    <>
      <ToastContainer />
      <BrowserRouter>
        <Routes>
          <Route path="" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path={ROUTES.CHATS} element={<LoginValidation />}>
              <Route index element={<Chats />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
