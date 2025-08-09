
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { ChevronRight, RotateCcw } from "lucide-react"

export default function TravelStyle({ data }) {
  const [currentStep, setCurrentStep] = useState("bagtype")
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)

  const quizSteps = {
    bagtype: {
      question: "What's your preferred bag type?",
      options: [
        { id: "backpack", name: "Backpack", icon: "🎒", description: "Adventure-ready" },
        { id: "suitcase", name: "Suitcase", icon: "🧳", description: "Comfort travel" },
        { id: "duffel", name: "Duffel Bag", icon: "👜", description: "Flexible packing" },
        { id: "minimal", name: "Minimal", icon: "🎯", description: "Light traveler" },
      ],
      nextStep: "accommodation",
    },
    accommodation: {
      question: "Where do you prefer to stay?",
      options: [
        { id: "hotel", name: "Hotels", icon: "🏨", description: "Comfort & service" },
        { id: "hostel", name: "Hostels", icon: "🏠", description: "Social & budget" },
        { id: "airbnb", name: "Airbnb", icon: "🏡", description: "Local experience" },
        { id: "camping", name: "Camping", icon: "⛺", description: "Nature lover" },
      ],
      nextStep: "food",
    },
    food: {
      question: "How do you approach food while traveling?",
      options: [
        { id: "street", name: "Street Food", icon: "🍜", description: "Authentic flavors" },
        { id: "restaurant", name: "Restaurants", icon: "🍽️", description: "Dining experience" },
        { id: "cook", name: "Self-Cook", icon: "👨‍🍳", description: "Budget conscious" },
        { id: "local", name: "Local Markets", icon: "🥘", description: "Cultural immersion" },
      ],
      nextStep: "result",
    },
  }

  const getTravelStyle = () => {
    const { bagtype, accommodation, food } = selectedAnswers

    if (bagtype === "backpack" && accommodation === "hostel" && (food === "street" || food === "local")) {
      return {
        style: "Adventure Backpacker",
        icon: "🎒",
        description:
          "You're a true adventurer who loves authentic experiences, meeting fellow travelers, and exploring on a budget.",
        traits: ["Budget-conscious", "Social", "Authentic experiences", "Flexible"],
      }
    }

    if (bagtype === "suitcase" && accommodation === "hotel" && food === "restaurant") {
      return {
        style: "Luxury Traveler",
        icon: "✨",
        description: "You appreciate comfort, quality service, and fine dining experiences during your travels.",
        traits: ["Comfort-focused", "Quality service", "Fine dining", "Relaxation"],
      }
    }

    if (
      (bagtype === "backpack" || bagtype === "duffel") &&
      accommodation === "airbnb" &&
      (food === "local" || food === "cook")
    ) {
      return {
        style: "Cultural Explorer",
        icon: "🏛️",
        description:
          "You seek deep cultural immersion, prefer local experiences, and love connecting with communities.",
        traits: ["Cultural immersion", "Local experiences", "Community connection", "Authentic"],
      }
    }

    if (bagtype === "minimal" && (accommodation === "hostel" || accommodation === "airbnb") && food === "cook") {
      return {
        style: "Minimalist Traveler",
        icon: "🎯",
        description: "You believe less is more, travel light, and focus on experiences over possessions.",
        traits: ["Light packing", "Simple living", "Experience-focused", "Efficient"],
      }
    }

    if (
      (bagtype === "backpack" || bagtype === "duffel") &&
      accommodation === "camping" &&
      (food === "cook" || food === "local")
    ) {
      return {
        style: "Nature Enthusiast",
        icon: "🏔️",
        description: "You're drawn to the great outdoors, love camping under the stars, and prefer natural settings.",
        traits: ["Outdoor lover", "Adventure seeker", "Self-sufficient", "Nature connection"],
      }
    }

    return {
      style: "Flexible Explorer",
      icon: "🌍",
      description: "You adapt to different situations and enjoy a mix of experiences depending on your destination.",
      traits: ["Adaptable", "Open-minded", "Versatile", "Balanced approach"],
    }
  }

  const handleOptionClick = (optionId) => {
    const currentStepData = quizSteps[currentStep]
    const newAnswers = { ...selectedAnswers, [currentStep]: optionId }
    setSelectedAnswers(newAnswers)

    if (currentStepData.nextStep === "result") {
      setShowResult(true)
    } else {
      setCurrentStep(currentStepData.nextStep)
    }
  }

  const resetQuiz = () => {
    setCurrentStep("bagtype")
    setSelectedAnswers({})
    setShowResult(false)
  }

  const currentStepData = quizSteps[currentStep]
  const travelStyle = showResult ? getTravelStyle() : null

  return (
    <Card className="relative flex flex-col h-full max-h-[700px] border-0 shadow-lg bg-gradient-to-br from-white to-sand-50">
      <CardHeader className="flex-none pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-lg">
            {showResult ? "Your Travel Style" : "Discover Your Style"}
          </CardTitle>
          {showResult && (
            <button
              onClick={resetQuiz}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              title="Retake quiz"
            >
              <RotateCcw className="w-4 h-4 text-gray-500" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col overflow-y-auto p-5">
        {showResult ? (
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-4xl mb-2">{travelStyle.icon}</div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">{travelStyle.style}</h3>
              <p className="text-sm text-gray-600 mb-4 leading-relaxed">{travelStyle.description}</p>
            </div>
            <div>
              <h4 className="font-medium text-sm text-gray-700 mb-3">Your Travel Traits:</h4>
              <div className="flex flex-wrap gap-2">
                {travelStyle.traits.map((trait, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-sm px-3 py-1 border-sunset-coral/30 bg-sunset-coral/10 text-sunset-coral font-medium"
                  >
                    {trait}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col flex-1 justify-between min-h-[300px] space-y-4">
            <div className="text-center">
              <h3 className="font-medium text-sm text-gray-700 mb-3">{currentStepData.question}</h3>
              <div className="flex justify-center space-x-2 mb-4">
                {Object.keys(quizSteps).map((step) => (
                  <div
                    key={step}
                    className={`w-2.5 h-2.5 rounded-full ${
                      step === currentStep
                        ? "bg-sunset-coral"
                        : selectedAnswers[step]
                        ? "bg-sunset-coral/60"
                        : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {currentStepData.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleOptionClick(option.id)}
                  className="flex flex-col items-center justify-between text-center p-4 border rounded-xl hover:border-sunset-coral/40 hover:bg-sunset-coral/5 transition-all duration-200 h-full"
                >
                  <span className="text-3xl">{option.icon}</span>
                  <div>
                    <p className="font-medium text-sm mt-2">{option.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{option.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 mt-2 group-hover:text-sunset-coral transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
