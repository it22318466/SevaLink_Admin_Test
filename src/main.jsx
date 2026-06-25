import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

import Login from './Login'
import App from './App'

function Root() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handleLoginSuccess = () => setIsLoggedIn(true)
  const handleLogout = () => setIsLoggedIn(false)

  return isLoggedIn ? (
    <App onLogout={handleLogout} />
  ) : (
    <Login onLogin={handleLoginSuccess} />
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)

export default Root