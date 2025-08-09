import { useState } from "react"
import { Card, CardContent } from "../ui/card"
import { Badge } from "../ui/badge"
import { ChevronLeft, ChevronRight } from "lucide-react"

export default function TripCard({ data, size }) {
  const { title, dateRange, coverImage, images = [coverImage], teaser, stats } = data
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  const nextImage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleCardClick = (e) => {
    // Only handle card click if it's not on a button
    if (e.target.closest('button')) {
      return
    }
    // Add your card click logic here if needed
    console.log('Card clicked:', title)
  }

  return (
    <Card
      className="group relative overflow-hidden h-full border-0 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={images[currentImageIndex] || "/placeholder.svg"}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-all duration-300" />
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && isHovered && (
        <>
          <button
            onClick={prevImage}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 z-20"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 z-20"
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Image Indicators */}
      {images.length > 1 && isHovered && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setCurrentImageIndex(index)
              }}
              className={`w-2 h-2 rounded-full transition-all duration-200 cursor-pointer hover:scale-125 ${
                index === currentImageIndex ? "bg-white" : "bg-white/40"
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      )}

      <CardContent className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
        {/* Stats Badge */}
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-white/20 backdrop-blur-sm text-white border-0">
            {stats.days} Days • {stats.cities} Cities
          </Badge>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h3 className="font-display font-bold text-xl leading-tight">{title}</h3>
          <p className="text-sm text-neutral-200 font-serif">{dateRange}</p>
          {/* <p className="text-sm text-neutral-100 font-serif leading-relaxed line-clamp-2">{teaser}</p> */}
        </div>
      </CardContent>
    </Card>
  )
}