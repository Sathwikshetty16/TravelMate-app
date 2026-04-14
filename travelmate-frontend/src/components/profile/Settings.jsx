import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import EditProfileModal from "./EditProfileModal"
import { Eye, EyeOff, Lock, Trash2, AlertTriangle, Shield } from "lucide-react"
import { toast } from "sonner"

function Settings() {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("password")

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState("")
  const [passwordSuccess, setPasswordSuccess] = useState("")

  // Delete account states
  const [deleteConfirmation, setDeleteConfirmation] = useState("")
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Get current user from AuthContext
  const { user, token, isAuthenticated, logout } = useAuth()

  useEffect(() => {
    // Only fetch profile if user is authenticated and we have user data
    if (isAuthenticated && user) {
      fetchUserProfile()
    } else if (!isAuthenticated) {
      setError("Please log in to view your profile")
      setLoading(false)
    }
  }, [isAuthenticated, user])

  const fetchUserProfile = async () => {
    try {
      setLoading(true)
      setError(null)

      // Use the current user's ID from the auth context
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Include the auth token
        },
      })

      if (!response.ok) {
        if (response.status === 404) {
          toast.error("User profile not found")
          throw new Error("User profile not found")
        } else if (response.status === 401) {
          toast.error("Unauthorized access. Please log in again.")
          throw new Error("Unauthorized access. Please log in again.")
        }
        toast.error("Failed to fetch profile")
        throw new Error(`Failed to fetch profile: ${response.status}`)
      }

      const data = await response.json()
      setUserData(data)
    } catch (error) {
      toast.error("Error fetching user profile")
      setError(error.message || "Failed to load profile")
    } finally {
      setLoading(false)
    }
  }

  const handleEditProfile = () => {
    setIsEditModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsEditModalOpen(false)
  }

  const handleSaveProfile = async (formData, profileImageFile) => {
    try {
      let profileImageUrl = userData?.profileImageUrl || null // Keep existing URL by default
      
      // If a new file was selected, upload it first
      if (profileImageFile) {
        const fileFormData = new FormData()
        fileFormData.append('profileImage', profileImageFile)
        
        const uploadResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/upload-profile-image`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: fileFormData,
        })
        
        if (!uploadResponse.ok) {
          const errorData = await uploadResponse.json()
          toast.error(errorData.error || 'Failed to upload profile image')
          throw new Error(errorData.error || 'Failed to upload profile image')
        }
        
        const uploadResult = await uploadResponse.json()
        profileImageUrl = uploadResult.profileImageUrl
      }
      
      // Update profile with the new image URL
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/editprofile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          profileImageUrl: profileImageUrl
        }),
      })
  
      if (!response.ok) {
        const errorData = await response.json()
        
        if (response.status === 400 && errorData?.errors) {
          // Handle validation errors
          const errorMessages = Object.values(errorData.errors).join(", ")
          throw new Error(errorMessages)
        } else if (response.status === 409) {
          // Handle duplicate resource errors
          toast.error("Username or email already exists")
          throw new Error(errorData.message || "Username or email already exists")
        } else if (response.status === 404) {
          toast.error("User not found")
          throw new Error("User not found")
        } else if (response.status === 401) {
          toast.error("Unauthorized access. Please log in again.")
          throw new Error("Unauthorized access. Please log in again.")
        } else {
          toast.error(errorData.message || "Failed to update profile")
          throw new Error(errorData.message || "Failed to update profile")
        }
      }
  
      const updatedUser = await response.json()
      setUserData(updatedUser)
      toast.success("Profile updated successfully")
    } catch (error) {
      toast.error(error.message || "Error updating profile")
      throw error
    }
  }
 
  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPasswordLoading(true)
    setPasswordError("")
    setPasswordSuccess("")

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords don't match")
      setPasswordLoading(false)
      return
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long")
      setPasswordLoading(false)
      return
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to change password")
      }

      setPasswordSuccess("Password changed successfully!")
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordLoading(false)
    }
  }

  // Handle account deletion
  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== user.username) {
      return
    }

    setDeleteLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to delete account")
      }

      // Logout and redirect
      await logout()
      window.location.href = "/"
    } catch (error) {
      toast.error(error.message || "Error deleting account")
      alert("Failed to delete account. Please try again.")
    } finally {
      setDeleteLoading(false)
      setShowDeleteModal(false)
    }
  }

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch {
      return "Unknown date"
    }
  }

  // Fixed getInitials function
  const getInitials = (username) => {
    if (!username) return "UN"
    
    const nameParts = username.trim().split(' ')
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase()
    } else {
      return username.substring(0, 2).toUpperCase()
    }
  }

  // Fixed image error handler
  const handleImageError = (e) => {
    e.target.style.display = "none"
    const fallback = e.target.nextElementSibling
    if (fallback) {
      fallback.style.display = "flex"
    }
  }

  // If user is not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f9fafb]">
        <div className="flex">
          <main className="flex-1 p-0">
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
              <div className="text-6xl mb-4">🔒</div>
              <h3 className="text-xl font-semibold mb-2">Authentication Required</h3>
              <p className="text-gray-600 mb-4">Please log in to view your profile</p>
              <a
                href="/login"
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
              >
                Go to Login
              </a>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f9fafb]">
        <div className="flex">
          <main className="flex-1 p-0">
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-gray-600">Loading profile...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#f9fafb]">
        <div className="flex">
          <main className="flex-1 p-0">
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-xl font-semibold mb-2">Failed to Load Profile</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={fetchUserProfile}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Use userData if available, otherwise fall back to user from auth context
  const displayUser = userData || user
  console.log(displayUser.profileImageUrl);
  return (
    <div className="min-h-screen bg-[#f9fafb]">
      <div className="flex">
        <main className="flex-1 p-0">
          <div className="relative h-[300px] mb-5">
            <div
              className="w-full h-full bg-gradient-to-br from-[#667eea] to-[#764ba2] bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')",
              }}
            ></div>
            <div className="absolute bottom-5 left-10 flex items-end gap-5 text-white">
              {/* Profile Image Section - Displays image or initials */}
              <div className="relative">

                {
                 
                displayUser.profileImageUrl ? (
                  <img
                    src={`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${displayUser.profileImageUrl}`}
                    alt={displayUser.username}
                    onError={handleImageError}
                    className="w-[100px] h-[100px] rounded-full border-4 border-white object-cover"
                  />
                ) : null}
                <div
                  className="w-[100px] h-[100px] rounded-full border-4 border-white bg-gray-600 flex items-center justify-center text-white text-xl font-bold"
                  style={{
                    display: displayUser.profileImageUrl ? "none" : "flex",
                  }}
                >
                  {getInitials(displayUser.username)}
                </div>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold m-0">{displayUser.username}</h1>
                <div className="flex gap-[15px] mt-[5px] text-[0.9rem]">
                  <span>👤 @{displayUser.username}</span>
                  <span>📧 {displayUser.email}</span>
                  <span>📅 Joined {formatDate(displayUser.createdAt)}</span>
                  {displayUser.role && (
                    <span className="bg-white/20 text-white px-2 py-1 rounded text-xs font-medium">
                      {displayUser.role}
                    </span>
                  )}
                </div>
                {displayUser.bio && (
                  <div className="mt-2 max-w-[400px]">
                    <p className="text-sm text-white/90">{displayUser.bio}</p>
                  </div>
                )}
                <div className="mt-1">
                  <span className="text-xs text-white/70">Last updated: {formatDate(displayUser.updatedAt)}</span>
                </div>
              </div>
              <button
                className="py-2 px-4 bg-white text-[#333] border-none rounded-md cursor-pointer font-medium ml-auto hover:bg-gray-100 transition-colors"
                onClick={handleEditProfile}
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Settings Tabs */}
          <div className="flex gap-0 mx-10 mb-[30px] border-b border-[#e5e7eb]">
            <button
              className={`py-3 px-6 bg-transparent border-none cursor-pointer font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === "password"
                  ? "text-[#6366f1] border-[#6366f1]"
                  : "text-[#6b7280] border-transparent hover:text-gray-700"
              }`}
              onClick={() => setActiveTab("password")}
            >
              <Lock size={16} />
              Change Password
            </button>
            <button
              className={`py-3 px-6 bg-transparent border-none cursor-pointer font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === "delete"
                  ? "text-[#dc2626] border-[#dc2626]"
                  : "text-[#6b7280] border-transparent hover:text-gray-700"
              }`}
              onClick={() => setActiveTab("delete")}
            >
              <Trash2 size={16} />
              Delete Account
            </button>
          </div>

          {/* Tab Content */}
          <div className="mx-10 mb-10">
            {activeTab === "password" && (
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="text-blue-600" size={20} />
                  <h3 className="text-lg font-semibold">Change Password</h3>
                </div>
                <p className="text-gray-600 mb-6 text-sm">
                  Update your password to keep your account secure. Make sure it's at least 6 characters long.
                </p>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      Current Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.current ? "text" : "password"}
                        id="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                        className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      New Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        id="newPassword"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                        className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 pr-10"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      Confirm New Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? "text" : "password"}
                        id="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {passwordError && (
                    <div className="bg-red-50 text-red-600 border border-red-200 text-sm p-3 rounded-md">
                      {passwordError}
                    </div>
                  )}

                  {passwordSuccess && (
                    <div className="bg-green-50 text-green-600 border border-green-200 text-sm p-3 rounded-md">
                      {passwordSuccess}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {passwordLoading ? "Changing..." : "Change Password"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === "delete" && (
              <div className="bg-white rounded-lg p-6 shadow-sm border border-red-200">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="text-red-600" size={20} />
                  <h3 className="text-lg font-semibold text-red-600">Delete Account</h3>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                  <p className="text-red-800 text-sm mb-2">
                    <strong>Warning:</strong> This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                  </p>
                  <ul className="text-red-700 text-xs list-disc list-inside space-y-1">
                    <li>All your journeys and photos will be deleted</li>
                    <li>Your profile information will be permanently removed</li>
                    <li>You will lose access to all saved data</li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="deleteConfirmation" className="block text-sm font-medium text-gray-700 mb-2">
                      To confirm deletion, type your username: <strong>{user?.username}</strong>
                    </label>
                    <input
                      type="text"
                      id="deleteConfirmation"
                      value={deleteConfirmation}
                      onChange={(e) => setDeleteConfirmation(e.target.value)}
                      className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-200"
                      placeholder="Enter your username"
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(true)}
                      disabled={deleteConfirmation !== user?.username || deleteLoading}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {deleteLoading ? "Deleting..." : "Delete My Account"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="text-red-600" size={24} />
                  <h3 className="text-lg font-semibold">Confirm Account Deletion</h3>
                </div>
                <p className="text-gray-600 mb-6 text-sm">
                  Are you absolutely sure you want to delete your account? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteLoading}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-60 text-sm font-medium"
                  >
                    {deleteLoading ? "Deleting..." : "Yes, Delete Account"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit Profile Modal */}
          <EditProfileModal
            isOpen={isEditModalOpen}
            onClose={handleCloseModal}
            user={displayUser}
            onSave={handleSaveProfile}
          />
        </main>
      </div>
    </div>
  )
}

export default Settings