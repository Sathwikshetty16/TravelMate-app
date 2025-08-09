import { Card, CardContent } from "../ui/card"

export default function NextAdventure({ data }) {
  const { destination, backgroundImage, status, countdown } = data

  return (
    <Card className="group relative overflow-hidden h-full border-0 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={backgroundImage || "/placeholder.svg"}
          alt={destination}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/20" />
      </div>

      <CardContent className="relative h-full flex flex-col justify-center items-center text-center text-white z-10 p-6">
        {status === "dreaming" ? (
          <>
            <h3 className="text-2xl font-display font-light mb-2 opacity-90">Dreaming of:</h3>
            <h2 className="text-4xl font-display font-bold mb-4">{destination}</h2>
            <div className="w-16 h-px bg-white/50 mx-auto" />
          </>
        ) : (
          <>
            <h3 className="text-xl font-display font-medium mb-4 opacity-90">Next Adventure</h3>
            {countdown && (
              <div className="text-center mb-4">
                <div className="text-3xl font-display font-bold mb-2">
                  {countdown.days}d {countdown.hours}h {countdown.minutes}m
                </div>
                <div className="text-sm opacity-75">until departure</div>
              </div>
            )}
            <h2 className="text-2xl font-display font-bold">See you soon, {destination}</h2>
          </>
        )}
      </CardContent>
    </Card>
  )
}
