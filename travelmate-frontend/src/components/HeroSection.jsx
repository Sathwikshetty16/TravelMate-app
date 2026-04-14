"use client"

import { useState, useEffect, useRef } from "react"
import { useNavigate,Link} from "react-router-dom"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Card, CardContent } from "./ui/card"
import { User, LogIn } from "lucide-react"
import { ArrowRight, Sparkles, ArrowLeft, Eye, EyeOff, Check, X, Loader2 } from "lucide-react"
import { useAuth } from "./context/AuthContext"
import { toast } from "sonner"

export default function HeroSection() {
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [currentStep, setCurrentStep] = useState("username")
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isCheckingUsername, setIsCheckingUsername] = useState(false)
  const [usernameStatus, setUsernameStatus] = useState(null)
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [errors, setErrors] = useState({})
  const inputRef = useRef(null)
  const emailRef = useRef(null)
  const loginEmailRef = useRef(null)
  const passwordRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const navigate = useNavigate()
  const { login, register, isAuthenticated } = useAuth()

  useEffect(() => {
    setIsVisible(true)
    if (isAuthenticated) {
      navigate("/", { replace: true })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    if (currentStep === "account" && emailRef.current) {
      setTimeout(() => emailRef.current.focus(), 300)
    } else if (currentStep === "login" && loginEmailRef.current) {
      setTimeout(() => passwordRef.current.focus(), 300)
    } else if (currentStep === "username" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentStep])

  const checkUsernameAvailability = async (usernameToCheck) => {
    if (!usernameToCheck || usernameToCheck.length < 3) {
      setUsernameStatus(null)
      return
    }

    setIsCheckingUsername(true)
    setUsernameStatus(null)
    setShowLoginPrompt(false)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/check-username?username=${usernameToCheck}`)
      const data = await response.json()
      if (!data) {
        setUsernameStatus("available")
      } else {
        setUsernameStatus("taken")
        setShowLoginPrompt(true)
      }
    } catch (error) {
      toast.error("Failed to check username availability. Please try again later.")
      console.error("Error checking username:", error)
      setUsernameStatus("error")
    }
    setIsCheckingUsername(false)
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      checkUsernameAvailability(username);
    }, 500);
    return () => {
      clearTimeout(handler);
    };
  }, [username]);

  const handleUsernameSubmit = async (e) => {
    e.preventDefault()

    if (usernameStatus === "available") {
      setCurrentStep("account")
    }
  }

  const handleConfirmOwnership = () => {
    setShowLoginPrompt(false)
    setCurrentStep("login")
  }

  const handleDenyOwnership = () => {
    setShowLoginPrompt(false)
    inputRef.current?.focus()
  }

  const handleDirectLogin = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Please enter a valid email";

    if (!password.trim()) newErrors.password = "Password is required";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    setIsLoggingIn(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        toast.success("Login successful!");
        navigate(`/dashboard/journey-log` , { replace: true });
      } else {
        toast.error("Login failed.");
        setErrors({ general: result.message || "Invalid username or password." });
      }
    } catch (error) {
      toast.error("Login failed.");
      setErrors({ general: "Login failed. Please try again later." });
    } finally {
      setIsLoggingIn(false);
    }
  }

  const handleAccountCreation = async (e) => {
    e.preventDefault()

    const newErrors = {}
    if (!email.trim()) newErrors.email = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Please enter a valid email"

    if (!password.trim()) newErrors.password = "Password is required"
    else if (password.length < 6) newErrors.password = "Password must be at least 6 characters"


    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    setIsCreatingAccount(true)

    try {
      const registrationResult = await register(username, email, password);
      if (registrationResult.success) {
        const loginResult = await login(email, password);
        if (loginResult.success){
          navigate(`/dashboard/journey-log`, { replace: true });
          toast.success("Account created successfully! Redirecting to your dashboard...");
        }
      } else {
        toast.error("Registration failed.");
        setErrors({ general: registrationResult.message || "Registration failed." });
      }
    } catch (error) {
      toast.error("Failed to create account.");
      setErrors({ general: "Failed to create account. Please try again later." });
    } finally {
      setIsCreatingAccount(false)
    }
  }

  const handleGoogleSignup = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}/oauth2/authorization/google`
  }

  const handleBackToUsername = () => {
    setCurrentStep("username")
    setEmail("")
    setPassword("")
    setErrors({})
    setShowLoginPrompt(false)
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-sand-50 via-white to-sand-100">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 bg-sunset-coral/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-sand-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-sunset-coral/5 to-sand-200/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4">
        {/* ======================= */}
        {/* === USERNAME STEP === */}
        {/* ======================= */}
        <div
          className={`text-center transition-all duration-700 ease-in-out ${currentStep === "username"
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 -translate-y-8 scale-95 pointer-events-none absolute inset-0"
            }`}
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-sunset-coral to-orange-400 rounded-2xl mb-8 shadow-lg"><Sparkles className="w-10 h-10 text-white" /></div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-6">Your journeys,<br /><span className="bg-gradient-to-r from-sunset-coral to-orange-400 bg-clip-text text-transparent">beautifully told.</span></h1>
          <p className="text-xl md:text-2xl text-neutral-600 font-serif max-w-2xl mx-auto mb-12 leading-relaxed">Create stunning visual stories from your travels. Share memories that inspire wanderlust.</p>

          <div className="max-w-md mx-auto mb-8">
            <form
              onSubmit={handleUsernameSubmit}
              className="flex items-center bg-white rounded-2xl shadow-lg border border-neutral-200 p-2 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="flex items-center px-4 text-neutral-500 font-medium">travelmate.in/</div>
              <Input
                ref={inputRef}
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().trim())}
                placeholder="yourname"
                className="border-0 bg-transparent focus-visible:ring-0 font-medium text-lg flex-1"
                required
                minLength={3}
                maxLength={20}
                pattern="[a-zA-Z0-9_-]+"
                autoComplete="off"
              />
              <div className="flex items-center px-2">
                {isCheckingUsername && <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />}
                {usernameStatus === "available" && <Check className="w-4 h-4 text-green-500" />}
                {usernameStatus === "taken" && !showLoginPrompt && <X className="w-4 h-4 text-red-500" />}
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={!username || isCheckingUsername || usernameStatus !== "available"}
                className="bg-sunset-coral hover:bg-sunset-coral/90 text-white rounded-xl px-6 py-2 font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            {/* --- DYNAMIC PROMPT FOR TAKEN USERNAMES --- */}
            <div className="mt-4 min-h-[120px] flex items-center justify-center">
              {isCheckingUsername && (
                <div className="flex items-center gap-3 text-sunset-coral animate-fade-in">
                  <div className="w-2 h-2 bg-sunset-coral rounded-full animate-pulse"></div>
                  <p className="font-medium font-serif">Checking availability...</p>
                </div>
              )}

              {usernameStatus === "available" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="flex items-center justify-center gap-2 text-green-600">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </div>
                    <p className="font-semibold text-lg font-serif">Perfect! {username} is available</p>
                  </div>
                </div>
              )}

              {showLoginPrompt ? (
                <Card className="w-full border-sunset-coral/20 bg-gradient-to-r from-sunset-coral/5 to-orange-400/5 animate-slide-up">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-sunset-coral/10 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-sunset-coral" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-neutral-800 font-display">Welcome back!</p>
                        <p className="text-sm text-neutral-600 font-serif">This username belongs to you</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={handleConfirmOwnership}
                        className="flex-1 h-10 bg-gradient-to-r from-sunset-coral to-orange-400 hover:bg-sunset-coral/90 text-white font-medium rounded transition-all duration-200 hover:scale-105"
                      >
                        <LogIn className="w-4 h-4 mr-2" />
                        Log In
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleDenyOwnership}
                        className="flex-1 h-10 border-sand-300 hover:bg-sand-50 transition-all duration-200 rounded"
                      >
                        Try Another
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {usernameStatus === "taken" && (
                    <div className="flex items-center justify-center gap-2 text-red-500 animate-fade-in">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <X className="w-5 h-5" />
                      </div>
                      <p className="font-medium font-serif">Sorry, {username} is taken</p>
                    </div>
                  )}
                  {!isCheckingUsername && !usernameStatus && username.length <= 2 && (
                    <div className="text-neutral-500 space-y-2 animate-fade-in">
                      <div className="w-12 h-12 bg-sand-100 rounded-full flex items-center justify-center mx-auto">
                        <Sparkles className="w-6 h-6 text-sand-400" />
                      </div>
                      <p className="font-medium font-serif">Create your unique travel story URL</p>
                      <p className="text-sm font-serif">Start typing to check availability</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          <Button variant="outline" size="lg" className={`border-2 border-neutral-300 hover:bg-neutral-50 rounded-xl px-8 py-3 font-medium transition-all duration-1000 delay-800 hover:scale-105 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} onClick={() => navigate("/journey-log?username=demo")}>See Example Stories</Button>
          <div className={`mt-16 relative h-32 transition-all duration-1000 delay-1000 ${isVisible ? "opacity-100" : "opacity-0"}`}><FloatingImages /></div>
        </div>

        {/* === LOGIN STEP === */}
        <div
          className={`transition-all duration-700 ease-in-out ${currentStep === "login"
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-8 scale-95 pointer-events-none absolute inset-0"
            }`}
        >
          <div className="max-w-md mx-auto">
            <Button variant="ghost" onClick={handleBackToUsername} className="mb-8 text-neutral-600 hover:text-neutral-800 p-2"><ArrowLeft className="w-5 h-5 mr-2" />Back</Button>
            <div className="text-center mb-8">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-neutral-800 mb-2">Welcome Back!</h2>
              <p className="text-lg text-neutral-600 font-serif">Enter your email and password to log in as <span className="font-display font-semibold text-sunset-coral">{username}</span>.</p>
            </div>
            {errors.general && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{errors.general}</div>}
            <form onSubmit={handleDirectLogin} className="space-y-4">
  <div>
    <Input
      ref={loginEmailRef}
      type="email"
      value={email}
      onChange={(e) => {
        setEmail(e.target.value);
        if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
      }}
      placeholder="Email address"
      className={`h-14 border-2 rounded-xl text-lg ${errors.email ? "border-red-300 bg-red-50 focus-visible:ring-red-500" : "border-sand-200 focus-visible:border-sunset-coral focus-visible:ring-sunset-coral/20"}`}
      disabled={isLoggingIn}
    />
    {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
  </div>
  
  <div className="relative">
    <Input
      ref={passwordRef}
      type={showPassword ? "text" : "password"}
      value={password}
      onChange={(e) => {
        setPassword(e.target.value);
        if (errors.password) setErrors(prev => ({ ...prev, password: "" }));
      }}
      placeholder="Password"
      className={`h-14 border-2 rounded-xl text-lg pr-20 ${errors.password ? "border-red-300 bg-red-50 focus-visible:ring-red-500" : "border-sand-200 focus-visible:border-sunset-coral focus-visible:ring-sunset-coral/20"}`}
      disabled={isLoggingIn}
    />
    <Button 
      type="button" 
      variant="ghost" 
      onClick={() => setShowPassword(!showPassword)} 
      className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-3 text-neutral-500 hover:text-neutral-700" 
      disabled={isLoggingIn}
    >
      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </Button>
    {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
  </div>

  {/* Forgot Password Link */}
  <div className="flex justify-end">
    <Link 
      to="/forgot-password" 
      className="text-sm text-sunset-coral hover:text-sunset-coral/80 font-medium transition-colors duration-200 hover:underline"
    >
      Forgot your password?
    </Link>
  </div>

  <Button 
    type="submit" 
    disabled={isLoggingIn || !password} 
    className="w-full h-14 bg-gradient-to-r from-sunset-coral to-orange-400 hover:from-sunset-coral/90 hover:to-orange-400/90 text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {isLoggingIn ? (
      <>
        <Loader2 className="w-5 h-5 mr-3 animate-spin" />
        Logging In...
      </>
    ) : (
      "Log In"
    )}
  </Button>

  <div className="relative">
    <div className="absolute inset-0 flex items-center">
      <div className="w-full border-t border-sand-200" />
    </div>
    <div className="relative flex justify-center text-sm">
      <span className="px-4 bg-white text-neutral-500 font-serif">OR</span>
    </div>
  </div>

  <Button 
    type="button" 
    variant="outline" 
    onClick={handleGoogleSignup} 
    disabled={isCreatingAccount} 
    className="w-full h-14 border-2 border-sand-200 rounded-xl font-semibold text-neutral-700 bg-white hover:bg-sand-50 focus:ring-4 focus:ring-sand-200 transition-all duration-200 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
  >
    <svg className="w-6 h-6 mr-3" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
    Login with Google
  </Button>
</form>
          </div>
        </div>

        {/* === ACCOUNT CREATION STEP === */}
        <div
          className={`transition-all duration-700 ease-in-out ${currentStep === "account"
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-8 scale-95 pointer-events-none absolute inset-0"
            }`}
        >
          <div className="max-w-lg mx-auto">
            <Button variant="ghost" onClick={handleBackToUsername} className="mb-8 text-neutral-600 hover:text-neutral-800 p-2"><ArrowLeft className="w-5 h-5 mr-2" />Back</Button>
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-2xl mb-6"><Check className="w-8 h-8 text-green-600" /></div>
              <p className="text-lg text-neutral-600 font-serif mb-2"><span className="font-display font-semibold text-sunset-coral">travelmate.in/{username}</span> is yours!</p>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-neutral-800">Now, create your account.</h2>
            </div>
            {errors.general && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{errors.general}</div>}
            <form onSubmit={handleAccountCreation} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Input ref={emailRef} type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((prev) => ({ ...prev, email: "" })); }} placeholder="Email address" className={`h-14 border-2 rounded-xl text-lg ${errors.email ? "border-red-300 bg-red-50 focus-visible:ring-red-500" : "border-sand-200 focus-visible:border-sunset-coral focus-visible:ring-sunset-coral/20"}`} disabled={isCreatingAccount} />
                  {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                </div>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors((prev) => ({ ...prev, password: "" })); }} placeholder="Password" className={`h-14 border-2 rounded-xl text-lg pr-20 ${errors.password ? "border-red-300 bg-red-50 focus-visible:ring-red-500" : "border-sand-200 focus-visible:border-sunset-coral focus-visible:ring-sunset-coral/20"}`} disabled={isCreatingAccount} />
                  <Button type="button" variant="ghost" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-3 text-neutral-500 hover:text-neutral-700" disabled={isCreatingAccount}>{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
                  {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                </div>
              </div>
              <Button type="submit" disabled={isCreatingAccount || !email || !password} className="w-full h-14 bg-gradient-to-r from-sunset-coral to-orange-400 hover:from-sunset-coral/90 hover:to-orange-400/90 text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed">
                {isCreatingAccount ? (<><Loader2 className="w-5 h-5 mr-3 animate-spin" />Creating your account...</>) : ("Create Account")}
              </Button>
              <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-sand-200" /></div><div className="relative flex justify-center text-sm"><span className="px-4 bg-white text-neutral-500 font-serif">OR</span></div></div>
              <Button type="button" variant="outline" onClick={handleGoogleSignup} disabled={isCreatingAccount} className="w-full h-14 border-2 border-sand-200 rounded-xl font-semibold text-neutral-700 bg-white hover:bg-sand-50 focus:ring-4 focus:ring-sand-200 transition-all duration-200 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow-md">
                <svg className="w-6 h-6 mr-3" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                Signup with Google
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

function FloatingImages() {
  const images = [
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=150&h=150&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&h=150&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=150&h=150&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=150&h=150&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=150&h=150&fit=crop&crop=center",
  ]

  return (
    <div className="flex justify-center items-center space-x-4 overflow-hidden">
      {images.map((src, index) => (
        <div
          key={index}
          className="relative w-16 h-16 md:w-20 md:h-20 rounded-2xl overflow-hidden shadow-lg hover:scale-110 transition-transform duration-300"
          style={{
            animationDelay: `${index * 200}ms`,
            animation: `float 6s ease-in-out infinite ${index * 0.5}s`,
          }}
        >
          <img
            src={src || "/placeholder.svg"}
            alt={`Travel destination ${index + 1}`}
            className="w-full h-full object-cover"
          />
        </div>
      ))}
    </div>
  )
}
