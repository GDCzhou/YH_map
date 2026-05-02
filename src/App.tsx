import Map from '@/components/Map'
import { LandmarkMenu } from './components/LandmarkMenu'
import mapInstance from '@/map/mapInstance'
import { useEffect, useState } from 'react'

function App() {
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    // 等待地图初始化完成
    const interval = setInterval(() => {
      if (mapInstance.isMapReady()) {
        setMapReady(true)
        clearInterval(interval)
      }
    }, 50)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="h-screen w-screen">
      <Map />
      {mapReady && <LandmarkMenu />}
    </div>
  )
}

export default App
