import { Box } from "@mui/material"
import React from "react"
import ReactLoading from "react-loading"

export const Loading = () => {
  return (
    <>
      <Box
        position={"absolute"}
        sx={{
          position: "fixed",
          display: "flex",
          top: "0px",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          height: "100%",
          zIndex: 10000,
          backgroundColor: "#ffffff",
        }}
      >
        <ReactLoading type={"spin"} color="#815AD6" height={150} width={150} />
      </Box>
    </>
  )
}
