import { useContext, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContext"
import logo from "../../assets/logo.png"
function Header() {
  const { logout, isAuthenticated, user } = useContext(AuthContext)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      await logout()
      navigate("/")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const getUserAvatarUrl = () => {
    if (user?.username) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=667eea&color=fff&size=32`
    }
    return "https://via.placeholder.com/32"
  }

  return (
    <header className="flex justify-between items-center px-4 py-2.5 md:px-6 md:py-3 bg-white shadow-sm sticky top-0 z-[999]">
      <div className="flex items-center gap-3">
        <img src={logo} alt="Travel Mate" className="h-9" />
        <span className="text-base md:text-xl font-bold text-gray-800">Travel Mate</span>
      </div>
      {isAuthenticated && (
        <div className="flex items-center gap-3">
          <img
            src={getUserAvatarUrl() || "/placeholder.svg"}
            alt="User Avatar"
            className="w-9 h-9 rounded-full object-cover border-2 border-gray-300"
          />
          <button
            className="bg-transparent text-red-500 border border-red-500 px-2.5 py-1 md:px-3 md:py-1.5 rounded-full cursor-pointer text-xs md:text-sm font-medium transition-all duration-200 ease-in-out hover:bg-red-500 hover:text-white disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      )}
    </header>
  )
}

export default Header
