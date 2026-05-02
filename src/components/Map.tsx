import mapInstance from "@/map/mapInstance"
import { useEffect } from "react"

export default function Map() {
  useEffect(() => {
    mapInstance.initMap()
  }, [])
  return (
    <div className="absolute bg-gray-700 h-full w-full" id="map">
    </div>
  )
}