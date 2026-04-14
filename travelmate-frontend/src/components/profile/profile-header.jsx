"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Edit3, MapPin, Heart, Mail, Calendar } from "lucide-react"

export default function ProfileHeader() {
  const [isEditingStatus, setIsEditingStatus] = useState(false)
  const [status, setStatus] = useState("Currently exploring the hidden gems of Kyoto 🏮")
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Get current user from AuthContext
  const { user, token, isAuthenticated, logout } = useAuth()

  useEffect(() => {
    if (isAuthenticated && user && token) {
      fetchUserProfile()
    } else if (!isAuthenticated) {
      setError("Please log in to view your profile")
      setLoading(false)
    }
  }, [isAuthenticated, user, token])

  const fetchUserProfile = async () => {
    try {
      setLoading(true)
      setError(null)

      // Ensure we have all required authentication data
      if (!user?.id || !token) {
        throw new Error("Missing authentication data")
      }

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("User profile not found")
        } else if (response.status === 401) {
          await logout()
          throw new Error("Session expired. Please log in again.")
        } else if (response.status === 403) {
          throw new Error("You don't have permission to view this profile")
        }
        throw new Error(`Failed to fetch profile: ${response.status}`)
      }

      const data = await response.json()
      console.log("Fetched user profile:", data)
      setUserData(data)
    } catch (error) {
      console.error("Error fetching user profile:", error)
      setError(error.message || "Failed to load profile")
    } finally {
      setLoading(false)
    }
  }

  const handleStatusSave = () => {
    setIsEditingStatus(false)
    // Here you would typically save to backend
  }

  // Helper function to safely capitalize username
  const getDisplayName = (name) => {
    if (!name || typeof name !== 'string') return "Unknown User"
    return name.charAt(0).toUpperCase() + name.slice(1)
  }

  // Helper function to get initials
  const getInitials = (name) => {
    if (!name || typeof name !== 'string') return "U"
    return name.substring(0, 2).toUpperCase()
  }

  const formatDate = (dateString) => {
    try {
      if (!dateString) return "Unknown date"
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

  // Loading state
  if (loading) {
    return (
      <div className="mb-12 relative">
        <div className="flex items-start gap-6 mb-8">
          <div className="h-32 w-32 bg-gray-200 rounded-full animate-pulse border-4 border-white shadow-xl"></div>
          <div className="flex-1">
            <div className="h-10 bg-gray-200 rounded animate-pulse mb-2 w-2/3"></div>
            <div className="h-6 bg-gray-200 rounded animate-pulse mb-2 w-1/2"></div>
            <div className="h-6 bg-gray-200 rounded animate-pulse mb-4 w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3"></div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="mb-12 relative">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold mb-2">Failed to Load Profile</h3>
          <p className="text-neutral-600 mb-4">{error}</p>
          <Button onClick={fetchUserProfile} className="bg-sunset-coral hover:bg-sunset-coral/90">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  // If no userData, return null
  if (!userData) {
    return null
  }

  return (
    <div className="mb-12 relative">
      <div className="flex items-start gap-6 mb-8">
        {/* Avatar */}
        <div className="relative group">
          <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
            {userData.profileImageUrl ? (
              <AvatarImage 
                src={
                  userData.profileImageUrl
                    ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${userData.profileImageUrl}`
                    : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
                } 
                alt={userData.username || "Profile"}
              />
            ) : (
              <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face" />
            )}
            <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-sunset-coral to-orange-400 text-white">
              {getInitials(userData.username)}
            </AvatarFallback>
          </Avatar>
          <div className="absolute inset-0 bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <Edit3 className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* User Info */}
        <div className="flex-1">
          <h1 className="text-4xl font-display font-bold mb-2 bg-gradient-to-r from-neutral-800 to-neutral-600 bg-clip-text text-transparent">
            {getDisplayName(userData.username)}
          </h1>

          {/* Email */}
          {userData.email && (
            <div className="flex items-center gap-2 mb-2">
              <Mail className="w-4 h-4 text-neutral-500" />
              <p className="text-lg text-neutral-500 font-serif">{userData.email}</p>
            </div>
          )}

          <p className="text-lg text-neutral-500 font-serif mb-4">
            travelmate.in/{userData.username || "user"}
          </p>

          {/* Bio */}
          {userData.bio && (
            <div className="mb-4">
              <p className="text-neutral-600 font-serif italic max-w-md">{userData.bio}</p>
            </div>
          )}

          {/* Dynamic Status Line */}
          <div className="flex items-center gap-2 group mb-4">
            <MapPin className="w-4 h-4 text-sunset-coral" />
            {isEditingStatus ? (
              <div className="flex items-center gap-2 flex-1">
                <Input
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="flex-1 border-sunset-coral/30 focus-visible:ring-sunset-coral"
                  onKeyDown={(e) => e.key === "Enter" && handleStatusSave()}
                />
                <Button size="sm" onClick={handleStatusSave} className="bg-sunset-coral hover:bg-sunset-coral/90">
                  Save
                </Button>
              </div>
            ) : (
              <>
                <p className="text-neutral-600 font-serif italic flex-1">{status}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditingStatus(true)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <Edit3 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>

          {/* User Stats and Info */}
          <div className="flex items-center gap-6 mt-4 text-sm text-neutral-500">
            {userData.createdAt && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Joined {formatDate(userData.createdAt)}</span>
              </div>
            )}
            
            {userData.role && (
              <div className="bg-gradient-to-r from-sunset-coral/10 to-orange-400/10 text-sunset-coral px-2 py-1 rounded-full text-xs font-medium border border-sunset-coral/20">
                {userData.role}
              </div>
            )}
          </div>

          {/* Last Updated Info */}
          {userData.updatedAt && (
            <div className="mt-2">
              <span className="text-xs text-neutral-400">
                Last updated: {formatDate(userData.updatedAt)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}