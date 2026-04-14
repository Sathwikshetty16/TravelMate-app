"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link, useLocation } from "react-router-dom"
import { useAuth } from "./context/AuthContext"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card, CardContent } from "../components/ui/card"
import { Eye, EyeOff, Sparkles, MapPin, Plane, Camera } from "lucide-react"

function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setIsVisible(true)
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || "/"
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, location])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }
    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    setErrors({})

    try {
      const result = await login(formData.email, formData.password)
      if (result.success) {
        const from = location.state?.from?.pathname || "/"
        navigate(from, { replace: true })
      } else {
        setErrors({ general: result.message || "Login failed. Please try again." })
      }
    } catch (error) {
      setErrors({ general: error.message || "Network error. Please try again." })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}/oauth2/authorization/google`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-sand-100 flex relative overflow-hidden">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-sunset-coral/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-sand-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-orange-200/30 rounded-full blur-2xl animate-pulse delay-500"></div>

        {/* Floating Icons */}
        <div className="absolute top-32 right-1/4 text-sunset-coral/20 animate-float">
          <Plane className="w-8 h-8 transform rotate-45" />
        </div>
        <div className="absolute bottom-32 left-1/4 text-sand-400/30 animate-float delay-1000">
          <Camera className="w-6 h-6" />
        </div>
        <div className="absolute top-1/2 right-20 text-orange-300/40 animate-float delay-500">
          <MapPin className="w-7 h-7" />
        </div>
      </div>

      {/* Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sunset-coral/20 via-orange-400/10 to-sand-300/20 z-10"></div>
        <img
          src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=800&fit=crop&crop=center"
          alt="Beautiful travel destination with ancient architecture"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-20 flex items-center justify-center p-12">
          <div
            className={`text-center text-white transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-8 shadow-lg">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl xl:text-6xl font-display font-bold mb-6 drop-shadow-lg">
              Welcome Back,
              <br />
              <span className="text-orange-400">Explorer!</span>
            </h1>
            <p className="text-xl xl:text-2xl opacity-90 drop-shadow-md font-serif leading-relaxed text-gray-800">
              Continue your journey and discover new adventures waiting to be documented
            </p>

            {/* Floating Travel Elements */}
            <div className="mt-12 flex justify-center space-x-8">
              <div className="text-center animate-float">
                <div className="w-12 h-12 bg-gray-800/40 backdrop-blur-sm rounded-full flex items-center justify-center mb-2">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80 text-gray-800 font-bold">Explore</p>
              </div>
              <div className="text-center animate-float delay-300">
                <div className="w-12 h-12 bg-gray-800/40 backdrop-blur-sm rounded-full flex items-center justify-center mb-2">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80 text-gray-800 font-bold text-gray-800">Capture</p>
              </div>
              <div className="text-center animate-float delay-600">
                <div className="w-12 h-12 bg-gray-800/40 backdrop-blur-sm rounded-full flex items-center justify-center mb-2">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80 font-bold text-gray-800 ">Share</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative z-10">
        <Card
          className={`w-full max-w-md border-0 shadow-2xl bg-white/80 backdrop-blur-sm transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <CardContent className="p-8 space-y-8">
            {/* Logo and Header */}
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-sunset-coral to-orange-400 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-display font-bold bg-gradient-to-r from-neutral-800 to-neutral-600 bg-clip-text text-transparent mb-2">
                Welcome Back!
              </h2>
              <p className="text-neutral-600 font-serif">Log in to continue your travel story</p>
            </div>

            {/* Error Message */}
            {errors.general && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center mr-2">
                    <span className="text-white text-xs">!</span>
                  </div>
                  <span className="text-red-700 font-medium">Login Failed</span>
                </div>
                <p className="text-red-600 text-sm">{errors.general}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2 font-display">
                  Email Address
                </label>
                <Input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                  required
                  className={`h-12 border-2 rounded-xl transition-all duration-200 ${
                    errors.email
                      ? "border-red-300 bg-red-50 focus-visible:ring-red-500"
                      : "border-sand-200 focus-visible:ring-sunset-coral focus-visible:border-sunset-coral"
                  } ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 flex items-center font-serif">
                    <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center mr-2">
                      <span className="text-white text-xs">!</span>
                    </span>
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2 font-display">
                  Password
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                    className={`h-12 border-2 rounded-xl pr-12 transition-all duration-200 ${
                      errors.password
                        ? "border-red-300 bg-red-50 focus-visible:ring-red-500"
                        : "border-sand-200 focus-visible:ring-sunset-coral focus-visible:border-sunset-coral"
                    } ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-sunset-coral focus:outline-none disabled:opacity-50 transition-colors duration-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 flex items-center font-serif">
                    <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center mr-2">
                      <span className="text-white text-xs">!</span>
                    </span>
                    {errors.password}
                  </p>
                )}
                {/* <div className="mt-2 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-sunset-coral hover:text-orange-500 font-medium transition-colors font-serif"
                  >
                    Forgot your password?
                  </Link>
                </div> */}
                  <div className="text-sm">
                  <Link to="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500">
                      Forgot your password?
                  </Link>
                  </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full h-12 rounded-xl font-semibold text-white transition-all duration-200 font-display ${
                  isLoading
                    ? "bg-neutral-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-sunset-coral to-orange-400 hover:from-sunset-coral/90 hover:to-orange-400/90 focus:ring-4 focus:ring-sunset-coral/20 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                    Logging in...
                  </div>
                ) : (
                  "Continue Your Journey"
                )}
              </Button>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-sand-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-neutral-500 font-serif">Or continue with</span>
                </div>
              </div>

              {/* Google Login Button */}
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full h-12 border-2 border-sand-200 rounded-xl font-semibold text-neutral-700 bg-white hover:bg-sand-50 focus:ring-4 focus:ring-sand-200 transition-all duration-200 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed font-display shadow-sm hover:shadow-md"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>
            </form>

            {/* Signup Link */}
            <div className="text-center">
              <p className="text-neutral-600 font-serif">
                New to TravelMate?{" "}
                <Link
                  to="/signup"
                  className="text-sunset-coral hover:text-orange-500 font-semibold transition-colors font-display"
                >
                  Start Your Journey
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default LoginPage
