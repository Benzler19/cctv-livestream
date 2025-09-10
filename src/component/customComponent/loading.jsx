import React, { useEffect } from "react"
import { Sidebar, ProgressSpinner } from "primereact"

const Loading = (props) => {
  const { show } = props

  useEffect(() => {
    document.body.style.overflow = show == true ? "hidden" : "scroll"
  }, [show])

  return (
    show && (
      <div>
        <div className="absolute top-0 left-0 h-screen w-screen bg-white opacity-30" style={{ zIndex: 9000 }}></div>
        <div className="absolute top-0 left-0 h-screen w-screen flex flex-column align-items-center justify-content-center" style={{ zIndex: 9999 }}>
          <ProgressSpinner />
          <h1> กรุณารอสักครู่</h1>
        </div>
      </div>
    )
  )
}

export default Loading
