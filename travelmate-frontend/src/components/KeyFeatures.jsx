"use client"

import { useState } from "react"
import { Card, CardContent } from "./ui/card"
import { Camera, Map, Share2, Sparkles, Globe, Heart } from "lucide-react"

export default function KeyFeatures() {
  const [hoveredFeature, setHoveredFeature] = useState(null)

  const features = [
    {
      icon: Camera,
      title: "Visual Storytelling",
      description: "Transform your photos into beautiful, shareable travel stories with our intuitive editor.",
      image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&crop=center",
      gradient: "from-blue-500 to-cyan-400",
    },
    {
      icon: Map,
      title: "Interactive Maps",
      description: "Pin your adventures on beautiful maps and let others follow your journey around the world.",
      image: "https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=400&h=300&fit=crop&crop=center",
      gradient: "from-green-500 to-emerald-400",
    },
    {
      icon: Share2,
      title: "Easy Sharing",
      description: "Share your travel stories with a simple link. Perfect for social media and inspiring others.",
      image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop&crop=center",
      gradient: "from-purple-500 to-pink-400",
    },
    {
      icon: Sparkles,
      title: "Beautiful Templates",
      description: "Choose from stunning, professionally designed templates that make your stories shine.",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop&crop=center",
      gradient: "from-orange-500 to-red-400",
    },
    {
      icon: Globe,
      title: "Global Community",
      description: "Connect with fellow travelers, discover new destinations, and get inspired by amazing journeys.",
      image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&h=300&fit=crop&crop=center",
      gradient: "from-indigo-500 to-blue-400",
    },
    {
      icon: Heart,
      title: "Memory Preservation",
      description: "Keep your precious travel memories safe and organized in one beautiful, accessible place.",
      image: "https://images.unsplash.com/photo-1539650116574-75c0c6d73c6e?w=400&h=300&fit=crop&crop=center",
      gradient: "from-pink-500 to-rose-400",
    },
  ]

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
            Everything you need to
            <br />
            <span className="bg-gradient-to-r from-sunset-coral to-orange-400 bg-clip-text text-transparent">
              tell your story
            </span>
          </h2>
          <p className="text-xl text-neutral-600 font-serif max-w-2xl mx-auto">
            Powerful features designed to make your travel documentation effortless and beautiful.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card
                key={index}
                className="group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer bg-white"
                onMouseEnter={() => setHoveredFeature(index)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                {/* Background Image */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500">
                  <img
                    src={feature.image || "/placeholder.svg"}
                    alt={feature.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <CardContent className="relative p-8">
                  {/* Icon */}
                  <div
                    className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-6 bg-gradient-to-br ${feature.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-display font-semibold mb-3 group-hover:text-sunset-coral transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-neutral-600 font-serif leading-relaxed">{feature.description}</p>

                  {/* Hover Effect */}
                  <div
                    className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${feature.gradient} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}
                  ></div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-2 text-neutral-500 font-serif">
            <div className="w-8 h-px bg-neutral-300"></div>
            <span>Ready to start your journey?</span>
            <div className="w-8 h-px bg-neutral-300"></div>
          </div>
        </div>
      </div>
    </section>
  )
}
