

import { useState, useEffect } from "react"
import { Search } from "lucide-react"
import Header from "../ui-components/Header"
import Sidebar from "../ui-components/Sidebar"
import UserSuggestions from "./UserSuggestions"
import travellogin from "../../assets/travellogin.png"
import { useNavigate, useLocation } from 'react-router-dom';
export default function Home() {
  const [searchQuery, setSearchQuery] = useState("")
  const [suggestedUsers, setSuggestedUsers] = useState([])
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const token = urlParams.get('token');

    if (token) {
      localStorage.setItem('token', token);

      fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/auth/me/oauth`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      })
        .then((response) => response.json())
        .then((data) => {
          localStorage.setItem('userData', JSON.stringify(data));
          navigate('/', { replace: true });
        })
        .catch((error) => console.error(error));
    }
  }, [location, navigate]);
  // Fetch suggested users on component mount
  useEffect(() => {
    fetchSuggestedUsers()
  }, [])

  const fetchSuggestedUsers = async () => {
    try {
      // Replace with actual API call
      const mockUsers = [
        {
          id: 1,
          username: "sarah_explorer",
          bio: "Adventure seeker & mountain lover",
          profileImageUrl:
            "https://images.unsplash.com/photo-1494790108755-2616b612b1a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
          followersCount: 1250,
          isFollowing: false,
          location: "Colorado, USA",
        },
        {
          id: 2,
          username: "wandering_chef",
          bio: "Culinary adventures around the globe",
          profileImageUrl:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
          followersCount: 890,
          isFollowing: false,
          location: "Paris, France",
        },
        {
          id: 3,
          username: "digital_nomad_life",
          bio: "Working remotely from paradise",
          profileImageUrl:
            "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
          followersCount: 2100,
          isFollowing: false,
          location: "Bali, Indonesia",
        },
        {
          id: 4,
          username: "photography_trails",
          bio: "Capturing moments across continents",
          profileImageUrl:
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
          followersCount: 3200,
          isFollowing: true,
          location: "New Zealand",
        },
        {
          id: 5,
          username: "solo_female_traveler",
          bio: "Empowering women to travel fearlessly",
          profileImageUrl:
            "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
          followersCount: 1800,
          isFollowing: false,
          location: "Barcelona, Spain",
        },
        {
          id: 6,
          username: "backpack_budget",
          bio: "Budget travel tips & tricks",
          profileImageUrl:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
          followersCount: 950,
          isFollowing: false,
          location: "Thailand",
        },
      ]
      setSuggestedUsers(mockUsers)
    } catch (error) {
      console.error("Error fetching suggested users:", error)
    }
  }

  const handleFollowUser = async (userId) => {
    try {
      // Replace with actual API call
      setSuggestedUsers((users) =>
        users.map((user) =>
          user.id === userId
            ? {
                ...user,
                isFollowing: !user.isFollowing,
                followersCount: user.isFollowing ? user.followersCount - 1 : user.followersCount + 1,
              }
            : user,
        ),
      )
    } catch (error) {
      console.error("Error following/unfollowing user:", error)
    }
  }

  const featuredStories = [
    {
      id: 1,
      title: "Exploring the Ancient Wonders of Petra, Jordan",
      description:
        "Journey through the rose-red city and uncover the breathtaking beauty of Jordan's most treasured archaeological site.",
      image:
        "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      author: "Sarah Wilson",
      readTime: "8 min read",
      category: "Adventure",
    },
    {
      id: 2,
      title: "Wilderness Adventures",
      description: "Adventures into Earth's hidden gems where civilization meets untouched beauty.",
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      author: "Mike Chen",
      readTime: "12 min read",
      category: "Nature",
    },
    {
      id: 3,
      title: "Culinary Adventures",
      description: "Explore flavors and cultures through food journeys across continents.",
      image:
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      author: "Emma Davis",
      readTime: "6 min read",
      category: "Food",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-0 mr-80">
          {/* Hero Section */}
          <section className="h-[350px] relative mb-10">
            <div
              className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-300 bg-cover bg-center bg-blend-overlay"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')",
              }}
            >
              <div className="bg-black/40 h-full flex items-center justify-center">
                <div className="text-center text-white max-w-2xl px-5">
                  <h1 className="text-4xl font-bold mb-5 md:text-5xl">Your Journey Starts Here.</h1>
                  <p className="text-lg mb-8 opacity-90">
                    Explore captivating destinations, share unforgettable experiences, and connect with a global
                    community of travelers.
                  </p>
                  <div className="flex max-w-lg mx-auto bg-white rounded-full overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.2)]">
                    <input
                      type="text"
                      placeholder="Search destinations, experiences, and more..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 px-5 py-4 border-none outline-none text-base text-gray-900"
                    />
                    <button className="bg-indigo-500 text-white border-none px-5 py-4 cursor-pointer text-xl hover:bg-indigo-600 transition-colors">
                      <Search className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Travel Stories */}
          <section className="px-8 pb-10">
            <div className="flex justify-between mb-6">
              <h2 className="text-3xl text-gray-800 font-semibold">Featured Travel Stories</h2>
              
            </div>
            <div className="flex gap-5 overflow-x-auto pb-4 scroll-smooth scrollbar-thin scrollbar-track-slate-100 scrollbar-thumb-slate-300 hover:scrollbar-thumb-slate-400">
              {/* Main Story */}
              <div className="bg-white rounded-xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.1)] relative min-w-[300px] h-[350px] flex-shrink-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(0,0,0,0.15)]">
                <img
                  src={travellogin || "/placeholder.svg"}
                  alt={featuredStories[0].title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent text-white p-6 pt-10">
                  <h3 className="text-xl mb-3 leading-tight">{featuredStories[0].title}</h3>
                  <p className="mb-4 opacity-90 text-sm leading-relaxed">{featuredStories[0].description}</p>
                  <div className="flex gap-5 text-xs">
                    <span>👤 {featuredStories[0].author}</span>
                    <span>⏱️ {featuredStories[0].readTime}</span>
                  </div>
                </div>
              </div>

              {/* Side Stories */}
              {featuredStories.slice(1).map((story) => (
                <div
                  key={story.id}
                  className="bg-white rounded-xl overflow-hidden shadow-[0_2px_15px_rgba(0,0,0,0.08)] min-w-[250px] h-[350px] flex-shrink-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_6px_25px_rgba(0,0,0,0.12)] relative"
                >
                  <img src={story.image || "/placeholder.svg"} alt={story.title} className="w-full h-48 object-cover" />
                  <div className="p-5 h-[150px] flex flex-col">
                    <span className="bg-indigo-500 text-white px-2 py-1 rounded-xl text-xs font-medium w-fit mb-3">
                      {story.category}
                    </span>
                    <h4 className="mb-2 text-base text-gray-800 leading-tight flex-grow">{story.title}</h4>
                    <p className="mb-3 text-sm text-gray-500 leading-relaxed">{story.description}</p>
                    <div className="text-xs text-gray-400 mt-auto flex gap-4">
                      <span>👤 {story.author}</span>
                      <span>⏱️ {story.readTime}</span>
                    </div>
                  </div>
                </div>
              ))}

             
             
            </div>
          </section>
        </main>

        {/* Right Sidebar for User Suggestions */}
        <UserSuggestions users={suggestedUsers} onFollowUser={handleFollowUser} />
      </div>
    </div>
  )
}
