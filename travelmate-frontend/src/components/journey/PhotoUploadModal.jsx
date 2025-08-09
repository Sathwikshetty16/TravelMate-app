
import { useState } from "react"
import { useAuth } from "../context/AuthContext"

function PhotoUploadModal({ journeyId, journeyTitle, onClose, onPhotosUploaded }) {
  const { authenticatedFetch } = useAuth()
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previewUrls, setPreviewUrls] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    const validFiles = files.filter((file) => {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        console.warn(`File ${file.name} is not an image`)
        return false
      }
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        console.warn(`File ${file.name} is too large (${(file.size / 1024 / 1024).toFixed(2)}MB)`)
        return false
      }
      return true
    })

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles])

      // Create preview URLs
      validFiles.forEach((file) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          setPreviewUrls((prev) => [...prev, e.target.result])
        }
        reader.readAsDataURL(file)
      })
    }

    // Show warning if some files were rejected
    if (validFiles.length !== files.length) {
      setError(`${files.length - validFiles.length} file(s) were rejected. Only images under 10MB are allowed.`)
      setTimeout(() => setError(""), 3000)
    }
  }

  const removePhoto = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one photo")
      return
    }

    setIsUploading(true)
    setError("")

    try {
      console.log("Starting upload for journey:", journeyId)
      console.log("Number of files:", selectedFiles.length)

      const formData = new FormData()

      // Don't append journeyId to FormData - it's already in the URL path
      selectedFiles.forEach((file, index) => {
        console.log(`Adding file ${index + 1}: ${file.name} (${file.size} bytes)`)
        formData.append("photos", file)
      })

      // Log FormData contents for debugging
      for (const pair of formData.entries()) {
        console.log("FormData entry:", pair[0], pair[1])
      }

      // Use relative URL instead of hardcoded localhost
      const response = await authenticatedFetch(`/api/journeys/${journeyId}/photos`, {
        method: "POST",
        body: formData,
        // Don't set Content-Type header - let the browser set it with boundary for multipart/form-data
      })

      console.log("Response status:", response.status)

      if (!response.ok) {
        let errorMessage = "Failed to upload photos"

        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
          console.error("Server error response:", errorData)
        } catch (parseError) {
          // If response is not JSON, try to get text
          try {
            const errorText = await response.text()
            console.error("Server error text:", errorText)
            errorMessage = `Server error (${response.status}): ${errorText}`
          } catch (textError) {
            errorMessage = `Server error (${response.status})`
          }
        }

        throw new Error(errorMessage)
      }

      const result = await response.json()
      console.log("Upload successful:", result)

      // Handle different response formats
      let uploadedPhotos = []

      if (Array.isArray(result)) {
        uploadedPhotos = result
      } else if (result.photos && Array.isArray(result.photos)) {
        uploadedPhotos = result.photos
      } else if (result.data && Array.isArray(result.data)) {
        uploadedPhotos = result.data
      } else {
        console.warn("Unexpected response format:", result)
        uploadedPhotos = [result] // Assume single photo response
      }

      // Transform the response to match frontend format
      const transformedPhotos = uploadedPhotos.map((photo) => ({
        id: photo.id,
        imageUrl: photo.imageUrl,
        thumbnailUrl: photo.thumbnailUrl || photo.imageUrl, // Fallback to imageUrl if no thumbnail
        caption: photo.caption || "",
        uploadedAt: photo.uploadedAt || new Date().toISOString(),
        fileSize: photo.fileSize,
        width: photo.width,
        height: photo.height,
      }))

      console.log("Transformed photos:", transformedPhotos)

      // Call the parent callback with the uploaded photos
      if (onPhotosUploaded) {
        onPhotosUploaded(transformedPhotos)
      }

      // Close the modal
      onClose()
    } catch (error) {
      console.error("Error uploading photos:", error)
      setError(error.message || "Failed to upload photos. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl w-[90%] max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col justify-between items-start p-5 border-b border-gray-200">
          <div className="flex justify-between items-center w-full">
            <h3 className="text-xl font-semibold text-gray-800">Add Photos to Journey</h3>
            <button
              className="bg-transparent border-none text-2xl text-gray-500 hover:bg-gray-100 w-8 h-8 flex items-center justify-center rounded-full transition-colors"
              onClick={onClose}
            >
              ×
            </button>
          </div>
          <p className="text-gray-600 text-sm mt-1">{journeyTitle}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mx-5 mt-4 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="p-5">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="photo-upload"
              disabled={isUploading}
            />
            <label htmlFor="photo-upload" className="cursor-pointer flex flex-col items-center">
              <div className="text-4xl mb-3 text-gray-400">📷</div>
              <p className="text-gray-700 mb-2">Click to select photos or drag and drop</p>
              <small className="text-gray-500">Supports: JPG, PNG, GIF (max 10MB each)</small>
            </label>
          </div>

          {previewUrls.length > 0 && (
            <div className="mt-6">
              <h4 className="text-lg font-medium text-gray-800 mb-3">Selected Photos ({previewUrls.length})</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[300px] overflow-y-auto p-1">
                {previewUrls.map((url, index) => (
                  <div key={index} className="relative border border-gray-200 rounded-lg overflow-hidden bg-white">
                    <img
                      src={url || "/placeholder.svg"}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover"
                    />
                    <button
                      type="button"
                      className="absolute top-2 right-2 bg-white bg-opacity-90 rounded-full w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-red-100 transition-colors"
                      onClick={() => removePhoto(index)}
                      disabled={isUploading}
                    >
                      ×
                    </button>
                    <div className="p-2 text-xs">
                      <div className="truncate text-gray-800 font-medium">{selectedFiles[index]?.name}</div>
                      <div className="text-gray-500">{(selectedFiles[index]?.size / 1024 / 1024).toFixed(2)}MB</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 p-5 border-t border-gray-200 bg-gray-50">
          <button
            className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onClose}
            disabled={isUploading}
          >
            Cancel
          </button>
          <button
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleUpload}
            disabled={selectedFiles.length === 0 || isUploading}
          >
            {isUploading
              ? "Uploading..."
              : `Upload ${selectedFiles.length} Photo${selectedFiles.length !== 1 ? "s" : ""}`}
          </button>
        </div>

        {isUploading && (
          <div className="px-5 pb-5">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse w-full"></div>
            </div>
            <p className="text-sm text-center text-gray-600">Uploading photos, please wait...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default PhotoUploadModal
