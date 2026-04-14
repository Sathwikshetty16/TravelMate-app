import { useState, useEffect, useCallback, useMemo } from "react"
import { useAuth } from "../components/context/AuthContext"
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import TripCard from "./profile/trip-card"
import JournalSnippet from "./profile/journal-snippet"
import MapPin from "./profile/map-pin"
import TravelerStats from "./profile/traveler-stats"
import NextAdventure from "./profile/next-adventure" // Ensure this component is used or removed if not needed
import TravelStyle from "./profile/travel-style"
import ProfileHeader from "./profile/profile-header"
import throttle from "lodash.throttle"
import { toast } from "sonner"


const getCachedCoordinates = (locationName) => {
  try {
    const cached = localStorage.getItem(`geo_${locationName}`)
    return cached ? JSON.parse(cached) : null
  } catch (e) {
    console.error("Failed to read from local storage:", e);
    return null;
  }
}

const setCachedCoordinates = (locationName, coordinates) => {
  try {
    localStorage.setItem(`geo_${locationName}`, JSON.stringify(coordinates))
  } catch (e) {
    console.error("Failed to write to local storage:", e);
  }
}

const ResponsiveGridLayout = WidthProvider(Responsive);

export default function ProfilePage() {
  const [userData, setUserData] = useState(null)
  const [journeys, setJourneys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [layouts, setLayouts] = useState(null); // Will hold { lg: [], md: [], sm: [] }

  const { user, token, isAuthenticated, logout } = useAuth()

  // Debounced geocoding function (to respect Nominatim's rate limits)
  // This version handles a single request at a time, preventing flooding.
  // For multiple simultaneous geocoding needs, a queueing system would be more robust.
  const geocodeLocationThrottled = useMemo(() => throttle(async (locationName) => {
    // Check cache first
    const cachedCoords = getCachedCoordinates(locationName)
    if (cachedCoords) {
      return cachedCoords
    }

    try {
      // Nominatim usage policy: https://operations.osmfoundation.org/policies/nominatim/
      // Be respectful of their servers (1 request per second max)
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationName)}&format=json&limit=1&addressdetails=0`, {
        headers: {
          // Add a User-Agent header if deploying to production
          // 'User-Agent': 'YourAppName/1.0 (your-email@example.com)'
        }
      })
      if (!response.ok) {
        throw new Error(`Geocoding failed: ${response.statusText}`)
      }
      const data = await response.json()
      if (data && data.length > 0) {
        const coords = [parseFloat(data[0].lat), parseFloat(data[0].lon)]
        setCachedCoordinates(locationName, coords) // Cache result
        return coords
      }
      return null
    } catch (err) {
      toast.error(`Failed to geocode ${locationName}: ${err.message}`)
      console.error(`Geocoding error for ${locationName}:`, err)
      return null
    }
  }, 1000), []); // Throttle to 1 request per second

  const generateDefaultLayouts = (cards) => {
    const layouts = { lg: [] };
    let y = 0;
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      let w = 1, h = 1; // Default 'small' size
  
      if (card.size === 'medium') {
        w = 2; h = 1;
      } else if (card.size === 'large') {
        w = 3; h = 2;
      }
  
      layouts.lg.push({
        i: card.id,
        x: (i * 2) % 12,
        y: y,
        w: w,
        h: h,
      });
  
      if ((i * 2) % 12 + w >= 12) {
        y++;
      }
    }
    return layouts;
  };


  const generateDynamicBadges = useCallback((allJourneys) => {
    const badges = []
    const hasFirstTrip = allJourneys.length >= 1
    const hasFiveTrips = allJourneys.length >= 5
    const mountainTrips = allJourneys.filter(j => j.location?.toLowerCase().includes("mountain"))

    if (hasFirstTrip) badges.push({ name: "First Trip", icon: "🗺️", color: "bg-blue-500" }) // Unicode emoji
    if (mountainTrips.length > 0) badges.push({ name: "Mountain Lover", icon: "⛰️", color: "bg-green-500" }) // Unicode emoji
    if (hasFiveTrips) badges.push({ name: "Seasoned Traveler", icon: "🌍", color: "bg-yellow-500" }) // Unicode emoji
    return badges
  }, []) // No dependencies, as it only depends on the input `allJourneys`


  const getLatestJourney = useCallback((allJourneys) => {
    if (!allJourneys || allJourneys.length === 0) return null

    return allJourneys.reduce((latest, current) => {
      const latestDate = new Date(latest.endDate || latest.startDate)
      const currentDate = new Date(current.endDate || current.startDate)
      return currentDate > latestDate ? current : latest
    })
  }, [])

  const getSortedJourneys = useCallback((allJourneys) => {
    if (!allJourneys || allJourneys.length === 0) return []

    return [...allJourneys].sort((a, b) => {
      const dateA = new Date(a.endDate || a.startDate)
      const dateB = new Date(b.endDate || b.startDate)
      return dateB - dateA // Most recent first
    })
  }, [])

  const fetchUserProfile = useCallback(async () => {
    if (!user?.id || !token) {
      // No need to throw error, just return and let the useEffect handle the !isAuthenticated state
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          toast.error("Session expired. Please log in again.")
          throw new Error("Session expired. Please log in again.")
        }
        if (response.status === 404) {
          setError("Profile not found")
          return;
        }
      }

      const data = await response.json()
      setUserData(data)
    } catch (error) {
      toast.error("Failed to load profile data")
      setError(error.message || "Failed to load profile")
    }
  }, [user?.id, token, logout])

  const fetchUserJourneys = useCallback(async () => {
    if (!user?.id || !token) {
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/journeys/user/${user.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          toast.error("Session expired. Please log in again.")
          throw new Error("Session expired. Please log in again.")
        }
        throw new Error(`Failed to fetch journeys: ${response.status}`)
      }

      const journeyData = await response.json()
      const journeysArray = Array.isArray(journeyData) ? journeyData : []

      setJourneys(journeysArray);

      const geocodeAndUpdateJourneys = async () => {
        const updatedJourneys = await Promise.all(
          journeysArray.map(async (journey) => {
            if (!journey.coordinates && journey.location) {
              const coords = await geocodeLocationThrottled(journey.location); // Use throttled function
              return { ...journey, coordinates: coords };
            }
            return journey;
          })
        );
        setJourneys(updatedJourneys);
      };

      geocodeAndUpdateJourneys();

    } catch (error) {
      console.error("Error fetching user journeys:", error);
      setJourneys([]);
      setError(error.message || "Failed to load journeys");
    }
  }, [user?.id, token, logout, geocodeLocationThrottled])

  const convertJourneyToMapCard = useCallback((journey) => ({
    id: `map-${journey.id}`,
    type: "map",
    size: "small",
    data: {
      location: journey.location || "Unknown location",
      coordinates: journey.coordinates || null,
      tripName: journey.title || "Untitled Journey",
      hasValidCoordinates: journey.coordinates && Array.isArray(journey.coordinates) && journey.coordinates.length === 2,
    },
  }), [])

  const convertJourneyToTripCard = useCallback((journey, index) => {
    const size = ['large', 'medium', 'medium'][index % 3]
    return {
      id: `trip-${journey.id}`,
      type: "trip",
      size,
      data: {
        title: journey.title || "Untitled Journey",
        dateRange: formatDateRange(journey.startDate, journey.endDate),
        coverImage: journey.photos?.[0]?.imageUrl || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&crop=center",
        images: journey.photos?.slice(0, 3).map(p => p.imageUrl).filter(Boolean) || [],
        teaser: journey.description || "No description available",
        stats: {
          days: calculateDaysBetween(journey.startDate, journey.endDate),
          cities: 1 // This might need to be dynamic if you track cities per journey
        },
      },
    }
  }, [])

  const convertJourneyToJournalCard = useCallback((journey, index) => {
    const size = ['medium', 'small'][index % 2]
    return {
      id: `journal-${journey.id}`,
      type: "journal",
      size,
      data: {
        quote: journey.description?.slice(0, 120) + (journey.description?.length > 120 ? "..." : "") || "No description available",
        location: journey.username || "Unknown location",
        backgroundImage: journey.photos?.[0]?.imageUrl || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop&crop=center",
        type: "text",
      },
    }
  }, [])

  const cards = useMemo(() => {
    const badges = generateDynamicBadges(journeys)
    const sortedJourneys = getSortedJourneys(journeys)
    const latestJourney = getLatestJourney(journeys)

    const generatedCards = [
      {
        id: "stats-1",
        type: "stats",
        size: "medium",
        data: {
          // These stats likely need to be derived from 'journeys' or 'userData'
          // For now, keeping your static values.
          countriesVisited: journeys.length || 0, // Example: get from user data
          totalCountries: 195,
          continentsExplored: userData?.continentsExplored || 0, // Example: get from user data
          totalContinents: 7,
          badges,
        },
      },

      {
        id: "travel-style-1",
        type: "travel-style",
        size: "small",
        data: {
          styles: [
            { name: "Backpacker", icon: "🎒" },
            { name: "Foodie", icon: "🍜" },
            { name: "Photographer", icon: "📸" },
            { name: "Adventurer", icon: "🏞️" },
          ],
        },
      }
    ]

    // Add the latest journey map card first (if journeys exist and have coordinates)
    // Only add if latestJourney exists and has valid coordinates
    if (latestJourney && latestJourney.coordinates && latestJourney.coordinates.length === 2) {
      generatedCards.push(convertJourneyToMapCard(latestJourney))
    }

    // Add other journey cards using sorted journeys for consistency
    sortedJourneys.slice(0, 3).forEach((j, i) => {
      if (j) {
        generatedCards.push(convertJourneyToTripCard(j, i))
        if (i % 2 === 0) generatedCards.push(convertJourneyToJournalCard(j, i))
      }
    })

    return generatedCards
  }, [journeys, userData, generateDynamicBadges, getSortedJourneys, getLatestJourney, convertJourneyToMapCard, convertJourneyToTripCard, convertJourneyToJournalCard])


  useEffect(() => {
    const loadData = async () => {
      if (!isAuthenticated) {
        toast.error("Please log in to view your profile")
        setError("Please log in to view your profile")
        setLoading(false)
        return
      }

      if (user?.id && token) {
        setLoading(true)
        setError(null)
        try {
          const profileResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/profile`, { /* ...headers... */ });
          const profileData = await profileResponse.json();
          setUserData(profileData);

          if (profileData.layouts && Object.keys(profileData.layouts).length > 0) {
            setLayouts(profileData.layouts);
          } else {
            await fetchUserJourneys();
          }

          if (!profileData.layouts) {
            await fetchUserJourneys();
          } else {
            await fetchUserJourneys();
          }
        } catch (e) {
          toast.error("Failed to load initial data")
        } finally {
          setLoading(false)
        }
      }
    }
    loadData()
  }, [isAuthenticated, user?.id, token])

  useEffect(() => {
    if (cards.length > 0 && !layouts) {
      setLayouts(generateDefaultLayouts(cards));
    }
  }, [cards, layouts]);

  const saveLayout = useMemo(() => throttle(async (newLayouts) => {
    if (!token) return;
    try {
      await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/${user.id}/profile/layouts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ layouts: newLayouts }),
      })
      toast.success("Layout saved successfully")
    } catch (e) {
      toast.error("Failed to save layout")
    }
  }, 2000), [token])

  const onLayoutChange = (layout, allLayouts) => {
    if (JSON.stringify(allLayouts) !== JSON.stringify(layouts)) {
      setLayouts(allLayouts);
      saveLayout(allLayouts);
    }
  };

  const formatDateRange = (startDate, endDate) => {
    try {
      const start = new Date(startDate)
      const end = endDate ? new Date(endDate) : null
      const options = { month: 'short', day: 'numeric', year: 'numeric' }
      // Use UTC to prevent timezone issues with date parsing if dates are just "YYYY-MM-DD"
      const format = (date) => {
        const [year, month, day] = date.toISOString().split('T')[0].split('-').map(Number);
        return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', options);
      }
      return end ? `${format(start)} - ${format(end)}` : format(start)
    } catch (e) {
      toast.error("Invalid date format")
      return "Date format error"
    }
  }

  const calculateDaysBetween = (startDate, endDate) => {
    try {
      const start = new Date(startDate)
      const end = new Date(endDate)
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays + 1; // Include start and end day
    } catch (e) {
      console.error("Days calculation error:", e);
      return 1 // Default to 1 day if dates are invalid
    }
  }

  const renderCard = useCallback((card) => {
    try {
      switch (card.type) {
        case "trip": return <TripCard data={card.data} size={card.size} />
        case "journal": return <JournalSnippet data={card.data} size={card.size} />
        case "map": return <MapPin data={card.data} size={card.size} />
        case "stats": return <TravelerStats data={card.data} size={card.size} />
        case "next-adventure": return <NextAdventure data={card.data} size={card.size} />
        case "travel-style": return <TravelStyle data={card.data} size={card.size} />
        default: return null
      }
    } catch (e) {
      console.error(`Error rendering card type ${card.type}:`, e);
      return <div className="p-4 text-red-500">Error loading card</div>
    }
  }, []) // Dependencies are implied by the props passed to child components; assuming child components are also memoized if complex.

  const getGridSpanClass = useCallback((size) => {
    if (size === "medium") return "col-span-1 md:col-span-2 row-span-1"
    if (size === "large") return "col-span-1 md:col-span-2 lg:col-span-3 row-span-2"
    return "col-span-1 row-span-1"
  }, [])


  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-sand-100 flex flex-col items-center justify-center text-center py-24">
        <div className="text-6xl mb-4">🔒</div> {/* Changed to a more standard lock emoji */}
        <h3 className="text-xl font-semibold mb-2">Authentication Required</h3>
        <p className="text-neutral-600 mb-4">Please log in to view your profile</p>
        <a href="/login" className="bg-sunset-coral text-white px-4 py-2 rounded-md hover:bg-sunset-coral/90">
          Go to Login
        </a>
      </div>
    )
  }

  if (loading || !layouts) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sand-50 via-white to-sand-100">
        <div className="animate-spin h-10 w-10 border-b-2 border-sunset-coral rounded-full"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center py-24 bg-gradient-to-br from-sand-50 via-white to-sand-100">
        <div className="text-6xl mb-4">⚠️</div>
        <h3 className="text-xl font-semibold mb-2">Failed to Load Profile</h3>
        <p className="text-neutral-600 mb-4">{error}</p>
        <button
          onClick={() => {
            setError(null);
            setLoading(true);
            // Rerun both fetches
            Promise.all([fetchUserProfile(), fetchUserJourneys()]).finally(() => setLoading(false))
          }}
          className="bg-sunset-coral text-white px-4 py-2 rounded-md hover:bg-sunset-coral/90"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-sand-100">
      {/* <Header/> */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <ProfileHeader userData={userData} />

        {(!journeys || journeys.length === 0) && (
          <div className="text-center py-8 mb-8">
            <div className="text-4xl mb-4">✈️</div> {/* Changed to a more standard airplane emoji */}
            <h3 className="text-xl font-semibold mb-2">No journeys yet</h3>
            <p className="text-neutral-600 mb-4">Start your first adventure and share your travel stories!</p>
            <a href="/create-journey" className="bg-sunset-coral text-white px-4 py-2 rounded-md hover:bg-sunset-coral/90">
              Create Your First Journey
            </a>
          </div>
        )}

        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[200px]">
          {cards.map((card) => (
            <div key={card.id} className={`${getGridSpanClass(card.size)} transition-all duration-300 hover:scale-[1.02]`}>
              {renderCard(card)}
            </div>
          ))}
        </div> */}

        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 4, md: 3, sm: 2, xs: 1, xxs: 1 }}
          rowHeight={200} // This matches your auto-rows-[200px]
          onLayoutChange={onLayoutChange}
          isDraggable={true}
          isResizable={true}
        >
          {cards.map((card) => (
            <div key={card.id} className="transition-all duration-300">
              {renderCard(card)}
            </div>
          ))}
        </ResponsiveGridLayout>
      </div>
    </div>
  )
}