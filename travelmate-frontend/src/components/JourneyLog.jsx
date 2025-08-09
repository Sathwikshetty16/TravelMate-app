import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../components/context/AuthContext"
import journeyService from "../../src/services/journeyService"
import PhotoUploadModal from "../components/journey/PhotoUploadModal"
import CreateJourneyModal from "../components/journey/CreateJourneyModal"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import { toast } from "sonner"
import {
  Sparkles,
  MapPin,
  Camera,
  Calendar,
  Heart,
  Plus,
  Filter,
  Grid3X3,
  List,
  ArrowUp,
  Globe,
  Eye,
  Trash2,
  LogIn,
  User,
} from "lucide-react"
import ReactPaginate from "react-paginate"

function JourneyLog() {
  const { user, authenticatedFetch } = useAuth()
  const navigate = useNavigate()

  // State management (keeping all original functionality)
  const [selectedYear, setSelectedYear] = useState("")
  const [selectedTags, setSelectedTags] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedJourneyId, setSelectedJourneyId] = useState(null)

  const [currentPage, setCurrentPage] = useState(0)
  const [itemsPerPage] = useState(4)
  const [viewMode, setViewMode] = useState("grid")
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState("")

  const [journeys, setJourneys] = useState([])
  const [stats, setStats] = useState([
    { label: "Journeys Logged", value: 0, icon: MapPin, color: "text-blue-600" },
    { label: "Photos Uploaded", value: 0, icon: Camera, color: "text-amber-600" },
    { label: "Places Visited", value: 0, icon: Globe, color: "text-emerald-600" },
    { label: "Total Reactions", value: 0, icon: Heart, color: "text-rose-600" },
  ])

  // useEffect hooks
  useEffect(() => {
    if (user) {
      fetchJourneys()
    } else {
      setIsLoading(false) // Stop loading if user is not authenticated
    }
  }, [user])

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.pageYOffset > 300)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    setCurrentPage(0)
  }, [selectedYear, selectedTags, selectedType])

  // Backend functions
  const fetchJourneys = async () => {
    if (!user) return

    setIsLoading(true)
    setError("")

    try {
      const fetchedJourneys = await journeyService.getUserJourneys(user.id, authenticatedFetch)
      const transformedJourneys = fetchedJourneys.map((journey) => ({
        id: journey.id,
        title: journey.title,
        location: journey.location,
        dates: journey.startDate && journey.endDate ? `${journey.startDate} - ${journey.endDate}` : "Dates TBD",
        description: journey.description,
        image:
          journey.photos && journey.photos.length > 0
            ? journey.photos[0].imageUrl
            : "https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        tags: journey.tags || [],
        type: journey.travelType,
        reactions: journey.reactions || 0,
        followers: journey.followers || 0,
        photos: journey.photos || [],
        username: journey.username,
        userProfileImage: journey.userProfileImage,
        createdAt: journey.createdAt,
        updatedAt: journey.updatedAt,
      }))

      setJourneys(transformedJourneys)

      const totalPhotos = transformedJourneys.reduce(
        (sum, journey) => sum + (journey.photos ? journey.photos.length : 0),
        0,
      )

      const uniqueCountries = [...new Set(transformedJourneys.map((j) => j.location.split(",").pop()?.trim()).filter(Boolean))].length
      const totalReactions = transformedJourneys.reduce((sum, journey) => sum + journey.reactions, 0)

      setStats([
        { label: "Journeys Logged", value: transformedJourneys.length, icon: MapPin, color: "text-blue-600" },
        { label: "Photos Uploaded", value: totalPhotos, icon: Camera, color: "text-amber-600" },
        { label: "Places Visited", value: uniqueCountries, icon: Globe, color: "text-emerald-600" },
        { label: "Total Reactions", value: totalReactions, icon: Heart, color: "text-rose-600" },
      ])
    } catch (error) {
      toast.error("Failed to load journeys. Please try again later.")
      // console.error("Error fetching journeys:", error)
      setError("Failed to load journeys. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewJourney = (journeyId) => {
    navigate(`/journeys/${journeyId}`)
  }

  const handleAddPhotos = (journeyId) => {
    setSelectedJourneyId(journeyId)
    setShowUploadModal(true)
  }

  const handleCloseModal = () => {
    setShowUploadModal(false)
    setSelectedJourneyId(null)
  }

  const handlePhotosUploaded = (uploadedFiles) => {
    setJourneys((prevJourneys) =>
      prevJourneys.map((journey) =>
        journey.id === selectedJourneyId ? { ...journey, photos: [...journey.photos, ...uploadedFiles] } : journey,
      ),
    )

    setStats((prevStats) =>
      prevStats.map((stat) =>
        stat.label === "Photos Uploaded" ? { ...stat, value: stat.value + uploadedFiles.length } : stat,
      ),
    )

    handleCloseModal()
  }

  const handleCreateJourney = () => {
    setShowCreateModal(true)
  }

  const handleCloseCreateModal = () => {
    setShowCreateModal(false)
  }

  const handleJourneyCreated = async (newJourney) => {
    setIsCreating(true)

    try {
      setJourneys((prevJourneys) => [newJourney, ...prevJourneys])

      setStats((prevStats) =>
        prevStats.map((stat) => {
          if (stat.label === "Journeys Logged") {
            return { ...stat, value: stat.value + 1 }
          }
          if (stat.label === "Photos Uploaded" && newJourney.photos && newJourney.photos.length > 0) {
            return { ...stat, value: stat.value + newJourney.photos.length }
          }
          return stat
        }),
      )
      toast.success("Journey created successfully!")
    } catch (error) {
      toast.error("Failed to create journey. Please try again.")
      console.error("Error updating journey list:", error)
      fetchJourneys()
    } finally {
      setIsCreating(false)
      handleCloseCreateModal()
    }
  }

  const handleReactToJourney = async (journeyId) => {
    try {
      const updatedJourney = await journeyService.reactToJourney(journeyId, 1, authenticatedFetch)

      setJourneys((prevJourneys) =>
        prevJourneys.map((journey) =>
          journey.id === journeyId ? { ...journey, reactions: updatedJourney.reactions } : journey,
        ),
      )
      toast.success("Journey reacted successfully!")
    } catch (error) {
      toast.error("Failed to react to journey. Please try again.")
      console.error("Error reacting to journey:", error)
    }
  }

  const handleDeleteJourney = async (journeyId) => {
    if (!window.confirm("Are you sure you want to delete this journey?")) {
      return
    }

    try {
      await journeyService.deleteJourney(journeyId, user.id, authenticatedFetch)

      setJourneys((prevJourneys) => prevJourneys.filter((journey) => journey.id !== journeyId))

      const deletedJourney = journeys.find((j) => j.id === journeyId)
      if (deletedJourney) {
        setStats((prevStats) =>
          prevStats.map((stat) => {
            if (stat.label === "Journeys Logged") {
              return { ...stat, value: stat.value - 1 }
            }
            if (stat.label === "Photos Uploaded" && deletedJourney.photos.length > 0) {
              return { ...stat, value: stat.value - deletedJourney.photos.length }
            }
            return stat
          }),
        )
        toast.success("Journey deleted successfully!")
      }
    } catch (error) {
      toast.error("Failed to delete journey. Please try again.")
      console.error("Error deleting journey:", error)
      alert("Failed to delete journey. Please try again.")
    }
  }

  const handleLoginRedirect = () => {
    navigate('/login')
  }

  // Filter and pagination logic
  const filteredJourneys = journeys.filter((journey) => {
    const yearMatch = !selectedYear || journey.dates.includes(selectedYear)
    const tagMatch = !selectedTags || journey.tags.some((tag) => tag.toLowerCase().includes(selectedTags.toLowerCase()))
    const typeMatch = !selectedType || (journey.type && journey.type.toLowerCase().includes(selectedType.toLowerCase()))
    return yearMatch && tagMatch && typeMatch
  })

  const offset = currentPage * itemsPerPage
  const currentJourneys = filteredJourneys.slice(offset, offset + itemsPerPage)
  const pageCount = Math.ceil(filteredJourneys.length / itemsPerPage)

  const clearFilters = () => {
    setSelectedYear("")
    setSelectedTags("")
    setSelectedType("")
    setCurrentPage(0)
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handlePageClick = (event) => {
    setCurrentPage(event.selected)
    scrollToTop()
  }

  // Show loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex">
          <main className="flex-1 p-8">
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative mb-8">
                <div className="w-16 h-16 border-4 border-orange-200 rounded-full animate-spin"></div>
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-orange-500 rounded-full animate-spin"></div>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold text-slate-700 mb-2">Loading your journeys...</h3>
                <p className="text-slate-500">Please wait while we fetch your adventures</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Show not authenticated screen
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex">
          <main className="flex-1 p-8">
            <div className="flex flex-col items-center justify-center py-24">
              <Card className="border-slate-200 shadow-lg max-w-lg">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8">
                    <User className="w-10 h-10 text-blue-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-800 mb-4">Welcome to Journey Log!</h2>
                  <p className="text-slate-600 mb-8 leading-relaxed text-lg">
                    Please log in to access your personal travel journal and start documenting your adventures.
                  </p>
                  <Button 
                    onClick={handleLoginRedirect} 
                    className="bg-orange-500 hover:bg-orange-600 text-white rounded-lg px-8 py-3 text-lg font-semibold shadow-md hover:shadow-lg transition-all"
                  >
                    <LogIn className="w-5 h-5 mr-2" />
                    Login to Continue
                  </Button>
                  <div className="mt-8 pt-6 border-t border-slate-200">
                    <p className="text-sm text-slate-500">
                      Don't have an account? You can create one after clicking login.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Show error screen
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex">
          <main className="flex-1 p-8">
            <div className="flex flex-col items-center justify-center py-24">
              <Card className="border-slate-200 shadow-lg max-w-md">
                <CardContent className="p-10 text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-3">Something went wrong</h2>
                  <p className="text-slate-600 mb-8 leading-relaxed">{error}</p>
                  <Button onClick={fetchJourneys} className="bg-orange-500 hover:bg-orange-600 text-white rounded">
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Main authenticated content
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <div className="flex">
        <div className="flex-1">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <header className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-3 text-slate-900">
                Welcome, {user?.username || "Traveler"}!
              </h1>
              <p className="text-lg text-slate-600 font-serif max-w-2xl mx-auto">
                Your personal space to document, cherish, and share your travel stories.
              </p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
            <aside className="space-y-6">
                <Card className="shadow-sm border-slate-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                      <Plus className="w-5 h-5 text-blue-600" />
                      New Journey
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 mb-4 font-serif">
                      Ready for the next chapter? Add your latest adventure to the log.
                    </p>
                    <Button
                      onClick={handleCreateJourney}
                      disabled={isCreating}
                      className="w-full bg-orange-500 hover:bg-orange-600 rounded text-white"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      {isCreating ? "Creating..." : "Create a Journey"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-slate-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                      <Globe className="w-5 h-5 text-blue-600" />
                      Your Travel Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {stats.map((stat) => (
                      <div key={stat.label} className="flex items-center justify-between p-3 bg-slate-100 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded shadow-sm">
                            <stat.icon className={`w-5 h-5 ${stat.color}`} />
                          </div>
                          <div>
                            <p className="text-sm text-slate-600">{stat.label}</p>
                            <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-slate-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                      <Filter className="w-5 h-5 text-blue-600" />
                      Filter Journeys
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">All Years</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                        <option value="2021">2021</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Tags</label>
                      <Input
                        placeholder="e.g., Adventure, Beach..."
                        value={selectedTags}
                        onChange={(e) => setSelectedTags(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Travel Type</label>
                      <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">All Types</option>
                        <option value="solo">Solo Travel</option>
                        <option value="group">Group Travel</option>
                        <option value="family">Family Trip</option>
                        <option value="business">Business Trip</option>
                        <option value="romantic">Romantic Getaway</option>
                      </select>
                    </div>
                    {(selectedYear || selectedTags || selectedType) && (
                      <Button variant="outline" onClick={clearFilters} className="w-full rounded">
                        Clear Filters
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </aside>

              {/* Main Content */}
              <main>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Your Journeys ({filteredJourneys.length})</h2>
                    <p className="text-slate-600 font-serif">A collection of your greatest adventures.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === "grid" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setViewMode("grid")}
                      className={viewMode === "grid" ? "bg-orange-500 hover:bg-orange-600 rounded" : "rounded"}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setViewMode("list")}
                      className={viewMode === "list" ? "bg-orange-500 hover:bg-orange-600 rounded" : "rounded"}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {currentJourneys.length > 0 ? (
                  <>
                    <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
                      {currentJourneys.map((journey) => (
                        <Card
                          key={journey.id}
                          className={`group border-slate-200 shadow-sm hover:shadow-lg transition-shadow duration-300 flex ${
                            viewMode === "list" ? "flex-row" : "flex-col"
                          }`}
                        >
                          <div className={`relative ${viewMode === "list" ? "w-32 flex-shrink-0" : "h-32 w-full"}`}>
                            <img
                              src={journey.image || "/placeholder.svg"}
                              alt={journey.title}
                              className="w-full h-full object-cover rounded-l-lg"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <Badge className="bg-blue-600 text-white font-semibold text-xs px-2 py-1 shadow-md">
                                <Calendar className="w-3 h-3 mr-1" />
                                {journey.dates.split(" - ")[0]}
                              </Badge>
                            </div>
                            <div className="absolute top-3 right-3 flex gap-2">
                              <button
                                className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                                onClick={() => handleReactToJourney(journey.id)}
                              >
                                <Heart className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <CardContent className="p-4 flex flex-col flex-1">
                            <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                              <MapPin className="w-4 h-4 text-blue-600" />
                              <span className="font-serif">{journey.location}</span>
                            </div>

                            <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-200 mb-2">
                              {journey.title}
                            </h3>

                            <p className="text-slate-600 font-serif leading-relaxed mb-3 text-sm line-clamp-2 flex-grow">
                              {journey.description}
                            </p>

                            {journey.tags.length > 0 && (
                              <div className="mb-3">
                                <div className="flex flex-wrap gap-1.5">
                                  {journey.tags.map((tag) => (
                                    <Badge
                                      key={tag}
                                      className="bg-gradient-to-r from-orange-400 to-orange-500 text-white font-semibold text-xs px-3 py-1 shadow-sm border-0 hover:from-orange-500 hover:to-orange-600 transition-all"
                                    >
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                              <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1">
                                  <Heart className="w-4 h-4 text-rose-500" />
                                  {journey.reactions}
                                </span>
                                {journey.photos && journey.photos.length > 0 && (
                                  <span className="flex items-center gap-1">
                                    <Camera className="w-4 h-4 text-blue-500" />
                                    {journey.photos.length}
                                  </span>
                                )}
                              </div>
                              <Badge variant="secondary" className="font-medium">
                                {journey.type}
                              </Badge>
                            </div>

                            <div className="mt-auto flex items-center justify-between gap-2 pt-4 border-t border-slate-100">
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleViewJourney(journey.id)}
                                  className="bg-orange-500 hover:bg-orange-600 text-white shadow-sm hover:shadow-md transition-all rounded"
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAddPhotos(journey.id)}
                                  className="rounded"
                                >
                                  <Camera className="w-4 h-4 mr-1" />
                                  Photos
                                </Button>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteJourney(journey.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {/* React-Paginate Component */}
                    {pageCount > 0 && (
                      <div className="flex justify-center items-center gap-2 mt-8">
                        <ReactPaginate
                          previousLabel={
                            <Button variant="outline" size="sm" className="rounded">
                              Previous
                            </Button>
                          }
                          nextLabel={
                            <Button variant="outline" size="sm" className="rounded">
                              Next
                            </Button>
                          }
                          breakLabel="..."
                          pageCount={pageCount}
                          marginPagesDisplayed={2}
                          pageRangeDisplayed={3}
                          onPageChange={handlePageClick}
                          containerClassName="flex items-center gap-2"
                          pageClassName="hidden md:block"
                          pageLinkClassName="px-3 py-1.5 border border-slate-300 rounded text-slate-700 hover:bg-slate-100 transition-colors"
                          activeClassName="!bg-orange-500 !text-white !border-orange-500 hover:!bg-orange-600"
                          forcePage={currentPage}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <Card className="border-slate-200 shadow-sm">
                    <CardContent className="p-12 text-center">
                      <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 rounded-full flex items-center justify-center">
                        <MapPin className="w-10 h-10 text-slate-400" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800 mb-2">No Journeys Found</h3>
                      <p className="text-slate-600 font-serif mb-6 max-w-md mx-auto">
                        {journeys.length === 0
                          ? "You haven't created any journeys yet. Start your first adventure!"
                          : "Try adjusting your filters or create your very first journey to see it here."}
                      </p>
                      <Button onClick={handleCreateJourney} className="bg-orange-500 hover:bg-orange-600 rounded">
                        <Plus className="w-4 h-4 mr-2" />
                        {journeys.length === 0 ? "Create Your First Journey" : "Create New Journey"}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </main>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Upload Modal */}
      {showUploadModal && (
        <PhotoUploadModal
          journeyId={selectedJourneyId}
          journeyTitle={journeys.find((j) => j.id === selectedJourneyId)?.title}
          onClose={handleCloseModal}
          onPhotosUploaded={handlePhotosUploaded}
        />
      )}

      {/* Create Journey Modal */}
      {showCreateModal && (
        <CreateJourneyModal onClose={handleCloseCreateModal} onJourneyCreated={handleJourneyCreated} />
      )}

      {/* Scroll to Top Button */}
      <Button
        className={`fixed bottom-6 right-6 w-12 h-12 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-lg transition-all z-50 ${
          showScrollTop ? "opacity-100 scale-100" : "opacity-0 scale-90"
        }`}
        onClick={scrollToTop}
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </Button>
    </div>
  )
}

export default JourneyLog
              