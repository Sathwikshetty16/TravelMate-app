"use client"

import { useState } from "react"
import { Card, CardContent } from "../ui/card"
import { Button } from "../ui/button"
import { Quote, Play, Pause } from "lucide-react"

export default function JournalSnippet({ data, size }) {
  const { quote, location, backgroundImage, type } = data
  const [isPlaying, setIsPlaying] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
    // Here you would implement actual audio playback
  }

  return (
    <Card
      className="group relative overflow-hidden h-full border-0 shadow-lg hover:shadow-2xl transition-all duration-500"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={backgroundImage || "/placeholder.svg"}
          alt={location}
          className={`w-full h-full object-cover transition-all duration-500 ${
            isHovered ? "blur-md scale-110" : "blur-lg scale-110"
          }`}
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <CardContent className="relative h-full flex flex-col justify-between p-6 text-white z-10">
        {/* Quote Mark */}
        <Quote className="text-white/30 w-8 h-8 mb-4" />

        {/* Content */}
        <div className="flex-grow flex flex-col justify-center">
          {type === "audio" ? (
            <div className="text-center space-y-4">
              {/* Audio Waveform Visualization */}
              <div className="flex items-center justify-center gap-1 h-16">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 bg-white/60 rounded-full transition-all duration-300 ${
                      isPlaying ? "animate-pulse" : ""
                    }`}
                    style={{
                      height: `${Math.random() * 40 + 10}px`,
                      animationDelay: `${i * 100}ms`,
                    }}
                  />
                ))}
              </div>

              {/* Play Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
              </Button>
            </div>
          ) : (
            <p className="font-serif text-lg italic leading-relaxed text-center">{quote}</p>
          )}
        </div>

        {/* Attribution */}
        <div className="text-sm text-white/80 font-serif text-center mt-4">— {location}</div>
      </CardContent>
    </Card>
  )
}
