
import { Card, CardContent } from "../ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"
import { MapPinIcon, Info, AlertCircle } from "lucide-react"

export default function MapPin({ data, size }) {
  const { location, coordinates, tripName, hasValidCoordinates } = data

  // Handle case where coordinates might be null, undefined, or invalid
  const defaultCoordinates = [40.7128, -74.0060] // New York City as fallback
  const safeCoordinates = coordinates && Array.isArray(coordinates) && coordinates.length >= 2 
    ? coordinates 
    : defaultCoordinates

  // Ensure coordinates are properly formatted [latitude, longitude]
  const lat = parseFloat(safeCoordinates[0]) || defaultCoordinates[0]
  const lng = parseFloat(safeCoordinates[1]) || defaultCoordinates[1]
  
  // Validate that coordinates are within valid ranges
  const validLat = Math.max(-90, Math.min(90, lat))
  const validLng = Math.max(-180, Math.min(180, lng))
  
  // Create a more precise bounding box around the specific location
  const bbox = {
    minLng: validLng - 0.01,
    minLat: validLat - 0.01,
    maxLng: validLng + 0.01,
    maxLat: validLat + 0.01
  }

  // Construct the OpenStreetMap embed URL with the exact coordinates
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox.minLng}%2C${bbox.minLat}%2C${bbox.maxLng}%2C${bbox.maxLat}&layer=mapnik&marker=${validLat}%2C${validLng}`

  // Handle missing or invalid data
  const displayLocation = location || "Unknown Location"
  const displayTripName = tripName || "Unnamed Journey"
  const isUsingFallback = !coordinates || !hasValidCoordinates

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="group overflow-hidden h-full border-0 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
          <div className="relative w-full h-full">
            <iframe
              src={mapUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              title={`Map of ${displayLocation}`}
              className="w-full h-full grayscale group-hover:grayscale-0 transition-all duration-500"
              loading="lazy"
              onError={(e) => {
                console.warn('Map failed to load:', e)
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-8 h-8 bg-sunset-coral rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                <MapPinIcon className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="absolute top-2 right-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="w-6 h-6 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <Info className="w-3 h-3 text-white" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-sm">{displayTripName}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Show warning if using fallback coordinates */}
            {isUsingFallback && (
              <div className="absolute top-2 left-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="w-6 h-6 bg-yellow-500/80 backdrop-blur-sm rounded-full flex items-center justify-center">
                        <AlertCircle className="w-3 h-3 text-white" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-sm">Location not geocoded yet</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            )}
          </div>

          <CardContent className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
            <div className="flex items-center">
              {/* <MapPinIcon className="w-4 h-4 text-sunset-coral mr-2" />
              <span className="font-serif text-sm">{displayLocation}</span> */}
              {isUsingFallback && (
                <span className="ml-2 text-xs opacity-75">(approx.)</span>
              )}
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{displayTripName}</DialogTitle>
        </DialogHeader>
        <div className="w-full h-[60vh] rounded-lg overflow-hidden">
          <iframe
            src={mapUrl}
            width="100%"
            height="100%"
            frameBorder="0"
            title={`Interactive map of ${displayLocation}`}
            className="w-full h-full"
            loading="lazy"
            onError={(e) => {
              console.warn('Dialog map failed to load:', e)
            }}
          />
        </div>
        
        {/* Additional journey details in dialog */}
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold text-gray-600">Location:</span>
              <p className="text-gray-800">{displayLocation}</p>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Coordinates:</span>
              <p className="text-gray-800">
                {validLat.toFixed(4)}, {validLng.toFixed(4)}
                {isUsingFallback && <span className="text-yellow-600 ml-1">(fallback)</span>}
              </p>
            </div>
          </div>
          
          {isUsingFallback && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center">
                <AlertCircle className="w-4 h-4 text-yellow-600 mr-2" />
                <p className="text-sm text-yellow-800">
                  This location couldn't be geocoded automatically. Showing approximate coordinates.
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}