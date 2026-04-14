"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card, CardContent } from "../components/ui/card"
import { Checkbox } from "../components/ui/checkbox"
import { Eye, EyeOff, Sparkles, Plane, Camera, Globe, Heart } from "lucide-react"

function SignupPage() {
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)

  // State for form data
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  // State for form validation and UI
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useState(() => {
    setIsVisible(true)
  }, [])

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  // Validate form
  const validateForm = () => {
    const newErrors = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    if (!agreeToTerms) {
      newErrors.terms = "You must agree to the terms and conditions"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.fullName,
          email: formData.email,
          password: formData.password,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // Registration successful
        alert("Registration successful! Please log in.")
        navigate("/login")
      } else {
        // Registration failed
        setErrors({ submit: data.message || "Registration failed" })
      }
    } catch (error) {
      console.error("Registration error:", error)
      setErrors({ submit: "Network error. Please try again." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-sand-100 flex relative overflow-hidden">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-sunset-coral/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-sand-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-1/4 w-24 h-24 bg-orange-200/30 rounded-full blur-2xl animate-pulse delay-500"></div>

        {/* Floating Icons */}
        <div className="absolute top-32 left-1/4 text-sunset-coral/20 animate-float">
          <Globe className="w-8 h-8" />
        </div>
        <div className="absolute bottom-32 right-1/4 text-sand-400/30 animate-float delay-1000">
          <Heart className="w-6 h-6" />
        </div>
        <div className="absolute top-1/2 left-20 text-orange-300/40 animate-float delay-500">
          <Plane className="w-7 h-7 transform rotate-12" />
        </div>
      </div>

      {/* Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sunset-coral/20 via-orange-400/10 to-sand-300/20 z-10"></div>
        <img
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop&crop=center"
          alt="Stunning mountain landscape with pristine lake"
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
              Begin Your
              <br />
              <span className="text-orange-200">Adventure</span>
            </h1>
            <p className="text-xl xl:text-2xl opacity-90 drop-shadow-md font-serif leading-relaxed">
              Join millions of travelers sharing their incredible journeys around the world
            </p>

            {/* Feature Highlights */}
            <div className="mt-12 grid grid-cols-2 gap-6 xl:grid-cols-4 lg:gap-8">
              <div className="text-center animate-float">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80">Document</p>
              </div>
              <div className="text-center animate-float delay-300">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80">Discover</p>
              </div>
              <div className="text-center animate-float delay-600">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80">Connect</p>
              </div>
              <div className="text-center animate-float delay-900">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm opacity-80">Inspire</p>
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
          <CardContent className="p-8 space-y-6">
            {/* Logo and Header */}
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-sunset-coral to-orange-400 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-display font-bold bg-gradient-to-r from-neutral-800 to-neutral-600 bg-clip-text text-transparent mb-2">
                Start Your Journey
              </h2>
              <p className="text-neutral-600 font-serif">Create your account to document amazing adventures</p>
            </div>

            {/* Error Message */}
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center mr-2">
                    <span className="text-white text-xs">!</span>
                  </div>
                  <span className="text-red-700 font-medium">Registration Failed</span>
                </div>
                <p className="text-red-600 text-sm">{errors.submit}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-neutral-700 mb-2 font-display">
                  Full Name
                </label>
                <Input
                  type="text"
                  id="fullName"
                  name="fullName"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className={`h-12 border-2 rounded-xl transition-all duration-200 ${
                    errors.fullName
                      ? "border-red-300 bg-red-50 focus-visible:ring-red-500"
                      : "border-sand-200 focus-visible:ring-sunset-coral focus-visible:border-sunset-coral"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-2 text-sm text-red-600 flex items-center font-serif">
                    <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center mr-2">
                      <span className="text-white text-xs">!</span>
                    </span>
                    {errors.fullName}
                  </p>
                )}
              </div>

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
                  onChange={handleInputChange}
                  className={`h-12 border-2 rounded-xl transition-all duration-200 ${
                    errors.email
                      ? "border-red-300 bg-red-50 focus-visible:ring-red-500"
                      : "border-sand-200 focus-visible:ring-sunset-coral focus-visible:border-sunset-coral"
                  }`}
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
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`h-12 border-2 rounded-xl pr-12 transition-all duration-200 ${
                      errors.password
                        ? "border-red-300 bg-red-50 focus-visible:ring-red-500"
                        : "border-sand-200 focus-visible:ring-sunset-coral focus-visible:border-sunset-coral"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-sunset-coral focus:outline-none transition-colors duration-200"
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
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-neutral-700 mb-2 font-display"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`h-12 border-2 rounded-xl pr-12 transition-all duration-200 ${
                      errors.confirmPassword
                        ? "border-red-300 bg-red-50 focus-visible:ring-red-500"
                        : "border-sand-200 focus-visible:ring-sunset-coral focus-visible:border-sunset-coral"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-sunset-coral focus:outline-none transition-colors duration-200"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-600 flex items-center font-serif">
                    <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center mr-2">
                      <span className="text-white text-xs">!</span>
                    </span>
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Terms Checkbox */}
              <div>
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="terms"
                    checked={agreeToTerms}
                    onCheckedChange={setAgreeToTerms}
                    className="mt-1 border-2 border-sand-200 data-[state=checked]:bg-sunset-coral data-[state=checked]:border-sunset-coral"
                  />
                  <label htmlFor="terms" className="text-sm text-neutral-600 leading-5 font-serif">
                    I agree to the{" "}
                    <Link to="/terms" className="text-sunset-coral hover:text-orange-500 font-medium transition-colors">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      className="text-sunset-coral hover:text-orange-500 font-medium transition-colors"
                    >
                      Privacy Policy
                    </Link>
                  </label>
                </div>
                {errors.terms && (
                  <p className="mt-2 text-sm text-red-600 flex items-center font-serif">
                    <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center mr-2">
                      <span className="text-white text-xs">!</span>
                    </span>
                    {errors.terms}
                  </p>
                )}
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
                    Creating Account...
                  </div>
                ) : (
                  "Begin Your Adventure"
                )}
              </Button>
            </form>

            {/* Login Link */}
            <div className="text-center">
              <p className="text-neutral-600 font-serif">
                Already exploring with us?{" "}
                <Link
                  to="/login"
                  className="text-sunset-coral hover:text-orange-500 font-semibold transition-colors font-display"
                >
                  Welcome Back
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default SignupPage
