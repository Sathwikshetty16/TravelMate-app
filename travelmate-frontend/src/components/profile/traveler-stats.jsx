import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Progress } from "../ui/progress"
import { Badge } from "../ui/badge"

export default function TravelerStats({ data }) {
  const { countriesVisited, totalCountries, continentsExplored, totalContinents, badges } = data

  const countryProgress = (countriesVisited / totalCountries) * 100
  const continentProgress = (continentsExplored / totalContinents) * 100

  return (
    <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-sand-50">
      <CardHeader className="pb-4">
        <CardTitle className="font-display text-lg">My Travel Stats</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Bars */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-neutral-700">Places Visited</span>
              <span className="text-sm font-bold text-sunset-coral">
                {countriesVisited} / {totalCountries}
              </span>
            </div>
            <Progress value={countryProgress} className="h-2" />
          </div>

          
        </div>

        {/* Achievement Badges */}
        {badges && badges.length > 0 && (
          <div>
            <div className="grid grid-cols-2 gap-2">
              {badges.map((badge, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="flex items-center gap-2 p-2 justify-center border-sunset-coral/20 hover:bg-sunset-coral/5 transition-colors duration-200"
                >
                  <span className="text-sm">{badge.icon}</span>
                  <span className="text-xs font-medium">{badge.name}</span>
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}