"use client"

import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Textarea } from "../ui/textarea"
import { X, MapPin, Calendar, Camera, Tag, Globe, Users, Heart, Sparkles, Upload, Trash2 } from "lucide-react"

export default function CreateJourneyModal({ onClose, onJourneyCreated }) {
  const { user, authenticatedFetch } = useAuth()
  const [isVisible, setIsVisible] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    location: "",
    startDate: "",
    endDate: "",
    description: "",
    tags: [],
    type: "",
    visibility: "ANYONE",
    photos: [],
  })

  const [previewUrls, setPreviewUrls] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const travelTypes = [
    { id: "Solo Travel", label: "Solo Travel", icon: "🎒" },
    { id: "Group Travel", label: "Group Travel", icon: "👥" },
    { id: "Family Trip", label: "Family Trip", icon: "👨‍👩‍👧‍👦" },
    { id: "Romantic Getaway", label: "Romantic Getaway", icon: "💕" },
    { id: "Business Trip", label: "Business Trip", icon: "💼" },
    { id: "Adventure", label: "Adventure", icon: "🏔️" },
  ]

  const popularTags = [
    "Adventure",
    "Culture", 
    "Nature",
    "Food",
    "Photography",
    "Beach",
    "Mountains",
    "City",
    "Wildlife",
    "History",
    "Art",
    "Music",
    "Festival",
    "Hiking",
    "Relaxation",
  ]

  useState(() => {
    setIsVisible(true)
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError("")
  }

  const handleTagToggle = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }))
  }

  const handleFileSelect = (e) => {
    if (e.target.files) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (files) => {
    const fileArray = Array.from(files).slice(0, 10) // Maximum 10 photos
    const validFiles = fileArray.filter((file) => {
      if (!file.type.startsWith("image/")) return false
      if (file.size > 10 * 1024 * 1024) return false // 10MB max
      return true
    })

    if (validFiles.length > 0) {
      setFormData((prev) => ({
        ...prev,
        photos: [...prev.photos, ...validFiles],
      }))

      validFiles.forEach((file) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          setPreviewUrls((prev) => [...prev, e.target.result])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removePhoto = (index) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }))
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index))
  }

  // Backend integration function
  const createJourneyDirect = async (journeyData, photos, userId) => {
    console.log("Creating journey with data:", { journeyData, userId, photosCount: photos?.length })

    const formDataToSend = new FormData()
    formDataToSend.append("title", journeyData.title || "")
    formDataToSend.append("location", journeyData.location || "")
    formDataToSend.append("description", journeyData.description)
    formDataToSend.append("userId", userId.toString())

    if (journeyData.startDate) formDataToSend.append("startDate", journeyData.startDate)
    if (journeyData.endDate) formDataToSend.append("endDate", journeyData.endDate)
    if (journeyData.type) formDataToSend.append("travelType", journeyData.type)
    if (journeyData.visibility) formDataToSend.append("visibility", journeyData.visibility)
    if (journeyData.tags && journeyData.tags.length > 0) {
      formDataToSend.append("tags", journeyData.tags.join(","))
    }

    if (photos && photos.length > 0) {
      photos.forEach((photo) => {
        formDataToSend.append("photos", photo)
      })
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/journeys`, {
        method: "POST",
        body: formDataToSend,
      })

      if (!response.ok) {
        const responseText = await response.text()
        throw new Error(responseText)
      }

      const responseData = await response.json()
      return responseData
    } catch (error) {
      throw error
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      setError("Please add a title for your journey")
      return
    }

    if (!formData.description.trim()) {
      setError("Please describe your journey")
      return
    }

    if (!user) {
      setError("You must be logged in to create a journey")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const journey = await createJourneyDirect(formData, formData.photos, user.id)

      // Transform the backend response to match frontend format
      const transformedJourney = {
        id: journey.id,
        title: journey.title,
        location: journey.location,
        dates: journey.startDate && journey.endDate ? `${journey.startDate} - ${journey.endDate}` : "Dates TBD",
        description: journey.description,
        tags: journey.tags || [],
        type: journey.travelType,
        reactions: journey.reactions || 0,
        followers: journey.followers || 0,
        photos: journey.photos || [],
        image:
          journey.photos && journey.photos.length > 0
            ? journey.photos[0].imageUrl
            : "https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        username: journey.username,
        userProfileImage: journey.userProfileImage,
        createdAt: journey.createdAt,
        updatedAt: journey.updatedAt,
      }

      onJourneyCreated(transformedJourney)
      onClose()
    } catch (error) {
      setError(error.message || "Failed to create journey. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <Card
        className={`w-full max-w-4xl max-h-[90vh] overflow-hidden border-0 shadow-2xl bg-white transition-all duration-500 ${
          isVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="border-b border-slate-200 bg-gradient-to-r from-orange-50 to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-slate-800">Create New Journey</CardTitle>
                <p className="text-slate-600">Share your adventure with {user?.username}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="w-10 h-10 rounded-full hover:bg-slate-100">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <div className="overflow-y-auto max-h-[calc(90vh-180px)]">
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <CardContent className="p-6">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Journey Title *
                  </label>
                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Japanese Alps Adventure"
                    className="border-2 border-slate-200 rounded focus:border-orange-500 focus:ring-orange-500/20"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Location
                  </label>
                  <Input
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g., Takayama, Japan"
                    className="border-2 border-slate-200 rounded focus:border-orange-500 focus:ring-orange-500/20"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Start Date
                  </label>
                  <Input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="border-2 border-slate-200 rounded focus:border-orange-500 focus:ring-orange-500/20"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    End Date
                  </label>
                  <Input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="border-2 border-slate-200 rounded focus:border-orange-500 focus:ring-orange-500/20"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Journey Description *
                </label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Tell us about your amazing journey... What made it special? What did you discover?"
                  rows={4}
                  className="border-2 border-slate-200 rounded focus:border-orange-500 focus:ring-orange-500/20 resize-none"
                  disabled={isSubmitting}
                />
                <div className="text-right text-sm text-slate-500 mt-1">{formData.description.length}/2000</div>
              </div>

              {/* Travel Type */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  <Users className="w-4 h-4 inline mr-1" />
                  Travel Type
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {travelTypes.map((type) => (
                    <Button
                      key={type.id}
                      type="button"
                      variant={formData.type === type.id ? "default" : "outline"}
                      onClick={() => setFormData((prev) => ({ ...prev, type: type.id }))}
                      className={`h-auto p-4 flex flex-col items-center gap-2 rounded transition-all duration-300 ${
                        formData.type === type.id
                          ? "bg-orange-500 hover:bg-orange-600 text-white shadow-lg"
                          : "border-2 border-slate-200 hover:border-orange-300 hover:bg-orange-50"
                      }`}
                      disabled={isSubmitting}
                    >
                      <span className="text-2xl">{type.icon}</span>
                      <span className="text-sm font-medium">{type.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  <Tag className="w-4 h-4 inline mr-1" />
                  Tags ({formData.tags.length} selected)
                </label>
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <Badge
                      key={tag}
                      variant={formData.tags.includes(tag) ? "default" : "outline"}
                      className={`cursor-pointer transition-all duration-200 rounded px-4 py-2 ${
                        formData.tags.includes(tag)
                          ? "bg-orange-500 hover:bg-orange-600 text-white"
                          : "border-slate-200 hover:border-orange-300 hover:bg-orange-50"
                      }`}
                      onClick={() => handleTagToggle(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  <Camera className="w-4 h-4 inline mr-1" />
                  Photos ({formData.photos.length} uploaded)
                </label>

                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-orange-400 hover:bg-orange-50 transition-all duration-200">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="photo-upload"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="photo-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                    <p className="text-slate-700 font-semibold mb-2">
                      Click to upload photos or drag and drop
                    </p>
                    <p className="text-sm text-slate-500">Supports JPG, PNG, GIF (max 10MB each, up to 10 photos)</p>
                  </label>
                </div>

                {/* Photo Previews */}
                {previewUrls.length > 0 && (
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {previewUrls.map((url, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square rounded-xl overflow-hidden bg-slate-100">
                          <img
                            src={url || "/placeholder.svg"}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removePhoto(index)}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                          disabled={isSubmitting}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Visibility */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  <Globe className="w-4 h-4 inline mr-1" />
                  Who can see this journey?
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={formData.visibility === "ANYONE" ? "default" : "outline"}
                    onClick={() => setFormData((prev) => ({ ...prev, visibility: "ANYONE" }))}
                    className={`h-auto p-4 flex items-center gap-3 justify-start rounded transition-all duration-300 ${
                      formData.visibility === "ANYONE"
                        ? "bg-orange-500 hover:bg-orange-600 text-white"
                        : "border-2 border-slate-200 hover:border-orange-300 hover:bg-orange-50"
                    }`}
                    disabled={isSubmitting}
                  >
                    <Globe className="w-5 h-5" />
                    <div className="text-left">
                      <div className="font-semibold">Public</div>
                      <div className="text-sm opacity-80">Anyone can see this journey</div>
                    </div>
                  </Button>

                  <Button
                    type="button"
                    variant={formData.visibility === "FOLLOWERS_ONLY" ? "default" : "outline"}
                    onClick={() => setFormData((prev) => ({ ...prev, visibility: "FOLLOWERS_ONLY" }))}
                    className={`h-auto p-4 flex items-center gap-3 justify-start rounded transition-all duration-300 ${
                      formData.visibility === "FOLLOWERS_ONLY"
                        ? "bg-orange-500 hover:bg-orange-600 text-white"
                        : "border-2 border-slate-200 hover:border-orange-300 hover:bg-orange-50"
                    }`}
                    disabled={isSubmitting}
                  >
                    <Heart className="w-5 h-5" />
                    <div className="text-left">
                      <div className="font-semibold">Followers Only</div>
                      <div className="text-sm opacity-80">Only your followers can see</div>
                    </div>
                  </Button>
                </div>
              </div>
            </CardContent>
          </form>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-slate-50 p-6">
          <div className="flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-2 border-slate-200 hover:bg-slate-100 rounded px-6 py-2"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.title.trim() || !formData.description.trim()}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 rounded px-8 py-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Creating Journey...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Create Journey
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}